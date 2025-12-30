import { useState, memo, useCallback } from 'react';
import { Card, Button } from '../ui';
import { Play, Pause } from 'lucide-react';
import { cn } from '@/utils/cn';
import VoteButton from './VoteButton';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { useSwipeVote } from '@/hooks/useSwipeVote';
import Waveform from '../audio/Waveform';

interface Element {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'melody' | 'vocals' | 'fx' | 'other';
  audioUrl: string;
  duration?: number;
  waveform?: number[];
}

interface ElementVoteCardProps {
  element: Element;
  upvotes: number;
  downvotes: number;
  currentVote?: 'up' | 'down' | null;
  onVote: (elementId: string, vote: 'up' | 'down') => void;
  isActive?: boolean;
  className?: string;
}

/**
 * ElementVoteCard - Card for voting on an element
 * Calm Tech: Simple card, clear voting interface, swipe support
 */
const ElementVoteCard = ({
  element,
  upvotes,
  downvotes,
  currentVote,
  onVote,
  isActive = true,
  className,
}: ElementVoteCardProps) => {
  const [showPreview, setShowPreview] = useState(false);
  const { isPlaying, toggle, formatTime, currentTime, duration } = useAudioPlayer(
    showPreview ? element.audioUrl : undefined
  );

  const handleVote = useCallback((vote: 'up' | 'down') => {
    onVote(element.id, vote);
  }, [element.id, onVote]);

  const swipeVote = useSwipeVote(handleVote, 50);

  const handleTogglePreview = useCallback(() => {
    setShowPreview(prev => !prev);
  }, []);

  return (
    <Card
      variant="interactive"
      padding="md"
      className={cn(
        'transition-all duration-200',
        !isActive && 'opacity-50',
        swipeVote.isSwiping && swipeVote.swipeDirection === 'right' && 'translate-x-2 border-accent',
        swipeVote.isSwiping && swipeVote.swipeDirection === 'left' && '-translate-x-2 border-error',
        className
      )}
      {...swipeVote.handlers}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base text-text-primary font-medium mb-1 truncate">
              {element.name}
            </h3>
            <p className="text-xs text-text-muted uppercase tracking-wide">
              {element.type}
            </p>
          </div>

          {/* Vote Button */}
          <div className="flex-shrink-0">
            <VoteButton
              elementId={element.id}
              currentVote={currentVote}
              upvotes={upvotes}
              downvotes={downvotes}
              onVote={onVote}
              disabled={!isActive}
            />
          </div>
        </div>

        {/* Waveform Preview */}
        {element.waveform && element.waveform.length > 0 && (
          <div className="h-12">
            <Waveform
              audioUrl={element.audioUrl}
              height={48}
              onSeek={(time) => {
                // TODO: Implement seek
              }}
            />
          </div>
        )}

        {/* Preview Controls */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleTogglePreview}
            leftIcon={showPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          >
            {showPreview ? 'Hide' : 'Preview'}
          </Button>

          {showPreview && duration > 0 && (
            <span className="text-xs text-text-muted font-mono">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          )}
        </div>

        {/* Swipe Hint (mobile only) */}
        <div className="md:hidden text-xs text-text-muted text-center pt-2 border-t border-border">
          Swipe right to upvote, left to downvote
        </div>
      </div>
    </Card>
  );
};

export default memo(ElementVoteCard);

