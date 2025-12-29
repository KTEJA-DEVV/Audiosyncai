import WordCloud from '../shared/WordCloud';

interface Keyword {
  word: string;
  count: number;
}

interface FeedbackMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: string;
  isVoice?: boolean;
  transcription?: string;
}

interface LiveFeedbackPanelProps {
  keywords?: Keyword[];
  messages?: FeedbackMessage[];
  sentiment?: {
    positive: number;
    negative: number;
  };
}

/**
 * LiveFeedbackPanel - Feedback display
 * Calm Tech: Simple keyword badges, message list
 */
const LiveFeedbackPanel = ({
  keywords = [],
  messages = [],
  sentiment,
}: LiveFeedbackPanelProps) => {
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

  return (
    <div className="h-full flex flex-col bg-surface">
      {/* Keywords Section */}
      {keywords.length > 0 && (
        <div className="p-4 border-b border-border">
          <h3 className="text-xs text-text-muted uppercase tracking-wide mb-3">
            Keywords
          </h3>
          <WordCloud keywords={keywords} variant="tag-cloud" />
        </div>
      )}

      {/* Sentiment Section */}
      {sentiment && (
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-muted">Sentiment</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-success">+{sentiment.positive}</span>
              <span className="text-xs text-text-muted">/</span>
              <span className="text-xs text-error">-{sentiment.negative}</span>
            </div>
          </div>
        </div>
      )}

      {/* Messages Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 border-b border-border flex-shrink-0">
          <h3 className="text-xs text-text-muted uppercase tracking-wide">
            Recent Messages
          </h3>
        </div>
        <div className="divide-y divide-border">
          {messages.length === 0 ? (
            <div className="p-4 text-center">
              <p className="text-sm text-text-secondary">No messages yet</p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-xs font-medium text-text-primary">
                    {message.username}
                  </span>
                  <span className="text-xs text-text-muted flex-shrink-0">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
                {message.isVoice ? (
                  <div className="space-y-1">
                    <span className="text-xs text-text-muted italic">
                      Voice message
                    </span>
                    {message.transcription && (
                      <p className="text-sm text-text-secondary">
                        {message.transcription}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-text-secondary">{message.message}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveFeedbackPanel;

