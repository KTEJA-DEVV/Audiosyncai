import { useState } from 'react';
import { Send, X } from 'lucide-react';
import { Card, Button, Input } from '../ui';
import { cn } from '@/utils/cn';

interface FeedbackMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  timestamp: string;
}

interface FeedbackPanelProps {
  messages: FeedbackMessage[];
  onSubmit: (content: string) => void;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

/**
 * FeedbackPanel - Panel for submitting and viewing feedback
 * Calm Tech: Simple list, minimal decoration
 */
const FeedbackPanel = ({
  messages,
  onSubmit,
  isOpen,
  onClose,
  className,
}: FeedbackPanelProps) => {
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(feedbackText.trim());
      setFeedbackText('');
    } catch (error) {
      // Error handled by parent
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[1050] bg-background/80 backdrop-blur-sm',
        'md:relative md:inset-auto md:z-auto md:bg-transparent md:backdrop-blur-none',
        className
      )}
      onClick={onClose}
    >
      <Card
        variant="elevated"
        padding="md"
        className={cn(
          'h-full md:h-auto md:max-h-[600px] flex flex-col',
          'fixed right-0 top-0 bottom-0 w-full md:w-[400px] md:relative',
          'md:border-l md:border-border'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <h2 className="text-md text-text-primary font-medium">Feedback</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="md:hidden"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto space-y-3 mb-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-text-secondary">No feedback yet</p>
              <p className="text-xs text-text-muted mt-1">
                Be the first to share your thoughts
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-text-primary">
                    {message.username}
                  </span>
                  <span className="text-xs text-text-muted">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-text-secondary">{message.content}</p>
              </div>
            ))
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex-shrink-0">
          <div className="flex gap-2">
            <Input
              placeholder="Share your thoughts..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className="flex-1"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              disabled={!feedbackText.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default FeedbackPanel;

