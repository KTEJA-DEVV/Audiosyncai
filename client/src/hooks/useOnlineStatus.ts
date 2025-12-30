import { useState, useEffect } from 'react';

/**
 * Hook for online/offline status
 * Returns true if online, false if offline
 */
export const useOnlineStatus = (): boolean => {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    // Check if navigator is available (SSR safety)
    if (typeof navigator === 'undefined') return true;
    return navigator.onLine;
  });

  useEffect(() => {
    // Check if window is available (SSR safety)
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
};

/**
 * Hook that returns both online status and connection type (if available)
 */
export const useConnectionStatus = (): {
  isOnline: boolean;
  connectionType: string | null;
  effectiveType: string | null;
} => {
  const isOnline = useOnlineStatus();
  const [connectionType, setConnectionType] = useState<string | null>(null);
  const [effectiveType, setEffectiveType] = useState<string | null>(null);

  useEffect(() => {
    // Check if navigator.connection is available
    if (typeof navigator !== 'undefined' && 'connection' in navigator) {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;

      if (connection) {
        const updateConnection = () => {
          setConnectionType(connection.type || null);
          setEffectiveType(connection.effectiveType || null);
        };

        updateConnection();
        connection.addEventListener('change', updateConnection);

        return () => {
          connection.removeEventListener('change', updateConnection);
        };
      }
    }
  }, []);

  return {
    isOnline,
    connectionType,
    effectiveType,
  };
};

export default useOnlineStatus;

