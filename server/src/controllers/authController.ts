import { Request, Response, NextFunction } from 'express';
import { validationResult, body } from 'express-validator';
import User from '../models/User.model';
import RefreshToken from '../models/RefreshToken.model';
import { generateTokenPair, generateAccessToken } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth';

// Validation rules
export const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('role')
    .optional()
    .isIn(['producer', 'listener'])
    .withMessage('Role must be either producer or listener'),
];

export const validateLogin = [
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          errors: errors.array(),
        },
      });
      return;
    }

    const { email, username, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      res.status(409).json({
        success: false,
        error: { message: 'User with this email already exists' },
      });
      return;
    }

    // Check if username is taken
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      res.status(409).json({
        success: false,
        error: { message: 'Username is already taken' },
      });
      return;
    }

    // Create new user
    const user = new User({
      email,
      username,
      password,
      role: role || 'listener',
    });

    await user.save();

    // Generate token pair
    const tokens = generateTokenPair({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Create refresh token document
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(
      refreshTokenExpires.getDate() + parseInt(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || '30')
    );

    const refreshTokenDoc = new RefreshToken({
      userId: user._id,
      token: tokens.refreshToken,
      expiresAt: refreshTokenExpires,
      ipAddress: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent'),
    });
    await refreshTokenDoc.save();

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      path: '/api/auth',
    });

    // Return user data and access token
    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id.toString(),
          email: user.email,
          username: user.username,
          role: user.role,
          avatar: user.avatar,
          createdAt: user.createdAt,
        },
        accessToken: tokens.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          errors: errors.array(),
        },
      });
      return;
    }

    const { email, password } = req.body;

    // Find user with password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(401).json({
        success: false,
        error: { message: 'Invalid email or password' },
      });
      return;
    }

    // Check if user has a password (OAuth users might not)
    if (!user.password) {
      res.status(401).json({
        success: false,
        error: { message: 'Please sign in with your OAuth provider' },
      });
      return;
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        error: { message: 'Invalid email or password' },
      });
      return;
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Generate token pair
    const tokens = generateTokenPair({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Create refresh token document
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(
      refreshTokenExpires.getDate() + parseInt(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || '30')
    );

    const refreshTokenDoc = new RefreshToken({
      userId: user._id,
      token: tokens.refreshToken,
      expiresAt: refreshTokenExpires,
      ipAddress: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent'),
    });
    await refreshTokenDoc.save();

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      path: '/api/auth',
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user._id.toString(),
          email: user.email,
          username: user.username,
          role: user.role,
          avatar: user.avatar,
          createdAt: user.createdAt,
        },
        accessToken: tokens.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (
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

    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user._id.toString(),
          email: user.email,
          username: user.username,
          role: user.role,
          avatar: user.avatar,
          bio: user.bio,
          stats: user.stats,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const oauthCallback = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user as any;
    if (!user) {
      res.status(401).json({
        success: false,
        error: { message: 'OAuth authentication failed' },
      });
      return;
    }

    // Generate token pair
    const tokens = generateTokenPair({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Create refresh token document
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(
      refreshTokenExpires.getDate() + parseInt(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || '30')
    );

    const refreshTokenDoc = new RefreshToken({
      userId: user._id,
      token: tokens.refreshToken,
      expiresAt: refreshTokenExpires,
      ipAddress: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent'),
    });
    await refreshTokenDoc.save();

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      path: '/api/auth',
    });

    // Redirect to frontend with access token
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/auth/callback?token=${tokens.accessToken}`);
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token using refresh token
 */
export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshTokenDoc = (req as any).refreshToken;
    if (!refreshTokenDoc) {
      res.status(401).json({
        success: false,
        error: { message: 'Refresh token required' },
      });
      return;
    }

    // Get user
    const user = await User.findById(refreshTokenDoc.userId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
      return;
    }

    // Generate new access token
    const accessToken = generateAccessToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Optionally rotate refresh token (security best practice)
    if (process.env.REFRESH_TOKEN_ROTATION === 'true') {
      // Revoke old token
      await refreshTokenDoc.revoke();

      // Generate new refresh token
      const newRefreshToken = require('../utils/jwt').generateRefreshToken();
      const refreshTokenExpires = new Date();
      refreshTokenExpires.setDate(
        refreshTokenExpires.getDate() + parseInt(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || '30')
      );

      const newRefreshTokenDoc = new RefreshToken({
        userId: user._id,
        token: newRefreshToken,
        expiresAt: refreshTokenExpires,
        ipAddress: req.ip || req.socket.remoteAddress,
        userAgent: req.get('user-agent'),
      });
      await newRefreshTokenDoc.save();

      // Set new refresh token cookie
      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: '/api/auth',
      });
    }

    res.json({
      success: true,
      data: {
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Revoke refresh token if present
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (token) {
      const RefreshToken = (await import('../models/RefreshToken.model')).default;
      const refreshTokenDoc = await RefreshToken.findByToken(token);
      if (refreshTokenDoc) {
        await refreshTokenDoc.revoke();
      }
    }

    // Revoke all tokens for user if requested
    if (req.user && req.body?.revokeAll) {
      const RefreshToken = (await import('../models/RefreshToken.model')).default;
      await RefreshToken.revokeAllForUser(req.user.id);
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken', {
      path: '/api/auth',
    });

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};
