import { useState, useEffect, useMemo } from 'react';
import { Search } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SongCard from '@/components/producer/SongCard';
import SongDetailModal from '@/components/producer/SongDetailModal';
import SongShareModal from '@/components/producer/SongShareModal';
import { Input, EmptyState } from '@/components/ui';
import { useSongHistory } from '@/hooks/useSongHistory';
import { Song } from '@/services/song.service';

/**
 * SongHistory - Song history page
 * Calm Tech: Simple list, essential filters only
 */
const SongHistory = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'votes' | 'plays'>('newest');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);

  const {
    songs,
    isLoading,
    pagination,
    changeSort,
    deleteSong: handleDeleteSong,
    updateSong: handleUpdateSong,
    refresh,
  } = useSongHistory({
    sortBy: sortBy === 'votes' ? 'newest' : sortBy, // Map votes to newest for now
    autoFetch: true,
  });

  // Filter songs by search query
  const filteredSongs = useMemo(() => {
    if (!searchQuery.trim()) return songs;

    const query = searchQuery.toLowerCase();
    return songs.filter(
      (song: Song) =>
        song.title.toLowerCase().includes(query) ||
        song.metadata?.tags?.some((tag: string) => tag.toLowerCase().includes(query))
    );
  }, [songs, searchQuery]);

  // Update sort when sortBy changes
  useEffect(() => {
    if (sortBy !== 'votes') {
      changeSort(sortBy);
    }
  }, [sortBy, changeSort]);

  const handleViewSong = (songId: string) => {
    const song = songs.find((s: Song) => s._id === songId);
    if (song) {
      setSelectedSong(song);
      setIsDetailModalOpen(true);
    }
  };

  const handleDeleteSongClick = async (songId: string) => {
    await handleDeleteSong(songId);
    if (selectedSong?._id === songId) {
      setIsDetailModalOpen(false);
      setSelectedSong(null);
    }
  };

  const handleSaveSong = async (songId: string, updates: { name?: string; description?: string; metadata?: any }) => {
    await handleUpdateSong(songId, {
      title: updates.name,
      description: updates.description,
      metadata: updates.metadata,
    });
    if (selectedSong?._id === songId) {
      refresh();
      const updatedSong = songs.find((s: Song) => s._id === songId);
      if (updatedSong) {
        setSelectedSong(updatedSong);
      }
    }
  };

  const handleShareSong = (songId: string) => {
    const song = songs.find((s: Song) => s._id === songId);
    if (song) {
      setSelectedSong(song);
      setIsShareModalOpen(true);
    }
  };

  const handleExportSong = (songId: string, format?: 'json' | 'csv') => {
    const actualFormat = format || 'json';
    const song = songs.find((s: Song) => s._id === songId);
    if (!song) return;

    if (actualFormat === 'json') {
      const dataStr = JSON.stringify(song, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${song.title.replace(/[^a-z0-9]/gi, '_')}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } else if (actualFormat === 'csv') {
      // Simple CSV export
      const csv = `Title,Date,Votes,Plays,Likes\n${song.title},${song.createdAt},${song.voteSummary.totalVotes},${song.stats.plays},${song.stats.likes}`;
      const dataBlob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${song.title.replace(/[^a-z0-9]/gi, '_')}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  const totalSongs = pagination.total;
  const totalVotes = songs.reduce((sum: number, song: Song) => sum + song.voteSummary.totalVotes, 0);

  return (
    <Layout>
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl text-text-primary font-display mb-1">
            Song History
          </h1>
          <div className="flex items-center gap-4 text-xs text-text-muted">
            <span>{totalSongs} songs</span>
            <span>·</span>
            <span>{totalVotes} total votes</span>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <Input
                placeholder="Search songs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="sm:w-48">
            <select
              value={sortBy}
              onChange={(e: { target: { value: string } }) => setSortBy(e.target.value as 'newest' | 'oldest' | 'votes' | 'plays')}
              className="w-full h-11 bg-background border border-border rounded-[10px] px-[14px] text-text-primary focus:outline-none focus:border-accent transition-colors"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="votes">Most votes</option>
              <option value="plays">Most plays</option>
            </select>
          </div>
        </div>

        {/* Songs List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 bg-surface-elevated rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : filteredSongs.length === 0 ? (
          <EmptyState
            title="No songs found"
            description={
              searchQuery
                ? 'Try adjusting your search'
                : 'Create your first session to save songs'
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredSongs.map((song: Song) => (
              <SongCard
                key={song._id}
                song={song as any}
                onPlay={(songId) => setPlayingSongId(songId)}
                onView={handleViewSong}
                onDelete={handleDeleteSongClick}
                onShare={handleShareSong}
                onExport={handleExportSong}
                isPlaying={playingSongId === song._id}
              />
            ))}
          </div>
        )}

        {/* Song Detail Modal */}
        {selectedSong && (
          <SongDetailModal
            isOpen={isDetailModalOpen}
            onClose={() => {
              setIsDetailModalOpen(false);
              setSelectedSong(null);
            }}
            song={selectedSong}
            onSave={handleSaveSong}
            onDelete={handleDeleteSongClick}
            onShare={handleShareSong}
            onExport={handleExportSong}
          />
        )}

        {/* Song Share Modal */}
        {selectedSong && (
          <SongShareModal
            isOpen={isShareModalOpen}
            onClose={() => {
              setIsShareModalOpen(false);
            }}
            song={selectedSong}
          />
        )}
      </div>
    </Layout>
  );
};

export default SongHistory;

