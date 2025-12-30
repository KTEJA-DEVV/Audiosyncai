import { useState } from 'react';
import { Play, MoreVertical, Share2, Trash2, Edit2, Download } from 'lucide-react';
import { Card, Button, Dropdown } from '../ui';
import { cn } from '@/utils/cn';
import SongCover from '../shared/SongCover';
import MiniPlayer from '../audio/MiniPlayer';

interface Song {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
  tag?: string;
  createdAt: string;
  voteCount?: number;
  voteSummary?: {
    totalVotes: number;
  };
  participantCount?: number;
  audioUrl?: string;
  waveform?: number[];
}

interface SongCardProps {
  song: Song;
  onPlay?: (songId: string) => void;
  onEdit?: (songId: string) => void;
  onDelete?: (songId: string) => void;
  onShare?: (songId: string) => void;
  onExport?: (songId: string, format: 'json' | 'csv') => void;
  onView?: (songId: string) => void;
  isPlaying?: boolean;
}

/**
 * SongCard - Song card for history list
 * Calm Tech: Simple card, essential info only
 */
const SongCard = ({
  song,
  onPlay,
  onEdit,
  onDelete,
  onShare,
  onExport,
  onView,
  isPlaying = false,
}: SongCardProps) => {
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const songId = song.id || song._id || '';
  
  const menuItems = [
    {
      id: 'view',
      label: 'View Details',
      onClick: () => onView?.(songId),
    },
    {
      id: 'edit',
      label: 'Edit',
      onClick: () => onEdit?.(songId),
    },
    {
      id: 'share',
      label: 'Share',
      onClick: () => onShare?.(songId),
    },
    {
      id: 'export',
      label: 'Export',
      onClick: () => {
        // Default to JSON export
        onExport?.(songId, 'json');
      },
    },
    {
      id: 'delete',
      label: 'Delete',
      onClick: () => onDelete?.(songId),
    },
  ];

  return (
    <Card
      variant="interactive"
      padding="md"
      className="p-4"
    >
      <div className="flex items-center gap-4">
        {/* Cover/Waveform */}
        <div className="flex-shrink-0">
          {song.audioUrl ? (
            <MiniPlayer audioUrl={song.audioUrl} />
          ) : (
            <SongCover tag={song.tag || ''} id={songId} waveform={song.waveform} size={48} />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-base text-text-primary font-medium truncate">
            {song.name || song.title || 'Untitled'}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {song.tag && (
              <>
                <span className="text-xs font-mono text-text-muted">{song.tag}</span>
                <span className="text-xs text-text-muted">·</span>
              </>
            )}
            <span className="text-xs text-text-muted">{formatDate(song.createdAt)}</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-text-muted">
              {song.voteCount || song.voteSummary?.totalVotes || 0} votes
              {song.participantCount && ` · ${song.participantCount} participants`}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {song.audioUrl && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPlay?.(songId)}
              className="p-0 w-8 h-8"
            >
              <Play className="w-4 h-4" />
            </Button>
          )}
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
};

export default SongCard;

