import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import SongCard from '@/components/producer/SongCard';
import SongDetailModal from '@/components/producer/SongDetailModal';
import { Input, EmptyState } from '@/components/ui';

interface Song {
  id: string;
  name: string;
  tag: string;
  createdAt: string;
  voteCount: number;
  participantCount: number;
  audioUrl?: string;
  waveform?: number[];
}

/**
 * SongHistory - Song history page
 * Calm Tech: Simple list, essential filters only
 */
const SongHistory = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'votes'>('newest');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);

  useEffect(() => {
    // TODO: Replace with actual API call
    const fetchSongs = async () => {
      try {
        // Mock data
        const mockSongs: Song[] = [
          {
            id: '1',
            name: 'Midnight Dreams',
            tag: 'ELC-001',
            createdAt: new Date().toISOString(),
            voteCount: 142,
            participantCount: 23,
            audioUrl: '/audio/song1.mp3',
          },
          {
            id: '2',
            name: 'Urban Flow',
            tag: 'HH-002',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            voteCount: 98,
            participantCount: 18,
            audioUrl: '/audio/song2.mp3',
          },
          {
            id: '3',
            name: 'Ambient Space',
            tag: 'AMB-003',
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            voteCount: 67,
            participantCount: 12,
          },
        ];
        setSongs(mockSongs);
        setFilteredSongs(mockSongs);
      } catch (error) {
        console.error('Failed to fetch songs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSongs();
  }, []);

  // Filter and sort songs
  useEffect(() => {
    let filtered = [...songs];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (song) =>
          song.name.toLowerCase().includes(query) ||
          song.tag.toLowerCase().includes(query)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'votes':
          return b.voteCount - a.voteCount;
        default:
          return 0;
      }
    });

    setFilteredSongs(filtered);
  }, [songs, searchQuery, sortBy]);

  const handleViewSong = (songId: string) => {
    const song = songs.find((s: Song) => s.id === songId);
    if (song) {
      setSelectedSong(song);
      setIsDetailModalOpen(true);
    }
  };

  const handleDeleteSong = (songId: string) => {
    // TODO: API call to delete
    setSongs((prev: Song[]) => prev.filter((s: Song) => s.id !== songId));
  };

  const handleSaveSong = (songId: string, updates: { name?: string; tag?: string }) => {
    // TODO: API call to update
    setSongs((prev: Song[]) =>
      prev.map((s: Song) =>
        s.id === songId ? { ...s, ...updates } : s
      )
    );
    if (selectedSong?.id === songId) {
      setSelectedSong({ ...selectedSong, ...updates });
    }
  };

  const handleShareSong = (songId: string) => {
    // TODO: Implement share functionality
    navigator.clipboard.writeText(`${window.location.origin}/songs/${songId}`);
    // Toast will be handled by parent
  };

  const handleExportSong = (songId: string, format?: 'json' | 'csv') => {
    const actualFormat = format || 'json';
    const song = songs.find((s: Song) => s.id === songId);
    if (!song) return;

    if (actualFormat === 'json') {
      const dataStr = JSON.stringify(song, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${song.tag}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } else if (actualFormat === 'csv') {
      // Simple CSV export
      const csv = `Name,Tag,Date,Votes,Participants\n${song.name},${song.tag},${song.createdAt},${song.voteCount},${song.participantCount}`;
      const dataBlob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${song.tag}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  const totalSongs = songs.length;
  const totalVotes = songs.reduce((sum: number, song: Song) => sum + song.voteCount, 0);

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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="sm:w-48">
            <select
              value={sortBy}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value as 'newest' | 'oldest' | 'votes')}
              className="w-full h-11 bg-background border border-border rounded-[10px] px-[14px] text-text-primary focus:outline-none focus:border-accent transition-colors"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="votes">Most votes</option>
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
                key={song.id}
                song={song}
                onPlay={(songId) => setPlayingSongId(songId)}
                onView={handleViewSong}
                onDelete={handleDeleteSong}
                onShare={handleShareSong}
                onExport={handleExportSong}
                isPlaying={playingSongId === song.id}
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
            song={{
              ...selectedSong,
              elements: [], // TODO: Fetch elements
              voteBreakdown: [], // TODO: Fetch vote breakdown
              aiInsights: [], // TODO: Fetch AI insights
            }}
            onSave={handleSaveSong}
            onDelete={handleDeleteSong}
            onShare={handleShareSong}
            onExport={handleExportSong}
          />
        )}
      </div>
    </Layout>
  );
};

export default SongHistory;

