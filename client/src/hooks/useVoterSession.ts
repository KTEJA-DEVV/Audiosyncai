import { useState, useEffect, useCallback } from 'react';
import { useSessionSocket } from './useSessionSocket';
import { useRealtimeVotes } from './useRealtimeVotes';
import { useRealtimeFeedback } from './useRealtimeFeedback';
import { useSocket } from './useSocket';
import { sessionService, Session } from '@/services/sessionService';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface VoterSessionState {
  session: Session | null;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  isLoading: boolean;
  error: string | null;
  currentVotes: Map<string, number>; // elementId -> vote value (-1, 0, 1)
}

/**
 * Hook for managing voter session state and actions
 */
export const useVoterSession = (sessionId: string | null) => {
  const { socket, isConnected } = useSocket();
  const { sessionUpdate, activeUsers, statusChange } = useSessionSocket(sessionId);
  const { voteStats, castVote: socketCastVote } = useRealtimeVotes(sessionId);
  const { feedbackMessages, submitFeedback } = useRealtimeFeedback(sessionId);

  const [state, setState] = useState<VoterSessionState>({
    session: null,
    status: 'waiting',
    isLoading: true,
    error: null,
    currentVotes: new Map(),
  });

  /**
   * Fetch session by invite code
   */
  const fetchSessionByInviteCode = useCallback(async (inviteCode: string): Promise<Session | null> => {
    try {
      const response = await axios.get<{ success: boolean; data: { session: Session } }>(
        `${API_URL}/sessions/invite/${inviteCode}`
      );
      if (response.data.success) {
        return response.data.data.session;
      }
      return null;
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Session not found';
      toast.error(errorMsg);
      return null;
    }
  }, []);

  /**
   * Fetch session data
   */
  const fetchSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const session = await sessionService.getSession(sessionId);
      
      setState((prev) => ({
        ...prev,
        session,
        status: session.isLive ? 'active' : 'ended',
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to load session';
      setState((prev) => ({
        ...prev,
        error: errorMsg,
        isLoading: false,
      }));
      toast.error(errorMsg);
    }
  }, [sessionId]);

  /**
   * Cast a vote
   */
  const castVote = useCallback(
    async (elementId: string, value: number) => {
      if (!sessionId || !socket || !isConnected) {
        toast.error('Not connected to session');
        return;
      }

      // Validate vote value
      if (value < -1 || value > 1) {
        toast.error('Invalid vote value');
        return;
      }

      try {
        // Update local state immediately for instant feedback
        setState((prev) => {
          const newVotes = new Map(prev.currentVotes);
          if (value === 0) {
            newVotes.delete(elementId);
          } else {
            newVotes.set(elementId, value);
          }
          return { ...prev, currentVotes: newVotes };
        });

        // Send vote via Socket.IO
        socketCastVote(elementId, value);
      } catch (error: any) {
        toast.error('Failed to cast vote');
        // Revert local state on error
        setState((prev) => {
          const newVotes = new Map(prev.currentVotes);
          newVotes.delete(elementId);
          return { ...prev, currentVotes: newVotes };
        });
      }
    },
    [sessionId, socket, isConnected, socketCastVote]
  );

  /**
   * Submit feedback
   */
  const sendFeedback = useCallback(
    async (content: string, type: 'comment' | 'suggestion' | 'question' = 'comment') => {
      if (!sessionId) return;

      try {
        await submitFeedback(content, type);
        toast.success('Feedback submitted');
      } catch (error: any) {
        toast.error('Failed to submit feedback');
      }
    },
    [sessionId, submitFeedback]
  );

  // Fetch session on mount and when sessionId changes
  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  // Update status from socket events
  useEffect(() => {
    if (statusChange) {
      const statusMap: Record<string, 'waiting' | 'active' | 'paused' | 'ended'> = {
        started: 'active',
        paused: 'paused',
        resumed: 'active',
        ended: 'ended',
      };
      setState((prev) => ({
        ...prev,
        status: statusMap[statusChange.status] || prev.status,
      }));
    }
  }, [statusChange]);

  // Update session from socket updates
  useEffect(() => {
    if (sessionUpdate?.session) {
      setState((prev) => ({
        ...prev,
        session: {
          ...prev.session!,
          ...sessionUpdate.session,
        } as Session,
      }));
    }
  }, [sessionUpdate]);

  return {
    // State
    session: state.session,
    status: state.status,
    isLoading: state.isLoading,
    error: state.error,
    activeUsers: activeUsers || 0,
    voteStats,
    feedbackMessages,
    currentVotes: state.currentVotes,

    // Actions
    castVote,
    sendFeedback,
    fetchSessionByInviteCode,
    refreshSession: fetchSession,
  };
};

export default useVoterSession;

