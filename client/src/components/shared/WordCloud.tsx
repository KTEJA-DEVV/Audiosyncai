import { Badge } from '../ui';
import { cn } from '@/utils/cn';

interface Keyword {
  word: string;
  count: number;
}

interface WordCloudProps {
  keywords: Keyword[];
  variant?: 'tags' | 'list';
  maxKeywords?: number;
  className?: string;
}

/**
 * WordCloud - Simplified keyword display
 * Calm Tech: Simple badges or list, no complex animations
 */
const WordCloud = ({
  keywords,
  variant = 'tag-cloud',
  maxKeywords = 20,
  className,
}: WordCloudProps) => {
  // Sort by frequency and limit
  const sortedKeywords = [...keywords]
    .sort((a, b) => b.count - a.count)
    .slice(0, maxKeywords);

  // Calculate relative sizes for tags variant
  const maxCount = Math.max(...sortedKeywords.map((k) => k.count), 1);
  const minCount = Math.min(...sortedKeywords.map((k) => k.count), 1);
  const sizeRange = maxCount - minCount || 1;

  if (variant === 'list') {
    return (
      <div className={cn('space-y-1', className)}>
        {sortedKeywords.map((keyword, index) => (
          <div
            key={index}
            className="flex items-center justify-between text-sm"
          >
            <span className="text-text-primary">{keyword.word}</span>
            <span className="text-text-muted font-mono">{keyword.count}</span>
          </div>
        ))}
      </div>
    );
  }

  // Tags variant
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {sortedKeywords.map((keyword, index) => {
        // Calculate relative font size (subtle difference)
        const relativeSize = minCount + (keyword.count - minCount) / sizeRange;
        const fontSize = 0.75 + relativeSize * 0.25; // 0.75rem to 1rem range

        return (
          <Badge
            key={index}
            variant="default"
            size="sm"
            className="text-text-primary"
            style={{ fontSize: `${fontSize}rem` }}
          >
            {keyword.word} ({keyword.count})
          </Badge>
        );
      })}
    </div>
  );
};

export default WordCloud;

