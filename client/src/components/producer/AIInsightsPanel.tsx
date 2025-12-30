import { useState } from 'react';
import { Card, Button, Badge, Spinner } from '../ui';
import { useAIInsights } from '@/hooks/useAIInsights';
import WordCloudDisplay from './WordCloudDisplay';
import { RefreshCw, TrendingUp, AlertCircle, Lightbulb, BarChart3 } from 'lucide-react';
import { cn } from '@/utils/cn';
import LoadingState from '../shared/LoadingState';
import ErrorMessage from '../shared/ErrorMessage';

interface AIInsightsPanelProps {
  sessionId: string;
  className?: string;
}

/**
 * AIInsightsPanel - Display AI-generated insights for a session
 * Calm Tech: Clean, organized insights display
 */
const AIInsightsPanel = ({ sessionId, className }: AIInsightsPanelProps) => {
  const { insights, votingPatterns, isLoading, error, lastUpdated, refresh } = useAIInsights(
    sessionId,
    true // Auto-refresh
  );
  const [activeTab, setActiveTab] = useState<'insights' | 'patterns' | 'feedback'>('insights');

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend':
        return <TrendingUp className="w-4 h-4" />;
      case 'alert':
        return <AlertCircle className="w-4 h-4" />;
      case 'recommendation':
        return <Lightbulb className="w-4 h-4" />;
      default:
        return <BarChart3 className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (isLoading && !insights) {
    return (
      <Card padding="lg" className={cn(className)}>
        <LoadingState variant="spinner" message="Loading insights..." />
      </Card>
    );
  }

  if (error && !insights) {
    return (
      <Card padding="lg" className={cn(className)}>
        <ErrorMessage message={error} onRetry={refresh} />
      </Card>
    );
  }

  if (!insights) {
    return (
      <Card padding="lg" className={cn(className)}>
        <p className="text-sm text-text-muted text-center py-4">
          No insights available yet
        </p>
      </Card>
    );
  }

  return (
    <Card padding="lg" className={cn(className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg text-text-primary font-display">AI Insights</h2>
        <div className="flex items-center gap-2">
          {lastUpdated && (
            <span className="text-xs text-text-muted">
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={refresh}
            isLoading={isLoading}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 border-b border-border">
        <button
          onClick={() => setActiveTab('insights')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'insights'
              ? 'border-accent text-accent'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          )}
        >
          Insights
        </button>
        <button
          onClick={() => setActiveTab('patterns')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'patterns'
              ? 'border-accent text-accent'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          )}
        >
          Patterns
        </button>
        <button
          onClick={() => setActiveTab('feedback')}
          className={cn(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === 'feedback'
              ? 'border-accent text-accent'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          )}
        >
          Feedback
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-3">
            {insights.voting.length === 0 ? (
              <p className="text-sm text-text-muted text-center py-4">
                No insights available yet
              </p>
            ) : (
              insights.voting.map((insight, index) => (
                <div
                  key={index}
                  className="p-3 bg-surface-elevated rounded-md border border-border"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {getInsightIcon(insight.type)}
                      <h3 className="text-sm font-medium text-text-primary">
                        {insight.title}
                      </h3>
                    </div>
                    <Badge variant={getPriorityColor(insight.priority)}>
                      {insight.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-text-secondary">{insight.description}</p>
                  {insight.confidence && (
                    <div className="mt-2 text-xs text-text-muted">
                      Confidence: {(insight.confidence * 100).toFixed(0)}%
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Patterns Tab */}
        {activeTab === 'patterns' && (
          <div className="space-y-3">
            {votingPatterns.length === 0 ? (
              <p className="text-sm text-text-muted text-center py-4">
                No voting patterns detected yet
              </p>
            ) : (
              votingPatterns.map((pattern, index) => (
                <div
                  key={index}
                  className="p-3 bg-surface-elevated rounded-md border border-border"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {getInsightIcon(pattern.type)}
                      <h3 className="text-sm font-medium text-text-primary">
                        {pattern.title}
                      </h3>
                    </div>
                    <Badge variant={getPriorityColor(pattern.priority)}>
                      {pattern.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-text-secondary">{pattern.description}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Feedback Tab */}
        {activeTab === 'feedback' && (
          <div className="space-y-4">
            {/* Sentiment */}
            <div>
              <h3 className="text-sm text-text-muted uppercase tracking-wide mb-2">
                Sentiment
              </h3>
              <div className="p-3 bg-surface-elevated rounded-md border border-border">
                <p className="text-sm text-text-secondary mb-2">{insights.feedback.summary}</p>
                <Badge
                  variant={
                    insights.feedback.sentiment === 'positive'
                      ? 'success'
                      : insights.feedback.sentiment === 'negative'
                      ? 'error'
                      : 'default'
                  }
                >
                  {insights.feedback.sentiment}
                </Badge>
              </div>
            </div>

            {/* Keywords */}
            {insights.feedback.topKeywords.length > 0 && (
              <WordCloudDisplay
                keywords={insights.feedback.topKeywords.map((word) => ({
                  word,
                  frequency: 1,
                  relevance: 0.5,
                }))}
              />
            )}
          </div>
        )}

        {/* Recommendations */}
        {insights.recommendations.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <h3 className="text-sm text-text-muted uppercase tracking-wide mb-3">
              Recommendations
            </h3>
            <div className="space-y-2">
              {insights.recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="p-2 bg-surface-elevated rounded-md border border-border"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-text-muted">
                      Element {rec.elementId.slice(-6)}
                    </span>
                    <Badge variant={getPriorityColor(rec.priority)}>
                      {rec.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-text-secondary">{rec.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default AIInsightsPanel;
