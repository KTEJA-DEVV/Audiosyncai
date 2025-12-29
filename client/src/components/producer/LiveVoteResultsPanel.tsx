import { useState } from 'react';
import { Check } from 'lucide-react';
import { Badge } from '../ui';
import { cn } from '@/utils/cn';

interface VoteResult {
  elementId: string;
  elementName: string;
  type: 'drums' | 'bass' | 'melody' | 'vocals' | 'fx' | 'other';
  upvotes: number;
  downvotes: number;
  netScore: number;
}

interface LiveVoteResultsPanelProps {
  voteResults: VoteResult[];
}

/**
 * LiveVoteResultsPanel - Vote results as horizontal bar charts
 * Calm Tech: Simple bars, no complex charts
 */
const LiveVoteResultsPanel = ({ voteResults }: LiveVoteResultsPanelProps) => {
  const [filter, setFilter] = useState<
    'all' | 'drums' | 'bass' | 'melody' | 'vocals' | 'fx'
  >('all');

  const typeLabels: Record<string, string> = {
    drums: 'Drums',
    bass: 'Bass',
    melody: 'Melody',
    vocals: 'Vocals',
    fx: 'FX',
    other: 'Other',
  };

  const filteredResults = voteResults.filter((result) => {
    if (filter === 'all') return true;
    return result.type === filter;
  });

  // Group by type
  const groupedResults = filteredResults.reduce<Record<string, VoteResult[]>>(
    (acc, result) => {
      const type = result.type;
      if (!acc[type]) {
        acc[type] = [];
      }
      acc[type].push(result);
      return acc;
    },
    {}
  );

  // Get max score for scaling
  const maxScore = Math.max(
    ...filteredResults.map((r) => Math.abs(r.netScore)),
    1
  );

  // Get winner (highest net score)
  const winner = filteredResults.reduce<VoteResult | null>((prev, current) => {
    if (!prev) return current;
    return current.netScore > prev.netScore ? current : prev;
  }, null);

  return (
    <div className="h-full flex flex-col bg-surface border-l border-border">
      {/* Panel Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <h2 className="text-sm font-medium text-text-primary">Vote Results</h2>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 pt-4 flex gap-4 border-b border-border flex-shrink-0">
        {(['all', 'drums', 'bass', 'melody', 'vocals', 'fx'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              'relative px-1 pb-3 text-xs font-medium transition-colors duration-200 capitalize',
              filter === tab
                ? 'text-accent'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            {tab}
            {filter === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent" />
            )}
          </button>
        ))}
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {Object.entries(groupedResults).map(([type, typeResults]) => (
          <div key={type} className="space-y-3">
            {filter === 'all' && (
              <h3 className="text-xs text-text-muted uppercase tracking-wide">
                {typeLabels[type] || type}
              </h3>
            )}
            {typeResults.map((result) => {
              const isWinner = winner?.elementId === result.elementId && result.netScore > 0;
              const barWidth = (Math.abs(result.netScore) / maxScore) * 100;

              return (
                <div key={result.elementId} className="space-y-1">
                  {/* Label + Score */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-sm text-text-primary truncate">
                        {result.elementName}
                      </span>
                      {isWinner && (
                        <Check className="w-3 h-3 text-accent flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-sm text-text-secondary flex-shrink-0">
                      +{result.upvotes} / -{result.downvotes}
                    </span>
                  </div>

                  {/* Bar Chart */}
                  <div className="relative h-2 bg-border rounded-full overflow-hidden">
                    {result.netScore > 0 ? (
                      <div
                        className="h-full bg-accent transition-all duration-200"
                        style={{ width: `${barWidth}%` }}
                      />
                    ) : result.netScore < 0 ? (
                      <div
                        className="h-full bg-text-muted transition-all duration-200"
                        style={{ width: `${barWidth}%` }}
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {filteredResults.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-text-secondary">No votes yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveVoteResultsPanel;

