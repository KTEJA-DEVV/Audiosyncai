import { useState } from 'react';
import { Play, Pause, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { Button, Badge } from '../ui';
import { cn } from '@/utils/cn';
import { motion, AnimatePresence } from 'framer-motion';
import SoundUploader from './SoundUploader';
import Modal from '../ui/Modal';

interface Element {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'melody' | 'vocals' | 'fx' | 'other';
  voteCount: number;
  isActive: boolean;
  isPlaying?: boolean;
}

interface LiveElementsPanelProps {
  elements: Element[];
  playingElementId?: string | null;
  onPlay?: (elementId: string) => void;
  onPause?: () => void;
  onToggleActive?: (elementId: string) => void;
  onUploadComplete?: () => void;
}

/**
 * LiveElementsPanel - Elements list for live session
 * Calm Tech: Simple list, minimal decoration
 */
const LiveElementsPanel = ({
  elements,
  playingElementId,
  onPlay,
  onPause,
  onToggleActive,
  onUploadComplete,
}: LiveElementsPanelProps) => {
  const [collapsedTypes, setCollapsedTypes] = useState<Set<string>>(new Set());
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const typeLabels: Record<string, string> = {
    drums: 'Drums',
    bass: 'Bass',
    melody: 'Melody',
    vocals: 'Vocals',
    fx: 'FX',
    other: 'Other',
  };

  // Group elements by type
  const groupedElements = elements.reduce<Record<string, Element[]>>(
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

  // Get highest vote count per type
  const getHighestVoteCount = (typeElements: Element[]): number => {
    return Math.max(...typeElements.map((e) => e.voteCount), 0);
  };

  const toggleType = (type: string) => {
    setCollapsedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const handlePlayPause = (element: Element) => {
    if (playingElementId === element.id) {
      onPause?.();
    } else {
      onPlay?.(element.id);
    }
  };

  return (
    <div className="h-full flex flex-col bg-surface border-r border-border">
      {/* Panel Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <h2 className="text-sm font-medium text-text-primary">Elements</h2>
      </div>

      {/* Elements List */}
      <div className="flex-1 overflow-y-auto">
        {Object.entries(groupedElements).map(([type, typeElements]) => {
          const isCollapsed = collapsedTypes.has(type);
          const highestVotes = getHighestVoteCount(typeElements);

          return (
            <div key={type} className="border-b border-border last:border-b-0">
              {/* Section Header */}
              <button
                onClick={() => toggleType(type)}
                className="w-full px-4 py-2 flex items-center justify-between hover:bg-surface-elevated transition-colors"
              >
                <span className="text-xs text-text-muted uppercase tracking-wide">
                  {typeLabels[type] || type}
                </span>
                {isCollapsed ? (
                  <ChevronRight className="w-4 h-4 text-text-muted" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-text-muted" />
                )}
              </button>

              {/* Elements */}
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden"
                  >
                    {typeElements.map((element) => {
                      const isPlaying = playingElementId === element.id;
                      const isHighest = element.voteCount === highestVotes && element.voteCount > 0;

                      return (
                        <div
                          key={element.id}
                          className={cn(
                            'px-4 py-3 flex items-center gap-3 hover:bg-surface-elevated transition-colors',
                            element.isActive && 'border-l-2 border-accent bg-accent-muted/10'
                          )}
                        >
                          {/* Play Button */}
                          <button
                            onClick={() => handlePlayPause(element)}
                            className={cn(
                              'flex-shrink-0 transition-colors',
                              isPlaying
                                ? 'text-accent'
                                : 'text-text-muted hover:text-accent'
                            )}
                          >
                            {isPlaying ? (
                              <Pause className="w-4 h-4" />
                            ) : (
                              <Play className="w-4 h-4" />
                            )}
                          </button>

                          {/* Name */}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-text-primary truncate">
                              {element.name}
                            </p>
                          </div>

                          {/* Vote Count */}
                          <Badge
                            variant={isHighest ? 'accent' : 'default'}
                            size="sm"
                            className={cn(
                              'flex-shrink-0',
                              isHighest && 'bg-accent-muted'
                            )}
                          >
                            {element.voteCount}
                          </Badge>

                          {/* Active Indicator */}
                          {element.isActive && (
                            <div className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Quick Upload Button */}
      <div className="p-4 border-t border-border flex-shrink-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsUploadModalOpen(true)}
          className="w-full"
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add
        </Button>
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Element"
        size="md"
      >
        <SoundUploader
          onUploadComplete={() => {
            setIsUploadModalOpen(false);
            onUploadComplete?.();
          }}
        />
      </Modal>
    </div>
  );
};

export default LiveElementsPanel;

