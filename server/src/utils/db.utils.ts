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
  Models,
};

