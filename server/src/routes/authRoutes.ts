import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import passport from '../config/passport';
import {
  register,
  login,
  getCurrentUser,
  oauthCallback,
  logout,
  refreshToken,
  validateRegister,
  validateLogin,
} from '../controllers/authController';
import { verifyToken, verifyRefreshToken } from '../middleware/auth';
import {
  loginRateLimit,
  registerRateLimit,
  refreshTokenRateLimit,
} from '../middleware/rateLimit';
import { csrfProtection, verifyCSRFToken } from '../middleware/csrf';

const router = Router();

// Local authentication (with rate limiting)
router.post('/register', registerRateLimit, validateRegister, register);
router.post('/login', loginRateLimit, validateLogin, login);
router.post('/logout', verifyToken, logout);

// Token refresh
router.post('/refresh', refreshTokenRateLimit, verifyRefreshToken, refreshToken);

// Get current user (protected)
router.get('/me', verifyToken, getCurrentUser);

// Google OAuth (with CSRF protection)
router.get(
  '/google',
  csrfProtection,
  (req: Request, res: Response, next: NextFunction) => {
    // Add CSRF token to state parameter
    const state = req.csrfToken || crypto.randomBytes(16).toString('hex');
    passport.authenticate('google', {
      scope: ['profile', 'email'],
      state,
    })(req, res, next);
  }
);

router.get(
  '/google/callback',
  verifyCSRFToken,
  passport.authenticate('google', { session: false }),
  oauthCallback
);

// GitHub OAuth (with CSRF protection)
router.get(
  '/github',
  csrfProtection,
  (req: Request, res: Response, next: NextFunction) => {
    const state = req.csrfToken || crypto.randomBytes(16).toString('hex');
    passport.authenticate('github', {
      scope: ['user:email'],
      state,
    })(req, res, next);
  }
);

router.get(
  '/github/callback',
  verifyCSRFToken,
  passport.authenticate('github', { session: false }),
  oauthCallback
);

// Spotify OAuth (with CSRF protection)
router.get(
  '/spotify',
  csrfProtection,
  (req: Request, res: Response, next: NextFunction) => {
    const state = req.csrfToken || crypto.randomBytes(16).toString('hex');
    passport.authenticate('spotify', {
      scope: ['user-read-email', 'user-read-private'],
      state,
    })(req, res, next);
  }
);

router.get(
  '/spotify/callback',
  verifyCSRFToken,
  passport.authenticate('spotify', { session: false }),
  oauthCallback
);

export default router;

