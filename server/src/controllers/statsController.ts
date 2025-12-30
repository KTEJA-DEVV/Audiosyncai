import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import Session from '../models/Session.model';
import Song from '../models/Song.model';
import Vote from '../models/Vote.model';
import User from '../models/User.model';

/**
 * Get dashboard statistics for producer
 * GET /stats/dashboard
 */
export const getDashboardStats = async (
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

    const producerId = req.user.id;

    // Get active sessions count
    const activeSessions = await Session.countDocuments({
      producerId,
      isLive: true,
    });

    // Get total sessions count
    const totalSessions = await Session.countDocuments({ producerId });

    // Get total songs count
    const totalSongs = await Song.countDocuments({ producerId });

    // Get total votes across all sessions
    const sessions = await Session.find({ producerId }).select('_id').lean();
    const sessionIds = sessions.map((s) => s._id);
    const totalVotes = await Vote.countDocuments({
      sessionId: { $in: sessionIds },
    });

    // Get unique participants across all sessions
    const uniqueParticipants = await Session.aggregate([
      { $match: { producerId: producerId } },
      { $unwind: '$participants' },
      { $group: { _id: '$participants' } },
      { $count: 'count' },
    ]);

    const participants = uniqueParticipants[0]?.count || 0;

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentSessions = await Session.countDocuments({
      producerId,
      createdAt: { $gte: sevenDaysAgo },
    });

    const recentSongs = await Song.countDocuments({
      producerId,
      createdAt: { $gte: sevenDaysAgo },
    });

    // Get average votes per session
    const avgVotesPerSession =
      totalSessions > 0 ? Math.round(totalVotes / totalSessions) : 0;

    res.json({
      success: true,
      data: {
        activeSessions,
        totalSessions,
        totalSongs,
        totalVotes,
        participants,
        recentActivity: {
          sessions: recentSessions,
          songs: recentSongs,
        },
        averages: {
          votesPerSession: avgVotesPerSession,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

