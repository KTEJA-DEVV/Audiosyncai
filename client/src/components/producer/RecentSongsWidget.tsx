import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import { Button, Card } from '../ui';
import { cn } from '@/utils/cn';

interface Song {
  id: string;
  name: string;
  tag: string;
  createdAt: string;
}

interface RecentSongsWidgetProps {
  songs: Song[];
}

/**
 * RecentSongsWidget - Recent songs list
 * Calm Tech: Simple rows, minimal decoration
 */
const RecentSongsWidget = ({ songs }: RecentSongsWidgetProps) => {
  const navigate = useNavigate();

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg text-text-primary">Recent Songs</h2>
        <button
          onClick={() => navigate('/history')}
          className="text-sm text-accent hover:underline"
        >
          View all
        </button>
      </div>

      {/* Songs List */}
      {songs.length === 0 ? (
        <Card padding="md" className="p-4">
          <p className="text-sm text-text-secondary text-center">No songs yet</p>
        </Card>
      ) : (
        <Card padding="md" className="p-0">
          <div className="divide-y divide-border">
            {songs.map((song) => (
              <button
                key={song.id}
                onClick={() => navigate(`/songs/${song.id}`)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-elevated transition-colors text-left'
                )}
              >
                {/* Mini Play Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-0 w-6 h-6 flex-shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    // TODO: Play song
                  }}
                >
                  <Play className="w-3 h-3 text-accent" />
                </Button>

                {/* Song Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary font-medium truncate">
                    {song.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-mono text-text-muted">{song.tag}</span>
                    <span className="text-xs text-text-muted">·</span>
                    <span className="text-xs text-text-muted">{formatDate(song.createdAt)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default RecentSongsWidget;

