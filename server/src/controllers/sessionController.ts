import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import Session from '../models/Session.model';
import { broadcastSessionStatus } from '../utils/socketHelpers';

export const createSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Not authenticated' },
      });
      return;
    }

    const { title, description, elements } = req.body;

    const session = new Session({
      producerId: req.user.id,
      title,
      description,
      elements: elements || [],
    });

    await session.save();

    res.status(201).json({
      success: true,
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

export const getSession = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // TODO: Implement get session
    res.status(501).json({
      success: false,
      error: { message: 'Get session not yet implemented' },
    });
  } catch (error) {
    next(error);
  }
};

export const startSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Not authenticated' },
      });
      return;
    }

    const { sessionId } = req.params;
    const session = await Session.findById(sessionId);

    if (!session) {
      res.status(404).json({
        success: false,
        error: { message: 'Session not found' },
      });
      return;
    }

    if (session.producerId.toString() !== req.user.id) {
      res.status(403).json({
        success: false,
        error: { message: 'Not authorized' },
      });
      return;
    }

    await session.startSession();
    await broadcastSessionStatus(sessionId, 'started');

    res.json({
      success: true,
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

export const endSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Not authenticated' },
      });
      return;
    }

    const { sessionId } = req.params;
    const session = await Session.findById(sessionId);

    if (!session) {
      res.status(404).json({
        success: false,
        error: { message: 'Session not found' },
      });
      return;
    }

    if (session.producerId.toString() !== req.user.id) {
      res.status(403).json({
        success: false,
        error: { message: 'Not authorized' },
      });
      return;
    }

    await session.endSession();
    await broadcastSessionStatus(sessionId, 'ended');

    res.json({
      success: true,
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

