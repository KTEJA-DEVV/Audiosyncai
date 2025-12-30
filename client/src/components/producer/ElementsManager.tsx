import { useState, useMemo, useCallback, memo } from 'react';
import { Play, Pause, Trash2, MoreVertical } from 'lucide-react';
import { Card, Badge, Button, Dropdown } from '../ui';
import { cn } from '@/utils/cn';
import Waveform from '../audio/Waveform';

interface Element {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'melody' | 'vocals' | 'fx' | 'other';
  audioUrl: string;
  duration: number;
  voteCount: number;
  isActive: boolean;
  waveform?: number[];
}

interface ElementsManagerProps {
  elements: Element[];
  onPlay?: (elementId: string) => void;
  onPause?: () => void;
  onToggleActive?: (elementId: string) => void;
  onDelete?: (elementId: string) => void;
  playingElementId?: string | null;
  className?: string;
}

/**
 * ElementsManager - Manage audio elements
 * Calm Tech: Simple list, minimal decoration
 */
const ElementsManager = ({
  elements,
  onPlay,
  onPause,
  onToggleActive,
  onDelete,
  playingElementId,
  className,
}: ElementsManagerProps) => {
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

  const filteredElements = useMemo(() => {
    return elements.filter((element) => {
      if (filter === 'all') return true;
      return element.type === filter;
    });
  }, [elements, filter]);

  const formatDuration = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const handlePlayPause = useCallback((element: Element) => {
    if (playingElementId === element.id) {
      onPause?.();
    } else {
      onPlay?.(element.id);
    }
  }, [playingElementId, onPause, onPlay]);

  const handleDelete = useCallback((elementId: string) => {
    if (window.confirm('Are you sure you want to delete this element?')) {
      onDelete?.(elementId);
    }
  }, [onDelete]);

  // Group elements by type (memoized)
  const groupedElements = useMemo(() => {
    return filteredElements.reduce<Record<string, Element[]>>(
      (acc, element) => {
        const type = element.type;
        if (!acc[type]) {
          acc[type] = [];
        }
        acc[type].push(element);
        return acc;
      },
      {}
    );
  }, [filteredElements]);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Filter Tabs */}
      <div className="flex gap-6 border-b border-border">
        {(['all', 'drums', 'bass', 'melody', 'vocals', 'fx'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              'relative px-1 pb-3 text-sm font-medium transition-colors duration-200 capitalize',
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

      {/* Elements List */}
      {filteredElements.length === 0 ? (
        <Card padding="md" className="p-8 text-center">
          <p className="text-sm text-text-secondary">No elements found</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {Object.entries(groupedElements).map(([type, typeElements]) => (
            <div key={type} className="space-y-2">
              {filter === 'all' && (
                <h3 className="text-xs text-text-muted uppercase tracking-wide px-1">
                  {typeLabels[type] || type}
                </h3>
              )}
              {typeElements.map((element) => {
                const isPlaying = playingElementId === element.id;
                const menuItems = [
                  {
                    id: 'delete',
                    label: 'Delete',
                    onClick: () => handleDelete(element.id),
                  },
                ];

                return (
                  <Card
                    key={element.id}
                    variant={element.isActive ? 'interactive' : 'default'}
                    padding="md"
                    className={cn(
                      'p-3',
                      element.isActive && 'border-accent'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {/* Left: Play Button + Waveform */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <button
                          onClick={() => handlePlayPause(element)}
                          className={cn(
                            'rounded-full flex-shrink-0 transition-colors',
                            isPlaying
                              ? 'bg-accent text-background w-9 h-9 flex items-center justify-center'
                              : 'bg-transparent text-accent w-9 h-9 flex items-center justify-center hover:bg-surface-elevated'
                          )}
                        >
                          {isPlaying ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <Waveform
                            audioUrl={element.audioUrl}
                            height={32}
                            className="w-full"
                          />
                        </div>
                      </div>

                      {/* Center: Name, Type, Duration */}
                      <div className="flex-1 min-w-0 px-3">
                        <p className="text-sm text-text-primary font-medium truncate">
                          {element.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="default" size="sm">
                            {typeLabels[element.type] || element.type}
                          </Badge>
                          <span className="text-xs font-mono text-text-muted">
                            {formatDuration(element.duration)}
                          </span>
                        </div>
                      </div>

                      {/* Right: Vote Count, Active Toggle, Delete */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-sm text-text-secondary">
                          {element.voteCount} votes
                        </span>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={element.isActive}
                            onChange={() => onToggleActive?.(element.id)}
                            className="w-4 h-4 rounded border-border bg-surface text-accent focus:ring-2 focus:ring-accent focus:ring-offset-0"
                          />
                          <span className="text-xs text-text-secondary">Active</span>
                        </label>
                        <Dropdown
                          trigger={
                            <Button variant="ghost" size="sm" className="p-0 w-8 h-8">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          }
                          items={menuItems}
                          align="right"
                        />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default memo(ElementsManager);

