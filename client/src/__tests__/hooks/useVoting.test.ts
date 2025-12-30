import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRealtimeVotes } from '@/hooks/useRealtimeVotes';
import { useSocket } from '@/context/SocketContext';

// Mock socket context
vi.mock('@/context/SocketContext', () => ({
  useSocket: vi.fn(),
}));

describe('useRealtimeVotes Hook', () => {
  let queryClient: QueryClient;
  let wrapper: ({ children }: { children: React.ReactNode }) => JSX.Element;
  let mockSocket: any;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );

    mockSocket = {
      emit: vi.fn(),
      on: vi.fn(),
      off: vi.fn(),
    };

    vi.mocked(useSocket).mockReturnValue({
      socket: mockSocket,
      isConnected: true,
      connectionState: 'connected',
      reconnect: vi.fn(),
      queueEvent: vi.fn(),
      flushEventQueue: vi.fn(),
    });

    vi.clearAllMocks();
  });

  it('should initialize with empty vote stats', () => {
    const { result } = renderHook(() => useRealtimeVotes('session-1'), { wrapper });

    expect(result.current.voteStats.size).toBe(0);
    expect(result.current.voteUpdates.length).toBe(0);
  });

  it('should cast a vote', () => {
    const { result } = renderHook(() => useRealtimeVotes('session-1'), { wrapper });

    result.current.castVote('element-1', 1);

    expect(mockSocket.emit).toHaveBeenCalledWith('cast_vote', {
      sessionId: 'session-1',
      elementId: 'element-1',
      value: 1,
    });
  });

  it('should handle vote updates', () => {
    const { result } = renderHook(() => useRealtimeVotes('session-1'), { wrapper });

    // Simulate vote update event
    const voteUpdateHandler = vi.mocked(mockSocket.on).mock.calls.find(
      (call) => call[0] === 'vote_update'
    )?.[1];

    if (voteUpdateHandler) {
      voteUpdateHandler({
        sessionId: 'session-1',
        elementId: 'element-1',
        userId: 'user-1',
        value: 1,
        timestamp: new Date().toISOString(),
      });
    }

    expect(result.current.voteUpdates.length).toBeGreaterThan(0);
  });

  it('should not cast vote when not connected', () => {
    vi.mocked(useSocket).mockReturnValue({
      socket: mockSocket,
      isConnected: false,
      connectionState: 'disconnected',
      reconnect: vi.fn(),
      queueEvent: vi.fn(),
      flushEventQueue: vi.fn(),
    });

    const { result } = renderHook(() => useRealtimeVotes('session-1'), { wrapper });

    result.current.castVote('element-1', 1);

    expect(mockSocket.emit).not.toHaveBeenCalled();
  });
});

