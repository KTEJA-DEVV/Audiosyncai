import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface DashboardStats {
  activeSessions: number;
  totalSessions: number;
  totalSongs: number;
  totalVotes: number;
  participants: number;
  recentActivity: {
    sessions: number;
    songs: number;
  };
  averages: {
    votesPerSession: number;
  };
}

export interface StatsResponse {
  success: boolean;
  data: DashboardStats;
}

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

/**
 * Stats API Service
 */
export const statsService = {
  /**
   * Get dashboard statistics
   */
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get<StatsResponse>('/stats/dashboard');
    return response.data.data;
  },
};

export default statsService;

