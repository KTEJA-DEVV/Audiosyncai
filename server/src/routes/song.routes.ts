import { Router } from 'express';
import {
  createSong,
  getSongs,
  getSong,
  updateSong,
  deleteSong,
  searchSongs,
  incrementStat,
} from '../controllers/song.controller';
import { verifyToken } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/search', searchSongs);
router.get('/:songId', getSong);
router.post('/:songId/stats/:stat', incrementStat);

// Protected routes (require authentication)
router.use(verifyToken);

// Create song
router.post('/', createSong);

// Get producer's songs
router.get('/', getSongs);

// Update song
router.patch('/:songId', updateSong);

// Delete song
router.delete('/:songId', deleteSong);

export default router;

