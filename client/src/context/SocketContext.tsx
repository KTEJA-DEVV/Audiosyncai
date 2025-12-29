import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connectionState: ConnectionState;
  reconnect: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const { user } = useAuth();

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

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const token = localStorage.getItem('auth_token');

    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
      auth: {
        token,
      },
    });

    newSocket.on('connect', () => {
      setConnectionState('connected');
    });

    newSocket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') {
        // Server disconnected, don't reconnect automatically
        setConnectionState('disconnected');
      } else {
        // Client disconnected, will reconnect
        setConnectionState('connecting');
      }
    });

    newSocket.on('connect_error', () => {
      setConnectionState('error');
    });

    newSocket.on('reconnect', () => {
      setConnectionState('connected');
    });

    newSocket.on('reconnect_attempt', () => {
      setConnectionState('connecting');
    });

    newSocket.on('reconnect_failed', () => {
      setConnectionState('error');
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [user]);

  useEffect(() => {
    const cleanup = initializeSocket();
    return cleanup;
  }, [initializeSocket]);

  const reconnect = useCallback(() => {
    if (socket) {
      socket.connect();
    } else {
      initializeSocket();
    }
  }, [socket, initializeSocket]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected: connectionState === 'connected',
        connectionState,
        reconnect,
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
