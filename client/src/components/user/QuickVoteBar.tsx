import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '../ui';
import { cn } from '@/utils/cn';

interface QuickVoteBarProps {
  elementId: string;
  elementName: string;
  currentVote?: 'up' | 'down' | null;
  onVote: (elementId: string, vote: 'up' | 'down') => void;
  onClose: () => void;
  className?: string;
}

/**
 * QuickVoteBar - Fixed bottom bar for quick voting
 * Calm Tech: Simple, clear actions
 */
const QuickVoteBar = ({
  elementId,
  elementName,
  currentVote,
  onVote,
  onClose,
  className,
}: QuickVoteBarProps) => {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 bg-surface border-t border-border px-4 py-3 z-[1030]',
        'md:hidden', // Only show on mobile
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary font-medium truncate">
            {elementName}
          </p>
          <p className="text-xs text-text-muted">Swipe or tap to vote</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={currentVote === 'up' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => onVote(elementId, 'up')}
            leftIcon={<ThumbsUp className="w-4 h-4" />}
            className="min-w-[60px]"
          >
            Up
          </Button>
          <Button
            variant={currentVote === 'down' ? 'danger' : 'ghost'}
            size="sm"
            onClick={() => onVote(elementId, 'down')}
            leftIcon={<ThumbsDown className="w-4 h-4" />}
            className="min-w-[60px]"
          >
            Down
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuickVoteBar;

