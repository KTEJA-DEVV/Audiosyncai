import { useState, useEffect, useCallback } from 'react';
import { useSessionSocket } from './useSessionSocket';
import { useRealtimeVotes } from './useRealtimeVotes';
import { useRealtimeFeedback } from './useRealtimeFeedback';
import { useSocket } from './useSocket';
import { sessionService, Session } from '@/services/sessionService';
import { toast } from 'react-hot-toast';

export interface ProducerSessionState {
  session: Session | null;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook for managing producer session state and actions
 */
export const useProducerSession = (sessionId: string | null) => {
  const { socket, isConnected } = useSocket();
  const { sessionUpdate, activeUsers, statusChange } = useSessionSocket(sessionId);
  const { voteStats, castVote } = useRealtimeVotes(sessionId);
  const { feedbackMessages, sentiment } = useRealtimeFeedback(sessionId);

  const [state, setState] = useState<ProducerSessionState>({
    session: null,
    status: 'waiting',
    isLoading: true,
    error: null,
  });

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
   * Start session
   */
  const startSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      const session = await sessionService.startSession(sessionId);
      setState((prev) => ({
        ...prev,
        session,
        status: 'active',
      }));
      toast.success('Session started');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to start session';
      toast.error(errorMsg);
      throw error;
    }
  }, [sessionId]);

  /**
   * Pause session
   */
  const pauseSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      const session = await sessionService.pauseSession(sessionId);
      setState((prev) => ({
        ...prev,
        session,
        status: 'paused',
      }));
      toast.success('Session paused');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to pause session';
      toast.error(errorMsg);
      throw error;
    }
  }, [sessionId]);

  /**
   * Resume session
   */
  const resumeSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      const session = await sessionService.resumeSession(sessionId);
      setState((prev) => ({
        ...prev,
        session,
        status: 'active',
      }));
      toast.success('Session resumed');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to resume session';
      toast.error(errorMsg);
      throw error;
    }
  }, [sessionId]);

  /**
   * End session
   */
  const endSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      const session = await sessionService.endSession(sessionId);
      setState((prev) => ({
        ...prev,
        session,
        status: 'ended',
      }));
      toast.success('Session ended');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || 'Failed to end session';
      toast.error(errorMsg);
      throw error;
    }
  }, [sessionId]);

  /**
   * Update element status
   */
  const updateElementStatus = useCallback(
    async (elementId: string, status: 'active' | 'paused' | 'removed') => {
      if (!socket || !sessionId || !isConnected) return;

      try {
        socket.emit('update_element_status', {
          sessionId,
          elementId,
          status,
        });
      } catch (error: any) {
        toast.error('Failed to update element status');
      }
    },
    [socket, sessionId, isConnected]
  );

  /**
   * Save song
   */
  const saveSong = useCallback(
    async (title: string, description: string, elementIds: string[]) => {
      if (!socket || !sessionId || !isConnected) return;

      try {
        socket.emit('save_song', {
          sessionId,
          title,
          description,
          elementIds,
        });
        toast.success('Song saved');
      } catch (error: any) {
        toast.error('Failed to save song');
      }
    },
    [socket, sessionId, isConnected]
  );

  /**
   * Update session name
   */
  const updateSessionName = useCallback(
    async (title: string) => {
      if (!sessionId) return;

      try {
        const session = await sessionService.updateSession(sessionId, { title });
        setState((prev) => ({
          ...prev,
          session,
        }));
        toast.success('Session name updated');
      } catch (error: any) {
        const errorMsg = error.response?.data?.error?.message || 'Failed to update session name';
        toast.error(errorMsg);
      }
    },
    [sessionId]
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
    sentiment,

    // Actions
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    updateElementStatus,
    saveSong,
    updateSessionName,
    refreshSession: fetchSession,
  };
};

export default useProducerSession;

