import { Router } from 'express';
import authRoutes from './authRoutes';
import sessionRoutes from './sessionRoutes';
import statsRoutes from './statsRoutes';
import aiRoutes from './ai.routes';
import songRoutes from './song.routes';

const router = Router();

// Health check route
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'AudioSync API is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/sessions', sessionRoutes);
router.use('/stats', statsRoutes);
router.use('/ai', aiRoutes);
router.use('/songs', songRoutes);
// router.use('/sounds', soundRoutes);

export default router;

