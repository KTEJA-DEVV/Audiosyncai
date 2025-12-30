import { Router } from 'express';
import {
  transcribeAudio,
  analyzeFeedback,
  getSessionInsights,
  getVotingPatterns,
} from '../controllers/ai.controller';
import { verifyToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(verifyToken);

// Transcribe audio
router.post('/transcribe', transcribeAudio);

// Analyze feedback
router.post('/analyze-feedback', analyzeFeedback);

// Get session insights
router.get('/insights/:sessionId', getSessionInsights);

// Get voting patterns
router.get('/voting-patterns/:sessionId', getVotingPatterns);

export default router;

