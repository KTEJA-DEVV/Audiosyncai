import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import songService from '../services/song.service';

/**
 * Create a song
 * POST /api/songs
 */
export const createSong = async (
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

    const { sessionId, title, description, elementIds, audioUrl, waveform, duration, metadata } =
      req.body;

    if (!title || !elementIds || !Array.isArray(elementIds) || elementIds.length === 0) {
      res.status(400).json({
        success: false,
        error: { message: 'Title and elementIds are required' },
      });
      return;
    }

    const song = await songService.createSong({
      producerId: req.user.id,
      sessionId,
      title,
      description,
      elementIds,
      audioUrl,
      waveform,
      duration,
      metadata,
    });

    res.status(201).json({
      success: true,
      data: { song },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Get songs by producer
 * GET /api/songs
 */
export const getSongs = async (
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

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const sortBy = (req.query.sortBy as 'newest' | 'oldest' | 'votes' | 'plays') || 'newest';

    const result = await songService.getSongsByProducer(req.user.id, {
      page,
      limit,
      sortBy,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Get single song
 * GET /api/songs/:songId
 */
export const getSong = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { songId } = req.params;

    const song = await songService.getSongById(songId);

    if (!song) {
      res.status(404).json({
        success: false,
        error: { message: 'Song not found' },
      });
      return;
    }

    // Check if user has access (producer or public)
    if (req.user && song.producerId.toString() === req.user.id) {
      // Producer can always access their own songs
    } else if (!song.isPublic) {
      res.status(403).json({
        success: false,
        error: { message: 'Song is not public' },
      });
      return;
    }

    res.json({
      success: true,
      data: { song },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Update song
 * PATCH /api/songs/:songId
 */
export const updateSong = async (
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

    const { songId } = req.params;
    const { title, description, metadata, isPublic } = req.body;

    const song = await songService.updateSong(songId, req.user.id, {
      title,
      description,
      metadata,
      isPublic,
    });

    res.json({
      success: true,
      data: { song },
    });
  } catch (error: any) {
    if (error.message === 'Song not found') {
      res.status(404).json({
        success: false,
        error: { message: 'Song not found' },
      });
      return;
    }
    next(error);
  }
};

/**
 * Delete song
 * DELETE /api/songs/:songId
 */
export const deleteSong = async (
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

    const { songId } = req.params;

    await songService.deleteSong(songId, req.user.id);

    res.json({
      success: true,
      message: 'Song deleted',
    });
  } catch (error: any) {
    if (error.message === 'Song not found') {
      res.status(404).json({
        success: false,
        error: { message: 'Song not found' },
      });
      return;
    }
    next(error);
  }
};

/**
 * Search songs
 * GET /api/songs/search
 */
export const searchSongs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = req.query.q as string || '';
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const genre = req.query.genre as string;

    const result = await songService.searchSongs(query, {
      page,
      limit,
      genre,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Increment song stat
 * POST /api/songs/:songId/stats/:stat
 */
export const incrementStat = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { songId, stat } = req.params;

    if (!['plays', 'likes', 'shares', 'downloads'].includes(stat)) {
      res.status(400).json({
        success: false,
        error: { message: 'Invalid stat' },
      });
      return;
    }

    await songService.incrementSongStat(
      songId,
      stat as 'plays' | 'likes' | 'shares' | 'downloads'
    );

    res.json({
      success: true,
      message: 'Stat incremented',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Increment play count
 * POST /api/songs/:songId/play
 */
export const playSong = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { songId } = req.params;

    await songService.incrementSongStat(songId, 'plays');

    res.json({
      success: true,
      message: 'Play count incremented',
    });
  } catch (error: any) {
    if (error.message === 'Song not found') {
      res.status(404).json({
        success: false,
        error: { message: 'Song not found' },
      });
      return;
    }
    next(error);
  }
};

