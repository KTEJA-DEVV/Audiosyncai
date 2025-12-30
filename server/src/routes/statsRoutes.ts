import { Router } from 'express';
import { getDashboardStats } from '../controllers/statsController';
import { verifyToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(verifyToken);

// Get dashboard stats
router.get('/dashboard', getDashboardStats);

export default router;

