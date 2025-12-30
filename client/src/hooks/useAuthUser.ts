/**
 * useAuthUser - Hook to get current user without circular dependency
 * This hook is used by SocketContext to avoid circular dependency with AuthContext
 */

import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';

/**
 * Get current user from AuthContext
 * This is a separate hook to break circular dependency
 * Note: AuthContext must export the context object, not just the provider
 */
export const useAuthUser = () => {
  const context = useContext(AuthContext);
  if (!context) {
    return null;
  }
  return context.user;
};

