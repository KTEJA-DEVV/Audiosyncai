import { Play, Pause, MoreVertical } from 'lucide-react';
import { Button, Dropdown } from '../ui';
import { cn } from '@/utils/cn';

interface SessionControlBarProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onSaveSong?: () => void;
  onEndSession?: () => void;
  hasVotes?: boolean;
  className?: string;
}

/**
 * SessionControlBar - Mobile-only control bar
 * Calm Tech: Simple controls, fixed bottom
 */
const SessionControlBar = ({
  isPlaying,
  onPlayPause,
  onSaveSong,
  onEndSession,
  hasVotes,
  className,
}: SessionControlBarProps) => {
  const menuItems = [
    {
      id: 'save',
      label: 'Save Song',
      onClick: () => onSaveSong?.(),
      disabled: !hasVotes,
    },
    {
      id: 'end',
      label: 'End Session',
      onClick: () => onEndSession?.(),
    },
  ];

  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 bg-surface border-t border-border h-16 px-4 z-[1030] md:hidden',
        className
      )}
    >
      <div className="flex items-center justify-between h-full">
        {/* Play/Pause Button */}
        <Button
          variant="primary"
          onClick={onPlayPause}
          className="rounded-full p-0"
          style={{ width: '48px', height: '48px' }}
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6 ml-0.5" />
          )}
        </Button>

        {/* Save Song Button */}
        {hasVotes && (
          <Button variant="ghost" size="sm" onClick={onSaveSong}>
            Save Song
          </Button>
        )}

        {/* More Menu */}
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" className="p-0 w-8 h-8">
              <MoreVertical className="w-5 h-5" />
            </Button>
          }
          items={menuItems}
          align="right"
        />
      </div>
    </div>
  );
};

export default SessionControlBar;

