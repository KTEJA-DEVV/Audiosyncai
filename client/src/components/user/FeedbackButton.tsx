import { MessageCircle } from 'lucide-react';
import { Button } from '../ui';
import { cn } from '@/utils/cn';

interface FeedbackButtonProps {
  onClick: () => void;
  feedbackCount?: number;
  className?: string;
}

/**
 * FeedbackButton - Button to open feedback panel
 * Calm Tech: Simple button, minimal decoration
 */
const FeedbackButton = ({
  onClick,
  feedbackCount,
  className,
}: FeedbackButtonProps) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      leftIcon={<MessageCircle className="w-4 h-4" />}
      className={cn(className)}
    >
      Feedback
      {feedbackCount !== undefined && feedbackCount > 0 && (
        <span className="ml-1.5 text-xs bg-accent-muted text-accent px-1.5 py-0.5 rounded-full">
          {feedbackCount}
        </span>
      )}
    </Button>
  );
};

export default FeedbackButton;

