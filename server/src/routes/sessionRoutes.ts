import { Router } from 'express';
import {
  createSession,
  listSessions,
  getSession,
  getSessionByInviteCode,
  startSession,
  pauseSession,
  resumeSession,
  endSession,
  deleteSession,
  updateSession,
} from '../controllers/sessionController';
import { verifyToken } from '../middleware/auth';

const router = Router();

// Public route: Get session by invite code (no auth required)
router.get('/invite/:inviteCode', getSessionByInviteCode);

// All other routes require authentication
router.use(verifyToken);

// Create session
router.post('/', createSession);

// List sessions (with pagination and filters)
router.get('/', listSessions);

// Get single session
router.get('/:sessionId', getSession);

// Update session
router.patch('/:sessionId', updateSession);

// Start session
router.post('/:sessionId/start', startSession);

// Pause session
router.post('/:sessionId/pause', pauseSession);

// Resume session
router.post('/:sessionId/resume', resumeSession);

// End session
router.post('/:sessionId/end', endSession);

// Delete session
router.delete('/:sessionId', deleteSession);

export default router;

