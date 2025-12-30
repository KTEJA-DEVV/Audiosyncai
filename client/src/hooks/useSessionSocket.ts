import { useEffect, useState, useCallback, useRef } from 'react';
import { useSocket } from '@/context/SocketContext';

export interface SessionUpdate {
  session: {
    id: string;
    title: string;
    isLive: boolean;
    currentElementIndex: number;
    stats: {
      totalVotes: number;
      uniqueVoters: number;
      averageRating: number;
      views: number;
      activeUsers: number;
    };
    elements: any[];
    producer: {
      id: string;
      username: string;
      avatar?: string;
    };
  };
  voteStats: any[];
  timestamp: string;
}

export interface SessionUserEvent {
  userId: string;
  sessionId: string;
  timestamp: string;
}

export interface SessionStatusEvent {
  sessionId: string;
  status: 'started' | 'ended' | 'paused' | 'resumed';
  timestamp: string;
}

export const useSessionSocket = (sessionId: string | null) => {
  const { socket, isConnected } = useSocket();
  const [sessionUpdate, setSessionUpdate] = useState<SessionUpdate | null>(null);
  const [activeUsers, setActiveUsers] = useState(0);
  const [userJoined, setUserJoined] = useState<SessionUserEvent | null>(null);
  const [userLeft, setUserLeft] = useState<SessionUserEvent | null>(null);
  const [statusChange, setStatusChange] = useState<SessionStatusEvent | null>(null);

  // Join session room
  const joinSession = useCallback(() => {
    if (socket && sessionId && isConnected) {
      socket.emit('join_session', { sessionId });
    }
  }, [socket, sessionId, isConnected]);

  // Leave session room
  const leaveSession = useCallback(() => {
    if (socket && sessionId) {
      socket.emit('leave_session', { sessionId });
    }
  }, [socket, sessionId]);

  // Request session update
  const requestUpdate = useCallback(() => {
    if (socket && sessionId && isConnected) {
      // Request session state
      socket.emit('join_session', { sessionId });
    }
  }, [socket, sessionId, isConnected]);

  // Join session when connected
  useEffect(() => {
    if (isConnected && sessionId) {
      joinSession();
      requestUpdate();
    }

    return () => {
      if (sessionId) {
        leaveSession();
      }
    };
  }, [isConnected, sessionId, joinSession, leaveSession, requestUpdate]);

  // Listen to session events
  useEffect(() => {
    if (!socket || !sessionId) return;

    const handleSessionUpdate = (update: SessionUpdate) => {
      if (update.session.id === sessionId) {
        setSessionUpdate(update);
        setActiveUsers(update.session.stats.activeUsers);
      }
    };

    const timeoutRefs = useRef<NodeJS.Timeout[]>([]);

    const handleUserJoined = (event: SessionUserEvent) => {
      if (event.sessionId === sessionId) {
        setUserJoined(event);
        // Clear after animation
        const timeout = setTimeout(() => setUserJoined(null), 300);
        timeoutRefs.current.push(timeout);
      }
    };

    const handleUserLeft = (event: SessionUserEvent) => {
      if (event.sessionId === sessionId) {
        setUserLeft(event);
        // Clear after animation
        const timeout = setTimeout(() => setUserLeft(null), 300);
        timeoutRefs.current.push(timeout);
      }
    };

    const handleStatusChange = (event: SessionStatusEvent) => {
      if (event.sessionId === sessionId) {
        setStatusChange(event);
        // Request update after status change
        const timeout1 = setTimeout(() => requestUpdate(), 100);
        timeoutRefs.current.push(timeout1);
        // Clear after handling
        const timeout2 = setTimeout(() => setStatusChange(null), 500);
        timeoutRefs.current.push(timeout2);
      }
    };

    socket.on('session_state', handleSessionUpdate);
    socket.on('user_joined', handleUserJoined);
    socket.on('user_left', handleUserLeft);
    socket.on('session_status_changed', handleStatusChange);

    // Legacy event names for backward compatibility
    socket.on('session:update', handleSessionUpdate);
    socket.on('session:user-joined', handleUserJoined);
    socket.on('session:user-left', handleUserLeft);
    socket.on('session:status-changed', handleStatusChange);

    return () => {
      // Clear all timeouts
      timeoutRefs.current.forEach(timeout => clearTimeout(timeout));
      timeoutRefs.current = [];
      
      // Remove all socket listeners
      socket.off('session_state', handleSessionUpdate);
      socket.off('user_joined', handleUserJoined);
      socket.off('user_left', handleUserLeft);
      socket.off('session_status_changed', handleStatusChange);
      socket.off('session:update', handleSessionUpdate);
      socket.off('session:user-joined', handleUserJoined);
      socket.off('session:user-left', handleUserLeft);
      socket.off('session:status-changed', handleStatusChange);
    };
  }, [socket, sessionId, requestUpdate]);

  return {
    sessionUpdate,
    activeUsers,
    userJoined,
    userLeft,
    statusChange,
    joinSession,
    leaveSession,
    requestUpdate,
  };
};

export default useSessionSocket;

