import { useMemo } from 'react';
import { Card } from '../ui';
import { cn } from '@/utils/cn';

interface Keyword {
  word: string;
  frequency: number;
  relevance: number;
}

interface WordCloudDisplayProps {
  keywords: Keyword[];
  maxWords?: number;
  className?: string;
}

/**
 * WordCloudDisplay - Display keywords as a word cloud
 * Calm Tech: Simple text-based visualization
 */
const WordCloudDisplay = ({
  keywords,
  maxWords = 20,
  className,
}: WordCloudDisplayProps) => {
  const sortedKeywords = useMemo(() => {
    return keywords
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, maxWords);
  }, [keywords, maxWords]);

  const maxFrequency = useMemo(() => {
    return sortedKeywords.length > 0 ? sortedKeywords[0].frequency : 1;
  }, [sortedKeywords]);

  const getFontSize = (frequency: number): string => {
    const ratio = frequency / maxFrequency;
    if (ratio > 0.8) return 'text-lg';
    if (ratio > 0.6) return 'text-base';
    if (ratio > 0.4) return 'text-sm';
    return 'text-xs';
  };

  const getOpacity = (relevance: number): string => {
    if (relevance > 0.8) return 'opacity-100';
    if (relevance > 0.6) return 'opacity-90';
    if (relevance > 0.4) return 'opacity-75';
    return 'opacity-60';
  };

  if (sortedKeywords.length === 0) {
    return (
      <Card padding="md" className={cn(className)}>
        <p className="text-sm text-text-muted text-center py-4">
          No keywords available
        </p>
      </Card>
    );
  }

  return (
    <Card padding="md" className={cn(className)}>
      <h3 className="text-sm text-text-muted uppercase tracking-wide mb-4">
        Top Keywords
      </h3>
      <div className="flex flex-wrap gap-2">
        {sortedKeywords.map((keyword, index) => (
          <span
            key={`${keyword.word}-${index}`}
            className={cn(
              'inline-block px-2 py-1 rounded-md',
              'bg-surface-elevated border border-border',
              'text-text-secondary',
              getFontSize(keyword.frequency),
              getOpacity(keyword.relevance),
              'transition-all duration-200',
              'hover:border-accent hover:text-accent'
            )}
            title={`Frequency: ${keyword.frequency}, Relevance: ${(keyword.relevance * 100).toFixed(0)}%`}
          >
            {keyword.word}
          </span>
        ))}
      </div>
    </Card>
  );
};

export default WordCloudDisplay;

