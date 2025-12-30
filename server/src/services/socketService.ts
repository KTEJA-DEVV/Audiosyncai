import { Server as SocketIOServer } from 'socket.io';
import { AuthenticatedSocket } from '../middleware/socketAuth';
import Session from '../models/Session.model';
import Vote from '../models/Vote.model';
import Element from '../models/Element.model';
import { SessionSocketService } from './sessionSocket.service';

export class SocketService {
  private io: SocketIOServer;
  private sessionRooms: Map<string, Set<string>> = new Map(); // sessionId -> Set of socketIds
  private userSockets: Map<string, Set<string>> = new Map(); // userId -> Set of socketIds
  private sessionSocketService: SessionSocketService;

  constructor(io: SocketIOServer) {
    this.io = io;
    this.sessionSocketService = new SessionSocketService(io);
  }

  /**
   * Handle socket connection
   */
  async handleConnection(socket: AuthenticatedSocket): Promise<void> {
    console.log(`🔌 Client connected: ${socket.id} (User: ${socket.userId})`);

    if (!socket.userId) {
      socket.emit('error', { message: 'Authentication required' });
      return;
    }

    // Track user connection
    if (!this.userSockets.has(socket.userId)) {
      this.userSockets.set(socket.userId, new Set());
    }
    this.userSockets.get(socket.userId)!.add(socket.id);

    // Update user online status
    if (socket.user) {
      // User is already loaded in socketAuth middleware
      // Mark as online if first connection
      const userSockets = this.userSockets.get(socket.userId);
      if (userSockets && userSockets.size === 1) {
        // First connection for this user
        await this.updateUserOnlineStatus(socket.userId, true);
      }
    }

    // Join user's personal room for notifications
    socket.join(`user:${socket.userId}`);

    // Register session-specific handlers
    this.sessionSocketService.registerHandlers(socket);

    // Legacy event handlers for backward compatibility (map to new events)
    socket.on('session:join', (data: { sessionId: string }) => {
      this.handleJoinSession(socket, data.sessionId);
    });

    socket.on('session:leave', (data: { sessionId: string }) => {
      this.handleLeaveSession(socket, data.sessionId);
    });

    socket.on('vote:cast', async (data: { sessionId: string; elementId: string; value: number }) => {
      await this.handleVote(socket, data);
    });

    socket.on('session:request-update', (data: { sessionId: string }) => {
      this.handleRequestUpdate(socket, data.sessionId);
    });

    socket.on('disconnect', () => {
      this.handleDisconnect(socket);
    });
  }

  /**
   * Join a session room
   */
  private handleJoinSession(socket: AuthenticatedSocket, sessionId: string): void {
    if (!socket.userId) {
      socket.emit('error', { message: 'Not authenticated' });
      return;
    }

    const room = `session:${sessionId}`;
    socket.join(room);

    // Track session room membership
    if (!this.sessionRooms.has(sessionId)) {
      this.sessionRooms.set(sessionId, new Set());
    }
    this.sessionRooms.get(sessionId)?.add(socket.id);

    // Notify others in the session
    socket.to(room).emit('session:user-joined', {
      userId: socket.userId,
      sessionId,
      timestamp: new Date().toISOString(),
    });

    // Send current session state to the new user
    this.sendSessionUpdate(sessionId);
  }

  /**
   * Leave a session room
   */
  private handleLeaveSession(socket: AuthenticatedSocket, sessionId: string): void {
    if (!socket.userId) return;

    const room = `session:${sessionId}`;
    socket.leave(room);

    // Remove from tracking
    this.sessionRooms.get(sessionId)?.delete(socket.id);
    if (this.sessionRooms.get(sessionId)?.size === 0) {
      this.sessionRooms.delete(sessionId);
    }

    // Notify others in the session
    socket.to(room).emit('session:user-left', {
      userId: socket.userId,
      sessionId,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Handle vote casting
   */
  private async handleVote(
    socket: AuthenticatedSocket,
    data: { sessionId: string; elementId: string; value: number }
  ): Promise<void> {
    if (!socket.userId) {
      socket.emit('error', { message: 'Not authenticated' });
      return;
    }

    try {
      // Validate vote value
      if (data.value < -1 || data.value > 1) {
        socket.emit('error', { message: 'Vote value must be between -1 and 1' });
        return;
      }

      // Check if session exists and is live
      const session = await Session.findById(data.sessionId);
      if (!session) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }

      if (!session.isLive) {
        socket.emit('error', { message: 'Session is not live' });
        return;
      }

      // Create or update vote
      let vote = await Vote.findOne({
        userId: socket.userId,
        elementId: data.elementId,
        sessionId: data.sessionId,
      });

      if (vote) {
        vote.value = data.value;
        await vote.save();
      } else {
        vote = new Vote({
          userId: socket.userId,
          elementId: data.elementId,
          sessionId: data.sessionId,
          value: data.value,
        });
        await vote.save();
      }

      // Update element and session stats
      const element = await Element.findById(data.elementId);
      if (element) {
        await element.updateStats();
      }
      await session.updateStats();

      // Broadcast vote update to session room
      const room = `session:${data.sessionId}`;
      this.io.to(room).emit('vote:updated', {
        sessionId: data.sessionId,
        elementId: data.elementId,
        userId: socket.userId,
        value: data.value,
        timestamp: new Date().toISOString(),
      });

      // Send updated session stats
      this.sendSessionUpdate(data.sessionId);
    } catch (error: any) {
      console.error('Error handling vote:', error);
      socket.emit('error', { message: 'Failed to cast vote' });
    }
  }

  /**
   * Request session update
   */
  private async handleRequestUpdate(socket: AuthenticatedSocket, sessionId: string): Promise<void> {
    this.sendSessionUpdate(sessionId, socket.id);
  }

  /**
   * Send session update to room or specific socket
   */
  private async sendSessionUpdate(sessionId: string, socketId?: string): Promise<void> {
    try {
      const session = await Session.findById(sessionId)
        .populate('producerId', 'username avatar')
        .populate('elements', 'title duration waveform');

      if (!session) return;

      // Get vote stats
      const voteStats = await Vote.getAggregatedStats(sessionId);

      // Get active users count
      const room = `session:${sessionId}`;
      const sockets = await this.io.in(room).fetchSockets();
      const activeUsers = sockets.length;

      const update = {
        session: {
          id: session._id.toString(),
          title: session.title,
          isLive: session.isLive,
          currentElementIndex: session.currentElementIndex,
          stats: {
            ...session.stats,
            activeUsers,
          },
          elements: session.elements,
          producer: {
            id: (session.producerId as any)?._id?.toString(),
            username: (session.producerId as any)?.username,
            avatar: (session.producerId as any)?.avatar,
          },
        },
        voteStats,
        timestamp: new Date().toISOString(),
      };

      if (socketId) {
        this.io.to(socketId).emit('session:update', update);
      } else {
        this.io.to(room).emit('session:update', update);
      }
    } catch (error) {
      console.error('Error sending session update:', error);
    }
  }

  /**
   * Handle disconnect
   */
  private async handleDisconnect(socket: AuthenticatedSocket): Promise<void> {
    console.log(`🔌 Client disconnected: ${socket.id}`);

    if (!socket.userId) return;

    // Remove from user sockets tracking
    const userSockets = this.userSockets.get(socket.userId);
    if (userSockets) {
      userSockets.delete(socket.id);
      
      // If no more sockets for this user, mark as offline
      if (userSockets.size === 0) {
        this.userSockets.delete(socket.userId);
        await this.updateUserOnlineStatus(socket.userId, false);
      }
    }

    // Leave all session rooms
    for (const [sessionId, socketIds] of this.sessionRooms.entries()) {
      if (socketIds.has(socket.id)) {
        socketIds.delete(socket.id);
        const room = `session:${sessionId}`;
        socket.to(room).emit('session:user-left', {
          userId: socket.userId,
          sessionId,
          timestamp: new Date().toISOString(),
        });
      }
    }
  }

  /**
   * Update user online status
   */
  private async updateUserOnlineStatus(userId: string, isOnline: boolean): Promise<void> {
    try {
      const User = (await import('../models/User.model')).default;
      await User.findByIdAndUpdate(userId, {
        // Note: User model doesn't have isOnline field, but we can track via lastLoginAt
        lastLoginAt: isOnline ? new Date() : undefined,
      });
    } catch (error) {
      console.error('Error updating user online status:', error);
    }
  }

  /**
   * Broadcast session status change
   */
  async broadcastSessionStatus(sessionId: string, status: 'started' | 'ended' | 'paused' | 'resumed'): Promise<void> {
    const room = `session:${sessionId}`;
    this.io.to(room).emit('session:status-changed', {
      sessionId,
      status,
      timestamp: new Date().toISOString(),
    });

    // Send full update after status change
    await this.sendSessionUpdate(sessionId);
  }

  /**
   * Send notification to user
   */
  async sendNotification(userId: string, notification: any): Promise<void> {
    this.io.to(`user:${userId}`).emit('notification:new', notification);
  }

  /**
   * Get active users in a session
   */
  async getActiveUsers(sessionId: string): Promise<number> {
    const room = `session:${sessionId}`;
    const sockets = await this.io.in(room).fetchSockets();
    return sockets.length;
  }

  /**
   * Broadcast element added
   */
  async broadcastElementAdded(sessionId: string, element: any): Promise<void> {
    await this.sessionSocketService.broadcastElementAdded(sessionId, element);
  }

  /**
   * Broadcast AI insight
   */
  async broadcastAIInsight(sessionId: string, insight: {
    type: 'recommendation' | 'analysis' | 'trend';
    content: string;
    confidence?: number;
  }): Promise<void> {
    await this.sessionSocketService.broadcastAIInsight(sessionId, insight);
  }
}

