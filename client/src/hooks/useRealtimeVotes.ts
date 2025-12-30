import { useEffect, useState, useCallback, useRef } from 'react';
import { useSocket } from '@/context/SocketContext';

export interface VoteUpdate {
  sessionId: string;
  elementId: string;
  userId: string;
  value: number;
  timestamp: string;
}

export interface VoteStats {
  elementId: string;
  totalVotes: number;
  averageValue: number;
  positiveVotes: number;
  negativeVotes: number;
  uniqueVoters: number;
}

export const useRealtimeVotes = (sessionId: string | null) => {
  const { socket, isConnected } = useSocket();
  const [voteUpdates, setVoteUpdates] = useState<VoteUpdate[]>([]);
  const [voteStats, setVoteStats] = useState<Map<string, VoteStats>>(new Map());
  const [flashElement, setFlashElement] = useState<string | null>(null);
  const timeoutRefs = useRef<NodeJS.Timeout[]>([]);
  const mountedRef = useRef(true);

  // Cast a vote
  const castVote = useCallback(
    (elementId: string, value: number) => {
      if (socket && sessionId && isConnected) {
        socket.emit('cast_vote', {
          sessionId,
          elementId,
          value,
        });
      }
    },
    [socket, sessionId, isConnected]
  );

  // Listen to vote updates
  useEffect(() => {
    if (!socket || !sessionId) return;

    const handleVoteUpdate = (update: VoteUpdate) => {
      if (update.sessionId === sessionId && mountedRef.current) {
        setVoteUpdates((prev: VoteUpdate[]) => [...prev, update].slice(-50));
        
        // Flash effect for the element
        setFlashElement(update.elementId);
        const timeout = setTimeout(() => {
          if (mountedRef.current) {
            setFlashElement(null);
          }
        }, 300);
        timeoutRefs.current.push(timeout);
      }
    };

    const handleSessionUpdate = (update: any) => {
      if (update.session?.id === sessionId && update.voteStats && mountedRef.current) {
        const statsMap = new Map<string, VoteStats>();
        update.voteStats.forEach((stat: any) => {
          statsMap.set(stat.elementId, {
            elementId: stat.elementId,
            totalVotes: stat.totalVotes,
            averageValue: stat.averageValue,
            positiveVotes: stat.positiveVotes,
            negativeVotes: stat.negativeVotes,
            uniqueVoters: stat.uniqueVoters,
          });
        });
        setVoteStats((prev: Map<string, VoteStats>) => {
          const newMap = new Map(prev);
          statsMap.forEach((value, key) => newMap.set(key, value));
          return newMap;
        });
      }
    };

    socket.on('vote_update', handleVoteUpdate);
    socket.on('votes_batch_update', handleSessionUpdate);
    socket.on('session_state', handleSessionUpdate);

    // Legacy event names for backward compatibility
    socket.on('vote:updated', handleVoteUpdate);
    socket.on('session:update', handleSessionUpdate);

    return () => {
      mountedRef.current = false;
      // Clear all timeouts
      timeoutRefs.current.forEach(timeout => clearTimeout(timeout));
      timeoutRefs.current = [];
      
      // Remove all socket listeners
      socket.off('vote_update', handleVoteUpdate);
      socket.off('votes_batch_update', handleSessionUpdate);
      socket.off('session_state', handleSessionUpdate);
      socket.off('vote:updated', handleVoteUpdate);
      socket.off('session:update', handleSessionUpdate);
    };
  }, [socket, sessionId]);

  // Reset mounted ref when sessionId changes
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, [sessionId]);

  // Get stats for a specific element
  const getElementStats = useCallback(
    (elementId: string): VoteStats | null => {
      return voteStats.get(elementId) || null;
    },
    [voteStats]
  );

  // Get all stats
  const getAllStats = useCallback((): VoteStats[] => {
    return Array.from(voteStats.values());
  }, [voteStats]);

  // Check if element is flashing
  const isElementFlashing = useCallback(
    (elementId: string): boolean => {
      return flashElement === elementId;
    },
    [flashElement]
  );

  return {
    voteUpdates,
    voteStats,
    castVote,
    getElementStats,
    getAllStats,
    isElementFlashing,
  };
};

export default useRealtimeVotes;

