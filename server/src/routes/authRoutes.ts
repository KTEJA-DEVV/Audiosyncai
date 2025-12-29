import { Router } from 'express';
import passport from '../config/passport';
import {
  register,
  login,
  getCurrentUser,
  oauthCallback,
  logout,
  validateRegister,
  validateLogin,
} from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Local authentication
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);

// Get current user (protected)
router.get('/me', authenticateToken, getCurrentUser);

// Google OAuth
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false }),
  oauthCallback
);

// GitHub OAuth
router.get(
  '/github',
  passport.authenticate('github', {
    scope: ['user:email'],
  })
);

router.get(
  '/github/callback',
  passport.authenticate('github', { session: false }),
  oauthCallback
);

// Spotify OAuth
router.get(
  '/spotify',
  passport.authenticate('spotify', {
    scope: ['user-read-email', 'user-read-private'],
  })
);

router.get(
  '/spotify/callback',
  passport.authenticate('spotify', { session: false }),
  oauthCallback
);

export default router;

