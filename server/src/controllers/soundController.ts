import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';

// Placeholder for sound controller

export const uploadSound = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // TODO: Implement sound upload
    res.status(501).json({
      success: false,
      error: { message: 'Sound upload not yet implemented' },
    });
  } catch (error) {
    next(error);
  }
};

export const getSounds = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // TODO: Implement get sounds
    res.status(501).json({
      success: false,
      error: { message: 'Get sounds not yet implemented' },
    });
  } catch (error) {
    next(error);
  }
};

