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

    // Producer-only events (authorization checked in handlers)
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
      status: 'waiting' | 'active' | 'paused' | 'ended';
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

    // Request participant stats (producer only)
    socket.on('request_participant_stats', async (data: { sessionId: string }) => {
      await this.handleRequestParticipantStats(socket, data.sessionId);
    });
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

      // Validate session is joinable (not ended)
      if (session.status === 'ended' || session.isArchived) {
        socket.emit('error', { message: 'Session has ended' });
        return;
      }

      // Check if user is banned (if ban list exists in future)
      // For now, we'll allow all authenticated users

      // Add user as participant if not already
      await session.addParticipant(socket.userId);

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

      // Update element stats (element already fetched above)
      await element.updateStats();

      // Broadcast vote update (delta only - not full object)
      const room = `session:${data.sessionId}`;
      // Send delta instead of full vote object
      this.io.to(room).emit('vote_update', {
        sessionId: data.sessionId,
        elementId: data.elementId,
        delta: {
          value: data.value,
        },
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

      // Validate session is active
      if (session.status === 'ended') {
        socket.emit('error', { message: 'Cannot submit feedback to ended session' });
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

      // If voice feedback, queue for AI transcription (would be handled by background job)
      // For now, we'll just save the transcription if provided

      // Broadcast to producer room (not to all participants)
      const producerRoom = `user:${session.producerId}`;
      this.io.to(producerRoom).emit('new_feedback', {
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
      status: 'waiting' | 'active' | 'paused' | 'ended';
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

      // Verify producer authorization
      if (session.producerId.toString() !== socket.userId) {
        socket.emit('error', { message: 'Unauthorized: Only session producer can change status' });
        return;
      }

      // Update session status using model method
      await session.updateStatus(data.status);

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

      // Get vote stats using aggregated method
      const voteStatsArray = await Vote.getAggregatedStats(sessionId);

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
        // Use aggregated stats method for efficiency
        const voteStatsArray = await Vote.getAggregatedStats(sessionId);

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
   * Broadcast AI insight (to producer only)
   */
  async broadcastAIInsight(sessionId: string, insight: {
    type: 'recommendation' | 'analysis' | 'trend';
    title?: string;
    description?: string;
    content: string;
    confidence?: number;
  }): Promise<void> {
    try {
      const session = await Session.findById(sessionId);
      if (!session) return;

      // Send to producer's personal room
      const producerRoom = `user:${session.producerId}`;
      this.io.to(producerRoom).emit('ai_insight', {
        sessionId,
        insight: {
          type: insight.type,
          title: insight.title || insight.type,
          description: insight.description || insight.content,
          content: insight.content,
          confidence: insight.confidence || 0.8,
          createdAt: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error broadcasting AI insight:', error);
    }
  }

  /**
   * Handle request for participant stats (producer only)
   */
  private async handleRequestParticipantStats(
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

      // Verify producer authorization
      if (session.producerId.toString() !== socket.userId) {
        socket.emit('error', { message: 'Unauthorized: Only session producer can view stats' });
        return;
      }

      // Get active users in session
      const room = `session:${sessionId}`;
      const sockets = await this.io.in(room).fetchSockets();
      const activeUsers = sockets.length;

      // Get vote statistics
      const votes = await Vote.find({ sessionId });
      const voteVelocity = votes.filter(v => {
        const voteAge = Date.now() - v.createdAt.getTime();
        return voteAge < 60000; // Votes in last minute
      }).length;

      // Get unique voters
      const uniqueVoters = new Set(votes.map(v => v.userId.toString())).size;

      // Get participant engagement
      const participants = session.participants || [];
      const activeParticipants = participants.filter((p: any) => p.isActive).length;

      socket.emit('participant_stats', {
        sessionId,
        stats: {
          activeUsers,
          activeParticipants,
          totalVotes: votes.length,
          uniqueVoters,
          voteVelocity, // Votes per minute
          averageVotesPerUser: uniqueVoters > 0 ? votes.length / uniqueVoters : 0,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error getting participant stats:', error);
      socket.emit('error', { message: 'Failed to get participant stats' });
    }
  }
}

