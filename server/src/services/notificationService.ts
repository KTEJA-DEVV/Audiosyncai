import Notification from '../models/Notification.model';
import User from '../models/User.model';
import { getSocketService } from '../config/socket';

/**
 * Notification Service
 * Handles creating and sending notifications via Socket.IO
 */

export interface NotificationData {
  userId: string;
  type: 'session_started' | 'session_ended' | 'new_vote' | 'new_comment' | 'song_published' | 'element_used' | 'collaboration_request' | 'system';
  title: string;
  message: string;
  link?: string;
  metadata?: {
    sessionId?: string;
    songId?: string;
    elementId?: string;
    userId?: string;
    [key: string]: any;
  };
}

/**
 * Create and send notification
 */
export const createAndSendNotification = async (data: NotificationData): Promise<void> => {
  try {
    // Check user preferences before creating
    const user = await User.findById(data.userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Check if user wants this type of notification
    if (!user.preferences?.notifications?.push) {
      // User has disabled notifications, skip
      return;
    }

    // Create notification
    const notification = await Notification.createNotification({
      userId: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      link: data.link,
      metadata: data.metadata,
    });

    // Send via Socket.IO
    const socketService = getSocketService();
    await socketService.sendNotification(data.userId, {
      id: notification._id.toString(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      link: notification.link,
      metadata: notification.metadata,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    });
  } catch (error) {
    console.error('Error creating and sending notification:', error);
    // Don't throw - notifications are non-critical
  }
};

/**
 * Send notification when session starts
 */
export const notifySessionStarted = async (
  sessionId: string,
  _producerId: string,
  participantIds: string[]
): Promise<void> => {
  const promises = participantIds.map((userId) =>
    createAndSendNotification({
      userId,
      type: 'session_started',
      title: 'Session started',
      message: 'A session you joined has started',
      link: `/sessions/${sessionId}`,
      metadata: { sessionId },
    })
  );

  await Promise.all(promises);
};

/**
 * Send notification when session ends
 */
export const notifySessionEnded = async (
  sessionId: string,
  _producerId: string,
  participantIds: string[]
): Promise<void> => {
  const promises = participantIds.map((userId) =>
    createAndSendNotification({
      userId,
      type: 'session_ended',
      title: 'Session ended',
      message: 'A session you joined has ended',
      link: `/sessions/${sessionId}`,
      metadata: { sessionId },
    })
  );

  await Promise.all(promises);
};

/**
 * Send notification when song is published
 */
export const notifySongPublished = async (
  songId: string,
  producerId: string,
  followerIds: string[]
): Promise<void> => {
  const promises = followerIds.map((userId) =>
    createAndSendNotification({
      userId,
      type: 'song_published',
      title: 'New song published',
      message: 'A producer you follow has published a new song',
      link: `/songs/${songId}`,
      metadata: { songId, userId: producerId },
    })
  );

  await Promise.all(promises);
};

/**
 * Send notification when element is used
 */
export const notifyElementUsed = async (
  elementId: string,
  sessionId: string,
  producerId: string
): Promise<void> => {
  await createAndSendNotification({
    userId: producerId,
    type: 'element_used',
    title: 'Element used',
    message: 'Your element was used in a session',
    link: `/sessions/${sessionId}`,
    metadata: { elementId, sessionId },
  });
};

export default {
  createAndSendNotification,
  notifySessionStarted,
  notifySessionEnded,
  notifySongPublished,
  notifyElementUsed,
};

