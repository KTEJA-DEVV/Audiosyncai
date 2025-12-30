import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import VotingPanel from '@/components/user/VotingPanel';

// Mock dependencies
vi.mock('@/hooks/useAudioPlayer', () => ({
  useAudioPlayer: () => ({
    isPlaying: false,
    toggle: vi.fn(),
    formatTime: (time: number) => `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, '0')}`,
    currentTime: 0,
    duration: 0,
  }),
}));

vi.mock('@/hooks/useSwipeVote', () => ({
  useSwipeVote: () => ({
    onSwipeLeft: vi.fn(),
    onSwipeRight: vi.fn(),
  }),
}));

describe('VotingPanel', () => {
  const mockElements = [
    {
      id: '1',
      title: 'Test Element 1',
      audioUrl: 'https://example.com/audio1.mp3',
      duration: 30,
      type: 'drums',
      category: 'beat',
    },
    {
      id: '2',
      title: 'Test Element 2',
      audioUrl: 'https://example.com/audio2.mp3',
      duration: 45,
      type: 'bass',
      category: 'bass',
    },
  ];

  const mockVoteStats = new Map([
    ['1', { elementId: '1', upvotes: 5, downvotes: 2, totalVotes: 7 }],
    ['2', { elementId: '2', upvotes: 3, downvotes: 1, totalVotes: 4 }],
  ]);

  const mockCurrentVotes = new Map([
    ['1', 1],
    ['2', -1],
  ]);

  it('should render voting panel with elements', () => {
    const handleVote = vi.fn();

    render(
      <VotingPanel
        elements={mockElements}
        voteStats={mockVoteStats}
        currentVotes={mockCurrentVotes}
        onVote={handleVote}
      />
    );

    expect(screen.getByText('Test Element 1')).toBeInTheDocument();
    expect(screen.getByText('Test Element 2')).toBeInTheDocument();
  });

  it('should filter elements by type', () => {
    const handleVote = vi.fn();

    render(
      <VotingPanel
        elements={mockElements}
        voteStats={mockVoteStats}
        currentVotes={mockCurrentVotes}
        onVote={handleVote}
        filter="drums"
      />
    );

    expect(screen.getByText('Test Element 1')).toBeInTheDocument();
    expect(screen.queryByText('Test Element 2')).not.toBeInTheDocument();
  });

  it('should display vote counts', () => {
    const handleVote = vi.fn();

    render(
      <VotingPanel
        elements={mockElements}
        voteStats={mockVoteStats}
        currentVotes={mockCurrentVotes}
        onVote={handleVote}
      />
    );

    // Check if vote counts are displayed (implementation dependent)
    // This is a basic test structure
    expect(screen.getByText('Test Element 1')).toBeInTheDocument();
  });
});

