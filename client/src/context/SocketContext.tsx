import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthUser } from '@/hooks/useAuthUser';

type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

interface QueuedEvent {
  event: string;
  data: any;
  timestamp: number;
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connectionState: ConnectionState;
  reconnect: () => void;
  queueEvent: (event: string, data: any) => void;
  flushEventQueue: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const user = useAuthUser();
  const eventQueue = useRef<QueuedEvent[]>([]);
  const reconnectAttempts = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const maxReconnectDelay = 30000; // 30 seconds max
  const baseReconnectDelay = 1000; // 1 second base

  /**
   * Calculate exponential backoff delay
   */
  const getReconnectDelay = useCallback((): number => {
    const delay = Math.min(
      baseReconnectDelay * Math.pow(2, reconnectAttempts.current),
      maxReconnectDelay
    );
    // Add jitter to prevent thundering herd
    return delay + Math.random() * 1000;
  }, []);

  /**
   * Queue an event to be sent when connection is restored
   */
  const queueEvent = useCallback((event: string, data: any) => {
    eventQueue.current.push({
      event,
      data,
      timestamp: Date.now(),
    });
    // Keep only last 100 events
    if (eventQueue.current.length > 100) {
      eventQueue.current = eventQueue.current.slice(-100);
    }
  }, []);

  /**
   * Flush queued events when connection is restored
   */
  const flushEventQueue = useCallback(() => {
    if (!socket || !socket.connected) return;

    const events = [...eventQueue.current];
    eventQueue.current = [];

    // Send queued events
    events.forEach((queuedEvent) => {
      // Only send events from last 5 minutes
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
      if (queuedEvent.timestamp > fiveMinutesAgo) {
        socket.emit(queuedEvent.event, queuedEvent.data);
      }
    });
  }, [socket]);

  const initializeSocket = useCallback(() => {
    if (!user) {
      // Don't connect if user is not authenticated
      if (socket) {
        socket.close();
        setSocket(null);
        setConnectionState('disconnected');
      }
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const token = localStorage.getItem('auth_token');

    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: false, // We'll handle reconnection manually with exponential backoff
      auth: {
        token,
      },
    });

    newSocket.on('connect', () => {
      setConnectionState('connected');
      reconnectAttempts.current = 0;
      
      // Flush queued events
      flushEventQueue();
    });

    newSocket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') {
        // Server disconnected, don't reconnect automatically
        setConnectionState('disconnected');
      } else {
        // Client disconnected, attempt reconnection with exponential backoff
        setConnectionState('connecting');
        attemptReconnect(newSocket);
      }
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setConnectionState('error');
      attemptReconnect(newSocket);
    });

    setSocket(newSocket);

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      // Remove all listeners before closing
      newSocket.removeAllListeners();
      newSocket.close();
    };
  }, [user, flushEventQueue]);

  /**
   * Attempt reconnection with exponential backoff
   */
  const attemptReconnect = useCallback((socketInstance: Socket) => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    reconnectAttempts.current += 1;
    const delay = getReconnectDelay();

    reconnectTimeoutRef.current = setTimeout(() => {
      if (!socketInstance.connected) {
        setConnectionState('connecting');
        socketInstance.connect();
      }
    }, delay);
  }, [getReconnectDelay]);

  useEffect(() => {
    const cleanup = initializeSocket();
    return cleanup;
  }, [initializeSocket]);

  const reconnect = useCallback(() => {
    reconnectAttempts.current = 0;
    if (socket) {
      socket.connect();
    } else {
      initializeSocket();
    }
  }, [socket, initializeSocket]);

  // Sync state after reconnection
  useEffect(() => {
    if (socket && socket.connected && connectionState === 'connected') {
      // Request state sync for active sessions
      // This would be handled by individual components using useSessionSocket
      flushEventQueue();
    }
  }, [socket, connectionState, flushEventQueue]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected: connectionState === 'connected',
        connectionState,
        reconnect,
        queueEvent,
        flushEventQueue,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
