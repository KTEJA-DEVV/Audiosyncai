import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface Session {
  _id: string;
  title: string;
  description?: string;
  inviteCode: string;
  isLive: boolean;
  isArchived: boolean;
  currentElementIndex: number;
  elements?: any[];
  stats: {
    totalVotes: number;
    uniqueVoters: number;
    averageRating: number;
    views: number;
  };
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  endedAt?: string;
}

export interface CreateSessionData {
  title: string;
  description?: string;
  elements?: string[];
  settings?: {
    allowVoting?: boolean;
    allowComments?: boolean;
    maxElements?: number;
    votingDuration?: number;
  };
}

export interface SessionListResponse {
  success: boolean;
  data: {
    sessions: Session[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface SessionResponse {
  success: boolean;
  data: {
    session: Session;
  };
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
 * Session API Service
 */
export const sessionService = {
  /**
   * Create a new session
   */
  createSession: async (data: CreateSessionData): Promise<Session> => {
    const response = await api.post<SessionResponse>('/sessions', data);
    return response.data.data.session;
  },

  /**
   * List producer's sessions
   */
  listSessions: async (
    page: number = 1,
    limit: number = 20,
    filter?: 'all' | 'active' | 'ended'
  ): Promise<SessionListResponse['data']> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (filter && filter !== 'all') {
      params.append('filter', filter);
    }
    const response = await api.get<SessionListResponse>(
      `/sessions?${params.toString()}`
    );
    return response.data.data;
  },

  /**
   * Get a single session
   */
  getSession: async (sessionId: string): Promise<Session> => {
    const response = await api.get<SessionResponse>(`/sessions/${sessionId}`);
    return response.data.data.session;
  },

  /**
   * Update a session
   */
  updateSession: async (
    sessionId: string,
    data: Partial<CreateSessionData>
  ): Promise<Session> => {
    const response = await api.patch<SessionResponse>(
      `/sessions/${sessionId}`,
      data
    );
    return response.data.data.session;
  },

  /**
   * Start a session
   */
  startSession: async (sessionId: string): Promise<Session> => {
    const response = await api.post<SessionResponse>(
      `/sessions/${sessionId}/start`
    );
    return response.data.data.session;
  },

  /**
   * Pause a session
   */
  pauseSession: async (sessionId: string): Promise<Session> => {
    const response = await api.post<SessionResponse>(
      `/sessions/${sessionId}/pause`
    );
    return response.data.data.session;
  },

  /**
   * Resume a session
   */
  resumeSession: async (sessionId: string): Promise<Session> => {
    const response = await api.post<SessionResponse>(
      `/sessions/${sessionId}/resume`
    );
    return response.data.data.session;
  },

  /**
   * End a session
   */
  endSession: async (sessionId: string): Promise<Session> => {
    const response = await api.post<SessionResponse>(
      `/sessions/${sessionId}/end`
    );
    return response.data.data.session;
  },

  /**
   * Delete a session
   */
  deleteSession: async (sessionId: string): Promise<void> => {
    await api.delete(`/sessions/${sessionId}`);
  },
};

export default sessionService;

