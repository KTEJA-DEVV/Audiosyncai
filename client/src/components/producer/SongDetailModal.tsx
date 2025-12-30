import { useState } from 'react';
import { Share2, Download, Trash2, Play, Pause } from 'lucide-react';
import { Modal, Input, Button, Badge, Dropdown } from '../ui';
import Tabs from '../ui/Tabs';
import { cn } from '@/utils/cn';
import AudioPlayer from '../audio/AudioPlayer';
import { toast } from 'react-hot-toast';

interface Element {
  id: string;
  name: string;
  type: string;
  voteCount: number;
  audioUrl?: string;
}

interface SongDetail {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
  tag?: string;
  createdAt: string;
  voteCount?: number;
  voteSummary?: {
    totalVotes: number;
    elementBreakdown?: Array<{
      elementId: string;
      votes: number;
    }>;
  };
  participantCount?: number;
  audioUrl?: string;
  elements: Element[];
  voteBreakdown?: {
    elementId: string;
    elementName: string;
    upvotes: number;
    downvotes: number;
  }[];
  aiInsights?: string[];
}

interface SongDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  song: SongDetail | null;
  onSave?: (songId: string, updates: { name?: string; tag?: string }) => void;
  onDelete?: (songId: string) => void;
  onShare?: (songId: string) => void;
  onExport?: (songId: string, format: 'json' | 'csv') => void;
}

/**
 * SongDetailModal - Song detail view
 * Calm Tech: Simple modal, essential info, tabs for sections
 */
const SongDetailModal = ({
  isOpen,
  onClose,
  song,
  onSave,
  onDelete,
  onShare,
  onExport,
}: SongDetailModalProps) => {
  const songId = song?._id || song?.id || '';
  const songName = song?.name || song?.title || '';
  const songTag = song?.tag || '';
  
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(songName);
  const [editedTag, setEditedTag] = useState(songTag);
  const [isPlaying, setIsPlaying] = useState(false);

  if (!song) return null;

  const handleSave = () => {
    if (editedName.trim() && (editedName !== songName || editedTag !== songTag)) {
      onSave?.(songId, {
        name: editedName.trim(),
        tag: editedTag.trim(),
      });
      toast.success('Song updated');
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this song? This action cannot be undone.')) {
      onDelete?.(songId);
      onClose();
    }
  };

  const handleExport = (format: 'json' | 'csv') => {
    onExport?.(songId, format);
    toast.success(`Exported as ${format.toUpperCase()}`);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const tabItems = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="space-y-6">
          {/* Song Info */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Name
              </label>
              {isEditing ? (
                <Input
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  onBlur={handleSave}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave();
                    if (e.key === 'Escape') {
                      setEditedName(songName);
                      setIsEditing(false);
                    }
                  }}
                  autoFocus
                />
              ) : (
                <div
                  className="text-base text-text-primary font-medium cursor-pointer hover:text-accent transition-colors"
                  onClick={() => setIsEditing(true)}
                >
                  {songName}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Tag
              </label>
              {isEditing ? (
                <Input
                  value={editedTag}
                  onChange={(e) => setEditedTag(e.target.value)}
                  onBlur={handleSave}
                  onKeyDown={(e: { key: string }) => {
                    if (e.key === 'Enter') handleSave();
                    if (e.key === 'Escape') {
                      setEditedTag(songTag);
                      setIsEditing(false);
                    }
                  }}
                />
              ) : (
                songTag ? (
                  <div
                    className="text-sm font-mono text-text-muted cursor-pointer hover:text-accent transition-colors"
                    onClick={() => setIsEditing(true)}
                  >
                    {songTag}
                  </div>
                ) : null
              )}
            </div>
            <div className="text-xs text-text-muted">
              Created {formatDate(song.createdAt)}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-text-muted uppercase tracking-wide mb-1">
                Votes
              </div>
              <div className="text-lg text-text-primary font-medium">
                {song.voteCount || song.voteSummary?.totalVotes || 0}
              </div>
            </div>
            {song.participantCount !== undefined && (
              <div>
                <div className="text-xs text-text-muted uppercase tracking-wide mb-1">
                  Participants
                </div>
                <div className="text-lg text-text-primary font-medium">
                  {song.participantCount}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'elements',
      label: 'Elements',
      content: (
        <div className="space-y-2">
          {song.elements.length === 0 ? (
            <p className="text-sm text-text-secondary text-center py-4">
              No elements
            </p>
          ) : (
            song.elements.map((element) => (
              <div
                key={element.id}
                className="flex items-center justify-between p-3 bg-surface-elevated rounded-lg border border-border"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {element.audioUrl && (
                    <button
                      onClick={() => {
                        // TODO: Play element
                        console.log('Play element:', element.id);
                      }}
                      className="flex-shrink-0 text-accent hover:text-accent-hover transition-colors"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  )}
                  <Badge variant="default" size="sm">
                    {element.type}
                  </Badge>
                  <span className="text-sm text-text-primary truncate">
                    {element.name}
                  </span>
                </div>
                <span className="text-sm text-text-secondary flex-shrink-0">
                  {element.voteCount} votes
                </span>
              </div>
            ))
          )}
        </div>
      ),
    },
    {
      id: 'votes',
      label: 'Vote Breakdown',
      content: (
        <div className="space-y-3">
          {song.voteBreakdown && song.voteBreakdown.length > 0 ? (
            song.voteBreakdown.map((vote) => (
              <div key={vote.elementId} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-primary">{vote.elementName}</span>
                  <span className="text-sm text-text-secondary">
                    +{vote.upvotes} / -{vote.downvotes}
                  </span>
                </div>
                <div className="h-2 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-200"
                    style={{
                      width: `${((vote.upvotes - vote.downvotes) / Math.max(vote.upvotes + vote.downvotes, 1)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-text-secondary text-center py-4">
              No vote data
            </p>
          )}
        </div>
      ),
    },
    {
      id: 'insights',
      label: 'AI Insights',
      content: (
        <div className="space-y-2">
          {song.aiInsights && song.aiInsights.length > 0 ? (
            song.aiInsights.map((insight, index) => (
              <div
                key={index}
                className="p-3 bg-accent-muted rounded-lg border border-border"
              >
                <p className="text-sm text-text-secondary">{insight}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-text-secondary text-center py-4">
              No insights available
            </p>
          )}
        </div>
      ),
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Song Details"
      size="lg"
    >
      <div className="space-y-6">
        {/* Audio Player */}
        {song.audioUrl && (
          <div>
            <AudioPlayer audioUrl={song.audioUrl} />
          </div>
        )}

        {/* Tabs */}
        <Tabs items={tabItems} defaultTab="overview" />

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onShare?.(songId)}
              leftIcon={<Share2 className="w-4 h-4" />}
            >
              Share
            </Button>
            <Dropdown
              trigger={
                <Button variant="ghost" size="sm" leftIcon={<Download className="w-4 h-4" />}>
                  Export
                </Button>
              }
              items={[
                {
                  id: 'json',
                  label: 'Export as JSON',
                  onClick: () => handleExport('json'),
                },
                {
                  id: 'csv',
                  label: 'Export as CSV',
                  onClick: () => handleExport('csv'),
                },
              ]}
              align="left"
            />
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={handleDelete}
            leftIcon={<Trash2 className="w-4 h-4" />}
          >
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SongDetailModal;

