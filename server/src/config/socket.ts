import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { DefaultEventsMap } from 'socket.io/dist/typed-events';
import { socketAuth, AuthenticatedSocket } from '../middleware/socketAuth';
import { SocketService } from '../services/socketService';

export let io: SocketIOServer<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>;
let socketService: SocketService;

export const initializeSocket = (httpServer: HTTPServer): void => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.SOCKET_CORS_ORIGIN || process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
    // Enable message compression
    perMessageDeflate: {
      threshold: 1024, // Only compress messages larger than 1KB
      zlibDeflateOptions: {
        chunkSize: 16384, // 16KB chunks
      },
    },
  });

  // Apply authentication middleware
  io.use(socketAuth);

  // Initialize socket service
  socketService = new SocketService(io);

  // Handle connections
  io.on('connection', (socket: Socket) => {
    socketService.handleConnection(socket as AuthenticatedSocket);
  });

  console.log('✅ Socket.IO initialized');
};

export const getSocketService = (): SocketService => {
  if (!socketService) {
    throw new Error('Socket service not initialized');
  }
  return socketService;
};
