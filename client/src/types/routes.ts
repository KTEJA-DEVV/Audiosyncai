/**
 * Route parameter types for type-safe routing
 */

export interface SessionRouteParams {
  sessionId: string;
}

export interface VoteRouteParams {
  sessionId: string;
}

/**
 * Validate MongoDB ObjectId format
 */
export const isValidObjectId = (id: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * Validate session ID format
 */
export const validateSessionId = (sessionId: string | undefined): boolean => {
  if (!sessionId) return false;
  return isValidObjectId(sessionId);
};

