import { Server as SocketIOServer } from 'socket.io';
import { AuthenticatedSocket } from '../middleware/socketAuth';
import Session from '../models/Session.model';
import Element from '../models/Element.model';
import Feedback from '../models/Feedback.model';
import Vote from '../models/Vote.model';
import Song from '../models/Song.model';

/**
 * Session-specific Socket.IO service
 * Handles all session-related real-time events
 */
export class SessionSocketService {
  private io: SocketIOServer;

  constructor(io: SocketIOServer) {
    this.io = io;
  }

  /**
   * Register session-specific event handlers
   */
  registerHandlers(socket: AuthenticatedSocket): void {
    // Join session
    socket.on('join_session', (data: { sessionId: string }) => {
      this.handleJoinSession(socket, data.sessionId);
    });

    // Leave session
    socket.on('leave_session', (data: { sessionId: string }) => {
      this.handleLeaveSession(socket, data.sessionId);
    });

    // Cast vote
    socket.on('cast_vote', async (data: { sessionId: string; elementId: string; value: number }) => {
      await this.handleCastVote(socket, data);
    });

    // Submit feedback
    socket.on('submit_feedback', async (data: {
      sessionId: string;
      content: string;
      type?: 'comment' | 'suggestion' | 'question';
      transcription?: string;
    }) => {
      await this.handleSubmitFeedback(socket, data);
    });

    // Producer-only events
    if (socket.userRole === 'producer') {
      // Update element status
      socket.on('update_element_status', async (data: {
        sessionId: string;
        elementId: string;
        status: 'active' | 'paused' | 'removed';
      }) => {
        await this.handleUpdateElementStatus(socket, data);
      });

      // Change session status
      socket.on('change_session_status', async (data: {
        sessionId: string;
        status: 'started' | 'ended' | 'paused' | 'resumed';
      }) => {
        await this.handleChangeSessionStatus(socket, data);
      });

      // Save song
      socket.on('save_song', async (data: {
        sessionId: string;
        title: string;
        description?: string;
        elementIds: string[];
      }) => {
        await this.handleSaveSong(socket, data);
      });
    }
  }

  /**
   * Join a session room
   */
  private async handleJoinSession(
    socket: AuthenticatedSocket,
    sessionId: string
  ): Promise<void> {
    if (!socket.userId) {
      socket.emit('error', { message: 'Not authenticated' });
      return;
    }

    try {
      const session = await Session.findById(sessionId);
      if (!session) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }

      const room = `session:${sessionId}`;
      socket.join(room);

      // Notify others
      socket.to(room).emit('user_joined', {
        userId: socket.userId,
        sessionId,
        timestamp: new Date().toISOString(),
      });

      // Send current session state to the new user
      await this.sendSessionState(socket, sessionId);
    } catch (error: any) {
      console.error('Error joining session:', error);
      socket.emit('error', { message: 'Failed to join session' });
    }
  }

  /**
   * Leave a session room
   */
  private async handleLeaveSession(
    socket: AuthenticatedSocket,
    sessionId: string
  ): Promise<void> {
    if (!socket.userId) return;

    const room = `session:${sessionId}`;
    socket.leave(room);

    // Notify others
    socket.to(room).emit('user_left', {
      userId: socket.userId,
      sessionId,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Handle vote casting
   */
  private async handleCastVote(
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

      // Update element stats
      const element = await Element.findById(data.elementId);
      if (element) {
        await element.updateStats();
      }

      // Broadcast vote update
      const room = `session:${data.sessionId}`;
      this.io.to(room).emit('vote_update', {
        sessionId: data.sessionId,
        elementId: data.elementId,
        userId: socket.userId,
        value: data.value,
        timestamp: new Date().toISOString(),
      });

      // Send batch vote update periodically (debounced)
      await this.sendBatchVoteUpdate(data.sessionId);
    } catch (error: any) {
      console.error('Error handling vote:', error);
      socket.emit('error', { message: 'Failed to cast vote' });
    }
  }

  /**
   * Handle feedback submission
   */
  private async handleSubmitFeedback(
    socket: AuthenticatedSocket,
    data: {
      sessionId: string;
      content: string;
      type?: 'comment' | 'suggestion' | 'question';
      transcription?: string;
    }
  ): Promise<void> {
    if (!socket.userId) {
      socket.emit('error', { message: 'Not authenticated' });
      return;
    }

    try {
      const session = await Session.findById(data.sessionId);
      if (!session) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }

      // Create feedback
      const feedback = new Feedback({
        userId: socket.userId,
        targetType: 'session',
        targetId: data.sessionId,
        content: data.content,
        type: data.type || 'comment',
        transcription: data.transcription,
      });

      await feedback.save();

      // Broadcast to session
      const room = `session:${data.sessionId}`;
      this.io.to(room).emit('new_feedback', {
        id: feedback._id.toString(),
        userId: socket.userId,
        sessionId: data.sessionId,
        content: data.content,
        type: feedback.type,
        transcription: data.transcription,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      socket.emit('error', { message: 'Failed to submit feedback' });
    }
  }

  /**
   * Handle element status update (producer only)
   */
  private async handleUpdateElementStatus(
    socket: AuthenticatedSocket,
    data: {
      sessionId: string;
      elementId: string;
      status: 'active' | 'paused' | 'removed';
    }
  ): Promise<void> {
    if (!socket.userId) {
      socket.emit('error', { message: 'Not authenticated' });
      return;
    }

    try {
      const session = await Session.findById(data.sessionId);
      if (!session) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }

      // Verify producer
      if (session.producerId.toString() !== socket.userId) {
        socket.emit('error', { message: 'Unauthorized' });
        return;
      }

      const element = await Element.findById(data.elementId);
      if (!element) {
        socket.emit('error', { message: 'Element not found' });
        return;
      }

      const room = `session:${data.sessionId}`;

      if (data.status === 'removed') {
        // Remove element from session
        session.elements = session.elements.filter(
          (elId) => elId.toString() !== data.elementId
        );
        await session.save();

        this.io.to(room).emit('element_removed', {
          sessionId: data.sessionId,
          elementId: data.elementId,
          timestamp: new Date().toISOString(),
        });
      } else {
        // Update element status
        this.io.to(room).emit('element_updated', {
          sessionId: data.sessionId,
          elementId: data.elementId,
          status: data.status,
          timestamp: new Date().toISOString(),
        });
      }

      // Send updated session state
      await this.sendSessionState(socket, data.sessionId);
    } catch (error: any) {
      console.error('Error updating element status:', error);
      socket.emit('error', { message: 'Failed to update element status' });
    }
  }

  /**
   * Handle session status change (producer only)
   */
  private async handleChangeSessionStatus(
    socket: AuthenticatedSocket,
    data: {
      sessionId: string;
      status: 'started' | 'ended' | 'paused' | 'resumed';
    }
  ): Promise<void> {
    if (!socket.userId) {
      socket.emit('error', { message: 'Not authenticated' });
      return;
    }

    try {
      const session = await Session.findById(data.sessionId);
      if (!session) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }

      // Verify producer
      if (session.producerId.toString() !== socket.userId) {
        socket.emit('error', { message: 'Unauthorized' });
        return;
      }

      // Update session status
      if (data.status === 'started') {
        session.isLive = true;
        session.startedAt = new Date();
      } else if (data.status === 'ended') {
        session.isLive = false;
        session.endedAt = new Date();
      }

      await session.save();

      // Broadcast status change
      const room = `session:${data.sessionId}`;
      this.io.to(room).emit('session_status_changed', {
        sessionId: data.sessionId,
        status: data.status,
        timestamp: new Date().toISOString(),
      });

      // Send updated session state
      await this.sendSessionState(socket, data.sessionId);
    } catch (error: any) {
      console.error('Error changing session status:', error);
      socket.emit('error', { message: 'Failed to change session status' });
    }
  }

  /**
   * Handle song save (producer only)
   */
  private async handleSaveSong(
    socket: AuthenticatedSocket,
    data: {
      sessionId: string;
      title: string;
      description?: string;
      elementIds: string[];
    }
  ): Promise<void> {
    if (!socket.userId) {
      socket.emit('error', { message: 'Not authenticated' });
      return;
    }

    try {
      const session = await Session.findById(data.sessionId);
      if (!session) {
        socket.emit('error', { message: 'Session not found' });
        return;
      }

      // Verify producer
      if (session.producerId.toString() !== socket.userId) {
        socket.emit('error', { message: 'Unauthorized' });
        return;
      }

      // Create song (simplified - actual implementation would mix audio)
      const song = new Song({
        producerId: socket.userId,
        sessionId: data.sessionId,
        title: data.title,
        description: data.description,
        elements: data.elementIds,
        audioUrl: '', // Would be generated by audio mixing service
        duration: 0, // Would be calculated
        voteSummary: {
          totalVotes: session.stats.totalVotes,
          averageRating: session.stats.averageRating,
          positiveVotes: 0, // Would be calculated
          negativeVotes: 0, // Would be calculated
          elementBreakdown: [],
        },
      });

      await song.save();

      // Broadcast song saved
      const room = `session:${data.sessionId}`;
      this.io.to(room).emit('song_saved', {
        sessionId: data.sessionId,
        songId: song._id.toString(),
        title: song.title,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error saving song:', error);
      socket.emit('error', { message: 'Failed to save song' });
    }
  }

  /**
   * Send session state to socket
   */
  private async sendSessionState(
    socket: AuthenticatedSocket,
    sessionId: string
  ): Promise<void> {
    try {
      const session = await Session.findById(sessionId)
        .populate('producerId', 'username avatar')
        .populate('elements');

      if (!session) return;

      // Get vote stats
      const votes = await Vote.find({ sessionId });
      const voteStats = votes.reduce((acc: any, vote) => {
        if (!acc[vote.elementId.toString()]) {
          acc[vote.elementId.toString()] = {
            elementId: vote.elementId.toString(),
            totalVotes: 0,
            averageValue: 0,
            positiveVotes: 0,
            negativeVotes: 0,
            uniqueVoters: new Set(),
          };
        }
        const stat = acc[vote.elementId.toString()];
        stat.totalVotes += 1;
        stat.averageValue += vote.value;
        if (vote.value > 0) stat.positiveVotes += 1;
        if (vote.value < 0) stat.negativeVotes += 1;
        stat.uniqueVoters.add(vote.userId.toString());
        return acc;
      }, {});

      // Convert to array and calculate averages
      const voteStatsArray = Object.values(voteStats).map((stat: any) => ({
        elementId: stat.elementId,
        totalVotes: stat.totalVotes,
        averageValue: stat.totalVotes > 0 ? stat.averageValue / stat.totalVotes : 0,
        positiveVotes: stat.positiveVotes,
        negativeVotes: stat.negativeVotes,
        uniqueVoters: stat.uniqueVoters.size,
      }));

      // Get active users
      const room = `session:${sessionId}`;
      const sockets = await this.io.in(room).fetchSockets();
      const activeUsers = sockets.length;

      socket.emit('session_state', {
        session: {
          id: session._id.toString(),
          title: session.title,
          isLive: session.isLive,
          currentElementIndex: session.currentElementIndex || 0,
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
        voteStats: voteStatsArray,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error sending session state:', error);
    }
  }

  /**
   * Send batch vote update (debounced)
   */
  private voteUpdateTimeouts: Map<string, NodeJS.Timeout> = new Map();

  private async sendBatchVoteUpdate(sessionId: string): Promise<void> {
    // Clear existing timeout
    const existingTimeout = this.voteUpdateTimeouts.get(sessionId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    // Set new timeout (debounce 500ms)
    const timeout = setTimeout(async () => {
      try {
        const votes = await Vote.find({ sessionId });
        const voteStats = votes.reduce((acc: any, vote) => {
          if (!acc[vote.elementId.toString()]) {
            acc[vote.elementId.toString()] = {
              elementId: vote.elementId.toString(),
              totalVotes: 0,
              averageValue: 0,
              positiveVotes: 0,
              negativeVotes: 0,
              uniqueVoters: new Set(),
            };
          }
          const stat = acc[vote.elementId.toString()];
          stat.totalVotes += 1;
          stat.averageValue += vote.value;
          if (vote.value > 0) stat.positiveVotes += 1;
          if (vote.value < 0) stat.negativeVotes += 1;
          stat.uniqueVoters.add(vote.userId.toString());
          return acc;
        }, {});

        const voteStatsArray = Object.values(voteStats).map((stat: any) => ({
          elementId: stat.elementId,
          totalVotes: stat.totalVotes,
          averageValue: stat.totalVotes > 0 ? stat.averageValue / stat.totalVotes : 0,
          positiveVotes: stat.positiveVotes,
          negativeVotes: stat.negativeVotes,
          uniqueVoters: stat.uniqueVoters.size,
        }));

        const room = `session:${sessionId}`;
        this.io.to(room).emit('votes_batch_update', {
          sessionId,
          voteStats: voteStatsArray,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Error sending batch vote update:', error);
      } finally {
        this.voteUpdateTimeouts.delete(sessionId);
      }
    }, 500);

    this.voteUpdateTimeouts.set(sessionId, timeout);
  }

  /**
   * Broadcast element added
   */
  async broadcastElementAdded(sessionId: string, element: any): Promise<void> {
    const room = `session:${sessionId}`;
    this.io.to(room).emit('element_added', {
      sessionId,
      element: {
        id: element._id.toString(),
        title: element.title,
        audioUrl: element.audioUrl,
        duration: element.duration,
        category: element.category,
      },
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Broadcast AI insight
   */
  async broadcastAIInsight(sessionId: string, insight: {
    type: 'recommendation' | 'analysis' | 'trend';
    content: string;
    confidence?: number;
  }): Promise<void> {
    const room = `session:${sessionId}`;
    this.io.to(room).emit('ai_insight', {
      sessionId,
      insight: {
        ...insight,
        createdAt: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    });
  }
}

