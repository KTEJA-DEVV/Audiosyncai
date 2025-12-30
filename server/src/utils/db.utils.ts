import mongoose from 'mongoose';
import User from '../models/User.model';
import Element from '../models/Element.model';
import Session from '../models/Session.model';
import Vote from '../models/Vote.model';
import Song from '../models/Song.model';
import Feedback from '../models/Feedback.model';
import Notification from '../models/Notification.model';

/**
 * Database utility functions for AudioSync
 */

/**
 * Clear all collections (use with caution - for testing only)
 */
export const clearAllCollections = async (): Promise<void> => {
  const collections = mongoose.connection.collections;
  
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};

/**
 * Get database statistics
 */
export const getDatabaseStats = async (): Promise<any> => {
  const stats = {
    users: await User.countDocuments(),
    elements: await Element.countDocuments(),
    sessions: await Session.countDocuments(),
    votes: await Vote.countDocuments(),
    songs: await Song.countDocuments(),
    feedback: await Feedback.countDocuments(),
    notifications: await Notification.countDocuments(),
    liveSessions: await Session.countDocuments({ isLive: true }),
    publishedSongs: await Song.countDocuments({ isPublished: true }),
  };
  
  return stats;
};

/**
 * Get user statistics
 */
export const getUserStats = async (userId: string): Promise<any> => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  
  const [
    elementsCount,
    sessionsCount,
    votesCount,
    songsCount,
    feedbackCount,
  ] = await Promise.all([
    Element.countDocuments({ producerId: userId }),
    Session.countDocuments({ producerId: userId }),
    Vote.countDocuments({ userId }),
    Song.countDocuments({ producerId: userId }),
    Feedback.countDocuments({ userId }),
  ]);
  
  return {
    ...user.stats.toObject(),
    actual: {
      elements: elementsCount,
      sessions: sessionsCount,
      votes: votesCount,
      songs: songsCount,
      feedback: feedbackCount,
    },
  };
};

/**
 * Sync user stats with actual counts
 */
export const syncUserStats = async (userId: string): Promise<void> => {
  const [
    elementsCount,
    sessionsCount,
    votesCount,
    songsCount,
  ] = await Promise.all([
    Element.countDocuments({ producerId: userId }),
    Session.countDocuments({ producerId: userId }),
    Vote.countDocuments({ userId }),
    Song.countDocuments({ producerId: userId }),
  ]);
  
  await User.findByIdAndUpdate(userId, {
    $set: {
      'stats.elementsUploaded': elementsCount,
      'stats.sessionsCreated': sessionsCount,
      'stats.votesCast': votesCount,
      'stats.songsCreated': songsCount,
    },
  });
};

/**
 * Cleanup orphaned documents
 */
export const cleanupOrphanedDocuments = async (): Promise<any> => {
  const results = {
    votes: 0,
    feedback: 0,
    notifications: 0,
  };
  
  // Cleanup votes with invalid references
  const votes = await Vote.find({});
  for (const vote of votes) {
    const [element, session, user] = await Promise.all([
      Element.findById(vote.elementId),
      Session.findById(vote.sessionId),
      User.findById(vote.userId),
    ]);
    
    if (!element || !session || !user) {
      await Vote.findByIdAndDelete(vote._id);
      results.votes += 1;
    }
  }
  
  // Cleanup feedback with invalid references
  const feedbacks = await Feedback.find({});
  for (const feedback of feedbacks) {
    let targetExists = false;
    
    if (feedback.targetType === 'session') {
      targetExists = !!(await Session.findById(feedback.targetId));
    } else if (feedback.targetType === 'song') {
      targetExists = !!(await Song.findById(feedback.targetId));
    } else if (feedback.targetType === 'element') {
      targetExists = !!(await Element.findById(feedback.targetId));
    }
    
    if (!targetExists || !(await User.findById(feedback.userId))) {
      await Feedback.findByIdAndDelete(feedback._id);
      results.feedback += 1;
    }
  }
  
  // Cleanup notifications with invalid user references
  const notifications = await Notification.find({});
  for (const notification of notifications) {
    const user = await User.findById(notification.userId);
    if (!user) {
      await Notification.findByIdAndDelete(notification._id);
      results.notifications += 1;
    }
  }
  
  return results;
};

/**
 * Rebuild indexes (useful after schema changes)
 */
export const rebuildIndexes = async (): Promise<void> => {
  const models = [User, Element, Session, Vote, Song, Feedback, Notification];
  
  for (const model of models) {
    await model.collection.dropIndexes();
    await model.ensureIndexes();
  }
};

/**
 * Get collection sizes
 */
export const getCollectionSizes = async (): Promise<any> => {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database not connected');
  }
  
  const collections = await db.listCollections().toArray();
  const sizes: any = {};
  
  for (const collection of collections) {
    const stats = await db.collection(collection.name).stats();
    sizes[collection.name] = {
      count: stats.count,
      size: stats.size,
      storageSize: stats.storageSize,
      avgObjSize: stats.avgObjSize,
    };
  }
  
  return sizes;
};

/**
 * Validate all references in a document
 */
export const validateReferences = async (
  modelName: string,
  documentId: string
): Promise<{ valid: boolean; errors: string[] }> => {
  const errors: string[] = [];
  let document: any = null;
  
  switch (modelName) {
    case 'Session':
      document = await Session.findById(documentId).populate('producerId elements');
      break;
    case 'Element':
      document = await Element.findById(documentId).populate('producerId');
      break;
    case 'Vote':
      document = await Vote.findById(documentId).populate('userId elementId sessionId');
      break;
    case 'Song':
      document = await Song.findById(documentId).populate('producerId sessionId elements');
      break;
    case 'Feedback':
      document = await Feedback.findById(documentId).populate('userId parentId');
      break;
    case 'Notification':
      document = await Notification.findById(documentId).populate('userId');
      break;
    default:
      throw new Error(`Unknown model: ${modelName}`);
  }
  
  if (!document) {
    errors.push('Document not found');
    return { valid: false, errors };
  }
  
  // Validate references based on model
  if (modelName === 'Session') {
    if (!document.producerId) errors.push('Invalid producerId');
    if (document.elements) {
      for (const element of document.elements) {
        if (!element) errors.push(`Invalid element reference: ${element}`);
      }
    }
  }
  
  if (modelName === 'Vote') {
    if (!document.userId) errors.push('Invalid userId');
    if (!document.elementId) errors.push('Invalid elementId');
    if (!document.sessionId) errors.push('Invalid sessionId');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Generate a unique invite code for sessions
 * Format: 8-character alphanumeric (uppercase, excludes confusing chars)
 */
export const generateInviteCode = async (): Promise<string> => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude 0, O, I, 1
  let code = '';
  let attempts = 0;
  const maxAttempts = 20;
  
  do {
    code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    attempts++;
    
    // Check if code already exists
    const existing = await Session.findOne({ inviteCode: code });
    if (!existing) {
      return code;
    }
  } while (attempts < maxAttempts);
  
  throw new Error('Failed to generate unique invite code after multiple attempts');
};

/**
 * Generate a unique song tag
 * Format: PREFIX-#### (e.g., SNG-0001, SNG-0002)
 */
export const generateSongTag = async (prefix: string = 'SNG'): Promise<string> => {
  // Get the highest existing tag number for this prefix
  const songs = await Song.find({
    'metadata.tags': { $regex: `^${prefix}-\\d+$` },
  })
    .select('metadata.tags')
    .sort({ createdAt: -1 })
    .limit(1000);
  
  let maxNumber = 0;
  
  for (const song of songs) {
    if (song.metadata?.tags) {
      for (const tag of song.metadata.tags) {
        const match = tag.match(new RegExp(`^${prefix}-(\\d+)$`));
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNumber) {
            maxNumber = num;
          }
        }
      }
    }
  }
  
  // Generate next number (pad with zeros to 4 digits)
  const nextNumber = maxNumber + 1;
  const tag = `${prefix}-${nextNumber.toString().padStart(4, '0')}`;
  
  // Verify uniqueness (in case of race condition)
  const existing = await Song.findOne({
    'metadata.tags': tag,
  });
  
  if (existing) {
    // If collision, try next number
    return `${prefix}-${(nextNumber + 1).toString().padStart(4, '0')}`;
  }
  
  return tag;
};

/**
 * Aggregate votes for a session using MongoDB aggregation pipeline
 * Returns vote statistics per element
 */
export const aggregateVotes = async (
  sessionId: string
): Promise<Array<{
  elementId: string;
  totalVotes: number;
  averageValue: number;
  positiveVotes: number;
  negativeVotes: number;
  neutralVotes: number;
  uniqueVoters: number;
  voteDistribution: Array<{ value: number; count: number }>;
}>> => {
  const results = await Vote.aggregate([
    // Match votes for this session
    {
      $match: {
        sessionId: new mongoose.Types.ObjectId(sessionId),
      },
    },
    // Group by element
    {
      $group: {
        _id: '$elementId',
        totalVotes: { $sum: 1 },
        averageValue: { $avg: '$value' },
        positiveVotes: {
          $sum: { $cond: [{ $gt: ['$value', 0.3] }, 1, 0] },
        },
        negativeVotes: {
          $sum: { $cond: [{ $lt: ['$value', -0.3] }, 1, 0] },
        },
        neutralVotes: {
          $sum: {
            $cond: [
              { $and: [{ $gte: ['$value', -0.3] }, { $lte: ['$value', 0.3] }] },
              1,
              0,
            ],
          },
        },
        uniqueVoters: { $addToSet: '$userId' },
        votes: { $push: '$value' },
      },
    },
    // Calculate unique voters count
    {
      $project: {
        elementId: '$_id',
        totalVotes: 1,
        averageValue: 1,
        positiveVotes: 1,
        negativeVotes: 1,
        neutralVotes: 1,
        uniqueVoters: { $size: '$uniqueVoters' },
        votes: 1,
      },
    },
    // Add vote distribution
    {
      $addFields: {
        voteDistribution: {
          $map: {
            input: [
              { range: [-1, -0.5], label: 'strongly_negative' },
              { range: [-0.5, -0.3], label: 'negative' },
              { range: [-0.3, 0.3], label: 'neutral' },
              { range: [0.3, 0.5], label: 'positive' },
              { range: [0.5, 1], label: 'strongly_positive' },
            ],
            as: 'range',
            in: {
              value: '$$range.label',
              count: {
                $size: {
                  $filter: {
                    input: '$votes',
                    as: 'vote',
                    cond: {
                      $and: [
                        { $gte: ['$$vote', '$$range.range.0'] },
                        { $lt: ['$$vote', '$$range.range.1'] },
                      ],
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    // Remove votes array from output
    {
      $project: {
        votes: 0,
      },
    },
    // Sort by total votes descending
    {
      $sort: { totalVotes: -1 },
    },
  ]);
  
  return results;
};

/**
 * Get comprehensive session analytics using MongoDB aggregation
 * Returns detailed statistics about session performance
 */
export const getSessionAnalytics = async (
  sessionId: string
): Promise<{
  session: {
    id: string;
    title: string;
    duration: number | null;
    isLive: boolean;
    elementCount: number;
    participantCount: number;
    activeParticipantCount: number;
  };
  votes: {
    total: number;
    uniqueVoters: number;
    averageRating: number;
    distribution: {
      positive: number;
      negative: number;
      neutral: number;
    };
  };
  elements: Array<{
    elementId: string;
    title: string;
    votes: number;
    averageRating: number;
    rank: number;
  }>;
  participants: Array<{
    userId: string;
    username: string;
    votesCast: number;
    joinedAt: Date;
    isActive: boolean;
  }>;
  timeline: Array<{
    timestamp: Date;
    event: string;
    data: any;
  }>;
  performance: {
    peakVotingTime: Date | null;
    averageVoteValue: number;
    engagementScore: number; // 0-1 based on votes, participants, duration
  };
}> => {
  const session = await Session.findById(sessionId)
    .populate('producerId', 'username avatar')
    .populate('elements', 'title category')
    .populate('participants.userId', 'username avatar');
  
  if (!session) {
    throw new Error('Session not found');
  }
  
  // Get vote statistics
  const votes = await Vote.find({ sessionId });
  const voteStats = await aggregateVotes(sessionId);
  
  // Calculate engagement score (0-1)
  const duration = session.duration || (session.isLive ? Date.now() - (session.startedAt?.getTime() || Date.now()) : 0);
  const durationMinutes = duration / 60000;
  const votesPerMinute = durationMinutes > 0 ? votes.length / durationMinutes : 0;
  const participantEngagement = session.participants.length > 0 
    ? votes.length / session.participants.length 
    : 0;
  
  const engagementScore = Math.min(1, (
    (votes.length / 100) * 0.4 + // Votes component (40%)
    (votesPerMinute / 10) * 0.3 + // Activity rate (30%)
    (participantEngagement / 5) * 0.3 // Participant engagement (30%)
  ));
  
  // Find peak voting time
  const voteTimestamps = votes.map(v => v.createdAt.getTime());
  const peakVotingTime = voteTimestamps.length > 0
    ? new Date(
        voteTimestamps.reduce((a, b) => a + b, 0) / voteTimestamps.length
      )
    : null;
  
  // Get participant statistics
  const participantStats = await Vote.aggregate([
    {
      $match: { sessionId: new mongoose.Types.ObjectId(sessionId) },
    },
    {
      $group: {
        _id: '$userId',
        votesCast: { $sum: 1 },
        averageValue: { $avg: '$value' },
      },
    },
  ]);
  
  // Build participant array with stats
  const participantsWithStats = session.participants.map((p: any) => {
    const stats = participantStats.find(
      (s) => s._id.toString() === p.userId.toString()
    );
    return {
      userId: p.userId._id.toString(),
      username: p.userId.username || 'Unknown',
      votesCast: stats?.votesCast || 0,
      joinedAt: p.joinedAt,
      isActive: p.isActive,
    };
  });
  
  // Build element rankings
  const elementsWithStats = await Promise.all(
    session.elements.map(async (element: any, index: number) => {
      const stats = voteStats.find(
        (s) => s.elementId.toString() === element._id.toString()
      );
      return {
        elementId: element._id.toString(),
        title: element.title || 'Untitled',
        votes: stats?.totalVotes || 0,
        averageRating: stats?.averageValue || 0,
        rank: index + 1,
      };
    })
  );
  
  // Sort elements by votes
  elementsWithStats.sort((a, b) => b.votes - a.votes);
  elementsWithStats.forEach((el, index) => {
    el.rank = index + 1;
  });
  
  // Build timeline (simplified - could be enhanced with more events)
  const timeline = [
    {
      timestamp: session.createdAt,
      event: 'session_created',
      data: { title: session.title },
    },
  ];
  
  if (session.startedAt) {
    timeline.push({
      timestamp: session.startedAt,
      event: 'session_started',
      data: {},
    });
  }
  
  if (session.endedAt) {
    timeline.push({
      timestamp: session.endedAt,
      event: 'session_ended',
      data: {},
    });
  }
  
  timeline.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  
  // Calculate vote distribution
  const positiveVotes = votes.filter(v => v.value > 0.3).length;
  const negativeVotes = votes.filter(v => v.value < -0.3).length;
  const neutralVotes = votes.length - positiveVotes - negativeVotes;
  
  const averageVoteValue = votes.length > 0
    ? votes.reduce((sum, v) => sum + v.value, 0) / votes.length
    : 0;
  
  return {
    session: {
      id: session._id.toString(),
      title: session.title,
      duration: session.duration,
      isLive: session.isLive,
      elementCount: session.elements.length,
      participantCount: session.participants.length,
      activeParticipantCount: session.participants.filter((p: any) => p.isActive).length,
    },
    votes: {
      total: votes.length,
      uniqueVoters: new Set(votes.map(v => v.userId.toString())).size,
      averageRating: (averageVoteValue + 1) / 2, // Normalize -1 to 1 to 0 to 1
      distribution: {
        positive: positiveVotes,
        negative: negativeVotes,
        neutral: neutralVotes,
      },
    },
    elements: elementsWithStats,
    participants: participantsWithStats,
    timeline,
    performance: {
      peakVotingTime,
      averageVoteValue,
      engagementScore,
    },
  };
};

/**
 * Export all models for easy importing
 */
export const Models = {
  User,
  Element,
  Session,
  Vote,
  Song,
  Feedback,
  Notification,
};

export default {
  clearAllCollections,
  getDatabaseStats,
  getUserStats,
  syncUserStats,
  cleanupOrphanedDocuments,
  rebuildIndexes,
  getCollectionSizes,
  validateReferences,
  generateInviteCode,
  generateSongTag,
  aggregateVotes,
  getSessionAnalytics,
  Models,
};

