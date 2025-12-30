import { Socket } from 'socket.io';
import { ExtendedError } from 'socket.io/dist/namespace';
import { verifyAccessToken } from '../utils/jwt';
import User from '../models/User.model';

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  user?: any; // Full user document
}

export const socketAuth = async (
  socket: AuthenticatedSocket,
  next: (err?: ExtendedError) => void
): Promise<void> => {
  try {
    // Extract token from handshake auth or query
    const token = socket.handshake.auth?.token 
      || socket.handshake.query?.token as string
      || socket.handshake.headers.authorization?.split(' ')[1];

    if (!token) {
      return next(new Error('Authentication token required'));
    }

    // Verify token
    const decoded = verifyAccessToken(token);
    
    // Look up user in database
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new Error('User not found'));
    }

    // Check if user is active
    if (!user.isActive) {
      return next(new Error('User account is inactive'));
    }

    // Attach user info to socket
    socket.userId = decoded.id;
    socket.userEmail = decoded.email;
    socket.userRole = decoded.role;
    socket.user = user;

    // Update user online status
    user.lastLoginAt = new Date();
    await user.save();

    next();
  } catch (error: any) {
    console.error('Socket authentication error:', error);
    next(new Error('Invalid or expired token'));
  }
};

