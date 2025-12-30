import { Request, Response, NextFunction } from 'express';

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  max: number; // Maximum number of requests
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

// In-memory store (use Redis in production)
const store: RateLimitStore = {};

/**
 * Rate limiting middleware
 * Simple in-memory implementation (use Redis for production)
 */
export const rateLimit = (options: RateLimitOptions) => {
  const {
    windowMs,
    max,
    message = 'Too many requests, please try again later',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  // Cleanup old entries periodically
  setInterval(() => {
    const now = Date.now();
    Object.keys(store).forEach((key) => {
      if (store[key].resetTime < now) {
        delete store[key];
      }
    });
  }, windowMs);

  return (req: Request, res: Response, next: NextFunction): void => {
    // Get client identifier (user ID for refresh token, IP for others)
    let identifier: string;
    if (req.path.includes('/refresh') && (req as any).refreshToken?.userId) {
      identifier = (req as any).refreshToken.userId.toString();
    } else {
      identifier = (req as any).user?.id || req.ip || req.socket.remoteAddress || 'unknown';
    }
    const key = `${req.path}:${identifier}`;
    const now = Date.now();

    // Initialize or get existing entry
    if (!store[key] || store[key].resetTime < now) {
      store[key] = {
        count: 0,
        resetTime: now + windowMs,
      };
    }

    // Increment count
    store[key].count += 1;

    // Check if limit exceeded
    if (store[key].count > max) {
      const resetTime = store[key].resetTime;
      const retryAfter = Math.ceil((resetTime - now) / 1000);

      res.status(429).json({
        success: false,
        error: {
          message,
          retryAfter,
        },
      });
      return;
    }

    // Add rate limit headers
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - store[key].count));
    res.setHeader('X-RateLimit-Reset', new Date(store[key].resetTime).toISOString());

    // Track response for skip options
    const originalSend = res.send;
    res.send = function (body: any) {
      const statusCode = res.statusCode;
      const isSuccess = statusCode >= 200 && statusCode < 300;
      const isFailure = statusCode >= 400;

      if (skipSuccessfulRequests && isSuccess) {
        store[key].count = Math.max(0, store[key].count - 1);
      }
      if (skipFailedRequests && isFailure) {
        store[key].count = Math.max(0, store[key].count - 1);
      }

      return originalSend.call(this, body);
    };

    next();
  };
};

/**
 * Pre-configured rate limiters
 */
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, please try again later',
  skipSuccessfulRequests: true,
});

export const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour
  message: 'Too many registration attempts, please try again later',
  skipSuccessfulRequests: true,
});

export const refreshTokenRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 refresh attempts per minute per user
  message: 'Too many token refresh attempts, please try again later',
});

export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later',
});

