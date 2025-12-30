import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

/**
 * CSRF Protection Middleware
 * Generates and validates CSRF tokens for OAuth flows
 */

// Store CSRF tokens in memory (use Redis in production)
const csrfTokens = new Map<string, { token: string; expiresAt: number }>();

// Cleanup expired tokens every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of csrfTokens.entries()) {
    if (value.expiresAt < now) {
      csrfTokens.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Generate CSRF token for OAuth flow
 */
export const generateCSRFToken = (req: Request, res: Response): string => {
  const token = crypto.randomBytes(32).toString('hex');
  const sessionId = req.sessionID || req.ip || 'anonymous';
  
  // Store token with 10 minute expiration
  csrfTokens.set(sessionId, {
    token,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  return token;
};

/**
 * Verify CSRF token
 */
export const verifyCSRFToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Skip CSRF for non-OAuth endpoints or if disabled
  if (process.env.DISABLE_CSRF === 'true') {
    return next();
  }

  const sessionId = req.sessionID || req.ip || 'anonymous';
  const stored = csrfTokens.get(sessionId);
  const providedToken = req.query.state || req.body.state;

  // For OAuth callbacks, verify state parameter
  if (req.path.includes('/callback')) {
    if (!providedToken || !stored || stored.token !== providedToken) {
      res.status(403).json({
        success: false,
        error: { message: 'Invalid CSRF token' },
      });
      return;
    }

    // Remove token after use (one-time use)
    csrfTokens.delete(sessionId);
  }

  next();
};

/**
 * Middleware to add CSRF token to OAuth initiation
 */
export const csrfProtection = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Generate and attach CSRF token for OAuth flows
  if (req.path.match(/\/auth\/(google|github|spotify)$/)) {
    const token = generateCSRFToken(req, res);
    // Pass token via state parameter in OAuth URL
    (req as any).csrfToken = token;
  }

  next();
};

