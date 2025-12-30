import { useState, useMemo, useCallback, memo } from 'react';
import { Card } from '../ui';
import ElementVoteCard from './ElementVoteCard';
import { cn } from '@/utils/cn';

interface Element {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'melody' | 'vocals' | 'fx' | 'other';
  audioUrl: string;
  duration?: number;
  waveform?: number[];
}

interface VoteStats {
  elementId: string;
  upvotes: number;
  downvotes: number;
}

interface VotingPanelProps {
  elements: Element[];
  voteStats: Map<string, VoteStats>;
  currentVotes: Map<string, number>;
  onVote: (elementId: string, vote: 'up' | 'down') => void;
  filter?: 'all' | 'drums' | 'bass' | 'melody' | 'vocals' | 'fx';
  className?: string;
}

/**
 * VotingPanel - Main voting interface
 * Calm Tech: Simple list, grouped by type
 */
const VotingPanel = ({
  elements,
  voteStats,
  currentVotes,
  onVote,
  filter = 'all',
  className,
}: VotingPanelProps) => {
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set(['drums', 'bass', 'melody']));

  // Group elements by type (memoized)
  const groupedElements = useMemo(() => {
    return elements.reduce((acc, element) => {
      if (!acc[element.type]) {
        acc[element.type] = [];
      }
      acc[element.type].push(element);
      return acc;
    }, {} as Record<string, Element[]>);
  }, [elements]);

  // Filter elements (memoized)
  const filteredGroups = useMemo(() => {
    return filter === 'all' 
      ? groupedElements 
      : { [filter]: groupedElements[filter] || [] };
  }, [filter, groupedElements]);

  const typeLabels: Record<string, string> = {
    drums: 'Drums',
    bass: 'Bass',
    melody: 'Melody',
    vocals: 'Vocals',
    fx: 'FX',
    other: 'Other',
  };

  const toggleType = useCallback((type: string) => {
    setExpandedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  }, []);

  const handleVote = useCallback((elementId: string, vote: 'up' | 'down') => {
    onVote(elementId, vote);
  }, [onVote]);

  return (
    <div className={cn('space-y-6', className)}>
      {Object.entries(filteredGroups).map(([type, typeElements]) => {
        const isExpanded = expandedTypes.has(type);

        return (
          <div key={type}>
            {/* Type Header */}
            <div
              className="flex items-center justify-between mb-3 cursor-pointer"
              onClick={() => toggleType(type)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleType(type);
                }
              }}
            >
              <h2 className="text-sm text-text-muted uppercase tracking-wide">
                {typeLabels[type] || type} ({typeElements.length})
              </h2>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <span>+{stats.totalUpvotes}</span>
                <span>/</span>
                <span>-{stats.totalDownvotes}</span>
              </div>
            </div>

            {/* Elements List */}
            {isExpanded && (
              <div className="space-y-3">
                {typeElements.map((element) => {
                  const stat = voteStats.get(element.id);
                  const currentVoteValue = currentVotes.get(element.id);
                  const currentVote: 'up' | 'down' | null =
                    currentVoteValue === 1 ? 'up' : currentVoteValue === -1 ? 'down' : null;

                  return (
                    <ElementVoteCard
                      key={element.id}
                      element={element}
                      upvotes={stat?.upvotes || 0}
                      downvotes={stat?.downvotes || 0}
                      currentVote={currentVote}
                      onVote={handleVote}
                      isActive={true}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default memo(VotingPanel);

