import { getSocketService } from '../config/socket';
import Session from '../models/Session.model';

/**
 * Broadcast session status change to all connected clients
 */
export const broadcastSessionStatus = async (
  sessionId: string,
  status: 'started' | 'ended' | 'paused' | 'resumed'
): Promise<void> => {
  try {
    const socketService = getSocketService();
    await socketService.broadcastSessionStatus(sessionId, status);
  } catch (error) {
    console.error('Error broadcasting session status:', error);
  }
};

/**
 * Send notification to user via socket
 */
export const sendSocketNotification = async (
  userId: string,
  notification: any
): Promise<void> => {
  try {
    const socketService = getSocketService();
    await socketService.sendNotification(userId, notification);
  } catch (error) {
    console.error('Error sending socket notification:', error);
  }
};

/**
 * Get active users in a session
 */
export const getActiveSessionUsers = async (sessionId: string): Promise<number> => {
  try {
    const socketService = getSocketService();
    return await socketService.getActiveUsers(sessionId);
  } catch (error) {
    console.error('Error getting active users:', error);
    return 0;
  }
};

