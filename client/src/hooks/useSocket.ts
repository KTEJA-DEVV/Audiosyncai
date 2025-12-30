import { useSocket as useSocketContext } from '@/context/SocketContext';

/**
 * Hook to access socket connection
 * Re-exports useSocket from SocketContext for convenience
 */
export const useSocket = useSocketContext;

export default useSocket;
