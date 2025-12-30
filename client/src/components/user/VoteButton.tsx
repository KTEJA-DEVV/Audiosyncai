import { useState, memo, useCallback } from 'react';
import { Button } from '../ui';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

interface VoteButtonProps {
  elementId: string;
  currentVote?: 'up' | 'down' | null;
  upvotes: number;
  downvotes: number;
  onVote: (elementId: string, vote: 'up' | 'down') => void;
  disabled?: boolean;
}

/**
 * VoteButton - User voting component
 * Calm Tech: Simple, clear voting interface
 */
const VoteButton = ({
  elementId,
  currentVote,
  upvotes,
  downvotes,
  onVote,
  disabled = false,
}: VoteButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleVote = useCallback(async (vote: 'up' | 'down') => {
    if (disabled || isLoading) return;
    
    setIsLoading(true);
    try {
      await onVote(elementId, vote);
    } finally {
      setIsLoading(false);
    }
  }, [disabled, isLoading, onVote, elementId]);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={currentVote === 'up' ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => handleVote('up')}
        disabled={disabled || isLoading}
        leftIcon={<ThumbsUp className="w-4 h-4" />}
        className="min-w-[80px]"
      >
        {upvotes}
      </Button>
      <Button
        variant={currentVote === 'down' ? 'danger' : 'ghost'}
        size="sm"
        onClick={() => handleVote('down')}
        disabled={disabled || isLoading}
        leftIcon={<ThumbsDown className="w-4 h-4" />}
        className="min-w-[80px]"
      >
        {downvotes}
      </Button>
    </div>
  );
};

export default memo(VoteButton);

