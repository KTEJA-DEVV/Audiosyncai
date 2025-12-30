import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
  body: any;
  query: any;
  params: any;
  cookies?: {
    [key: string]: string;
  };
}

/**
 * Verify access token and attach user to request
 */
export const verifyToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        success: false,
        error: { message: 'Authentication token required' },
      });
      return;
    }

    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error: any) {
    if (error.message === 'Invalid token' || error.message === 'Token expired') {
      res.status(401).json({
        success: false,
        error: { message: error.message },
      });
      return;
    }
    next(error);
  }
};

/**
 * Verify refresh token from cookie or body
 */
export const verifyRefreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const RefreshToken = (await import('../models/RefreshToken.model')).default;
    
    // Get token from cookie (preferred) or body
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      res.status(401).json({
        success: false,
        error: { message: 'Refresh token required' },
      });
      return;
    }

    const refreshTokenDoc = await RefreshToken.findByToken(token);
    
    if (!refreshTokenDoc) {
      res.status(401).json({
        success: false,
        error: { message: 'Invalid refresh token' },
      });
      return;
    }

    if (refreshTokenDoc.isRevoked || refreshTokenDoc.isExpired()) {
      res.status(401).json({
        success: false,
        error: { message: 'Refresh token expired or revoked' },
      });
      return;
    }

    // Attach refresh token to request for use in controller
    (req as any).refreshToken = refreshTokenDoc;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Require specific role(s)
 */
export const requireRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Authentication required' },
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: { message: 'Insufficient permissions' },
      });
      return;
    }

    next();
  };
};

/**
 * Require producer role
 */
export const requireProducer = requireRole('producer');

/**
 * Require listener role
 */
export const requireListener = requireRole('listener');

// Legacy export for backward compatibility
export const authenticateToken = verifyToken;

