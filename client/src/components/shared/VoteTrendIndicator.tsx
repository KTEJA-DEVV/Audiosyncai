import { TrendingUp } from 'lucide-react';
import { cn } from '@/utils/cn';

interface VoteTrendIndicatorProps {
  change: number;
  timeRange?: string;
  className?: string;
}

/**
 * VoteTrendIndicator - Simple trend indicator
 * Calm Tech: Just show counts, "+5 in last minute" style
 */
const VoteTrendIndicator = ({
  change,
  timeRange = 'last minute',
  className,
}: VoteTrendIndicatorProps) => {
  if (change === 0) return null;

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 text-xs',
        change > 0 ? 'text-success' : 'text-text-muted',
        className
      )}
    >
      {change > 0 && <TrendingUp className="w-3 h-3" />}
      <span>
        {change > 0 ? '+' : ''}
        {change} in {timeRange}
      </span>
    </div>
  );
};

export default VoteTrendIndicator;

