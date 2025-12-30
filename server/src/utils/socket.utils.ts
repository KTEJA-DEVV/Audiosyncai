import { Server as SocketIOServer } from 'socket.io';
import { AuthenticatedSocket } from '../middleware/socketAuth';
import { getSocketService } from '../config/socket';

/**
 * Socket utility functions
 */

/**
 * Broadcast to a session room
 */
export const broadcastToSession = (
  sessionId: string,
  event: string,
  data: any
): void => {
  const socketService = getSocketService();
  const room = `session:${sessionId}`;
  (socketService as any).io.to(room).emit(event, data);
};

/**
 * Send to a specific user
 */
export const sendToUser = (userId: string, event: string, data: any): void => {
  const socketService = getSocketService();
  const room = `user:${userId}`;
  (socketService as any).io.to(room).emit(event, data);
};

/**
 * Get active users in a session
 */
export const getActiveUsersInSession = async (
  sessionId: string
): Promise<number> => {
  const socketService = getSocketService();
  return await socketService.getActiveUsers(sessionId);
};

/**
 * Check if user is connected
 */
export const isUserConnected = (userId: string): boolean => {
  const socketService = getSocketService();
  const room = `user:${userId}`;
  const sockets = (socketService as any).io.sockets.adapter.rooms.get(room);
  return sockets && sockets.size > 0;
};

/**
 * Get all connected socket IDs for a user
 */
export const getUserSocketIds = async (userId: string): Promise<string[]> => {
  const socketService = getSocketService();
  const room = `user:${userId}`;
  const sockets = await (socketService as any).io.in(room).fetchSockets();
  return sockets.map((s: AuthenticatedSocket) => s.id);
};

