import { useSocket as useSocketContext } from '@/context/SocketContext';

/**
 * Hook to access socket instance and connection state
 */
export const useSocket = () => {
  return useSocketContext();
};

export default useSocket;

