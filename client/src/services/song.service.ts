import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Get authentication token from localStorage
 */
const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

/**
 * Create axios instance with auth header
 */
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface Song {
  _id: string;
  title: string;
  description?: string;
  elements: any[];
  audioUrl: string;
  waveform?: number[];
  duration: number;
  metadata: {
    bpm?: number;
    key?: string;
    genre?: string;
    tags?: string[];
    coverArt?: string;
  };
  credits: {
    elements: Array<{
      elementId: string;
      producerId: string;
      title: string;
    }>;
    collaborators?: string[];
  };
  stats: {
    plays: number;
    likes: number;
    shares: number;
    downloads: number;
  };
  voteSummary: {
    totalVotes: number;
    averageRating: number;
    positiveVotes: number;
    negativeVotes: number;
    elementBreakdown: Array<{
      elementId: string;
      votes: number;
      averageRating: number;
    }>;
  };
  aiInsights?: Array<{
    type: string;
    content: string;
    confidence?: number;
    createdAt: string;
  }>;
  isPublic: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSongData {
  sessionId?: string;
  title: string;
  description?: string;
  elementIds: string[];
  audioUrl?: string;
  waveform?: number[];
  duration?: number;
  metadata?: {
    bpm?: number;
    key?: string;
    genre?: string;
    tags?: string[];
  };
}

export interface UpdateSongData {
  title?: string;
  description?: string;
  metadata?: {
    bpm?: number;
    key?: string;
    genre?: string;
    tags?: string[];
    coverArt?: string;
  };
  isPublic?: boolean;
}

export interface SongListResponse {
  success: boolean;
  data: {
    songs: Song[];
    total: number;
    page: number;
    pages: number;
  };
}

export interface SongResponse {
  success: boolean;
  data: {
    song: Song;
  };
}

/**
 * Song API Service
 */
export const songService = {
  /**
   * Create a song
   */
  createSong: async (data: CreateSongData): Promise<Song> => {
    const response = await api.post<SongResponse>('/songs', data);
    return response.data.data.song;
  },

  /**
   * Get producer's songs
   */
  getSongs: async (
    page: number = 1,
    limit: number = 20,
    sortBy: 'newest' | 'oldest' | 'votes' | 'plays' = 'newest'
  ): Promise<SongListResponse['data']> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      sortBy,
    });
    const response = await api.get<SongListResponse>(`/songs?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Get single song
   */
  getSong: async (songId: string): Promise<Song> => {
    const response = await api.get<SongResponse>(`/songs/${songId}`);
    return response.data.data.song;
  },

  /**
   * Update song
   */
  updateSong: async (songId: string, data: UpdateSongData): Promise<Song> => {
    const response = await api.patch<SongResponse>(`/songs/${songId}`, data);
    return response.data.data.song;
  },

  /**
   * Delete song
   */
  deleteSong: async (songId: string): Promise<void> => {
    await api.delete(`/songs/${songId}`);
  },

  /**
   * Search songs
   */
  searchSongs: async (
    query: string,
    page: number = 1,
    limit: number = 20,
    genre?: string
  ): Promise<SongListResponse['data']> => {
    const params = new URLSearchParams({
      q: query,
      page: page.toString(),
      limit: limit.toString(),
    });
    if (genre) {
      params.append('genre', genre);
    }
    const response = await api.get<SongListResponse>(`/songs/search?${params.toString()}`);
    return response.data.data;
  },

  /**
   * Increment song stat
   */
  incrementStat: async (songId: string, stat: 'plays' | 'likes' | 'shares' | 'downloads'): Promise<void> => {
    await api.post(`/songs/${songId}/stats/${stat}`);
  },
};

export default songService;

