import { useState, useEffect, useCallback } from 'react';
import { songService, Song } from '@/services/song.service';
import { toast } from 'react-hot-toast';

export interface UseSongHistoryOptions {
  page?: number;
  limit?: number;
  sortBy?: 'newest' | 'oldest' | 'votes' | 'plays';
  autoFetch?: boolean;
}

/**
 * Hook for managing song history
 */
export const useSongHistory = (options: UseSongHistoryOptions = {}) => {
  const {
    page: initialPage = 1,
    limit = 20,
    sortBy = 'newest',
    autoFetch = true,
  } = options;

  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: initialPage,
    limit,
    total: 0,
    pages: 0,
  });
  const [currentSortBy, setCurrentSortBy] = useState(sortBy);

  /**
   * Fetch songs
   */
  const fetchSongs = useCallback(
    async (page: number = pagination.page, sort: typeof currentSortBy = currentSortBy) => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await songService.getSongs(page, limit, sort);
        setSongs(result.songs);
        setPagination({
          page: result.page,
          limit: result.pages,
          total: result.total,
          pages: result.pages,
        });
        setCurrentSortBy(sort);
      } catch (err: any) {
        const errorMsg = err.response?.data?.error?.message || 'Failed to fetch songs';
        setError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setIsLoading(false);
      }
    },
    [limit, pagination.page, currentSortBy]
  );

  /**
   * Refresh songs
   */
  const refresh = useCallback(() => {
    fetchSongs(pagination.page, currentSortBy);
  }, [fetchSongs, pagination.page, currentSortBy]);

  /**
   * Change page
   */
  const changePage = useCallback(
    (newPage: number) => {
      fetchSongs(newPage, currentSortBy);
    },
    [fetchSongs, currentSortBy]
  );

  /**
   * Change sort
   */
  const changeSort = useCallback(
    (newSort: typeof currentSortBy) => {
      fetchSongs(1, newSort);
    },
    [fetchSongs]
  );

  /**
   * Delete song
   */
  const deleteSong = useCallback(
    async (songId: string) => {
      try {
        await songService.deleteSong(songId);
        setSongs((prev: Song[]) => prev.filter((s: Song) => s._id !== songId));
        toast.success('Song deleted');
        refresh();
      } catch (err: any) {
        const errorMsg = err.response?.data?.error?.message || 'Failed to delete song';
        toast.error(errorMsg);
      }
    },
    [refresh]
  );

  /**
   * Update song
   */
  const updateSong = useCallback(
    async (songId: string, data: { title?: string; description?: string; metadata?: any; isPublic?: boolean }) => {
      try {
        const updated = await songService.updateSong(songId, data);
        setSongs((prev: Song[]) => prev.map((s: Song) => (s._id === songId ? updated : s)));
        toast.success('Song updated');
      } catch (err: any) {
        const errorMsg = err.response?.data?.error?.message || 'Failed to update song';
        toast.error(errorMsg);
      }
    },
    []
  );

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetchSongs();
    }
  }, [autoFetch]); // Only run once on mount

  return {
    songs,
    isLoading,
    error,
    pagination,
    sortBy: currentSortBy,
    fetchSongs,
    refresh,
    changePage,
    changeSort,
    deleteSong,
    updateSong,
  };
};

export default useSongHistory;

