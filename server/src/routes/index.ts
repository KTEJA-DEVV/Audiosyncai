import { Router } from 'express';
import authRoutes from './authRoutes';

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
// router.use('/sounds', soundRoutes);
// router.use('/sessions', sessionRoutes);

export default router;

