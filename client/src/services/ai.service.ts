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

export interface TranscriptionResult {
  text: string;
  confidence: number;
  words: Array<{
    word: string;
    start: number;
    end: number;
    confidence: number;
  }>;
  duration: number;
}

export interface SentimentAnalysis {
  positive: number;
  negative: number;
  neutral: number;
  overall: 'positive' | 'negative' | 'neutral';
  confidence: number;
}

export interface KeywordExtraction {
  keywords: Array<{
    word: string;
    frequency: number;
    relevance: number;
  }>;
  topics: string[];
}

export interface FeedbackAnalysis {
  sentiment: SentimentAnalysis;
  keywords: KeywordExtraction;
  summary: string;
  actionable: string[];
}

export interface VotingInsight {
  type: 'trend' | 'recommendation' | 'alert' | 'pattern';
  title: string;
  description: string;
  confidence: number;
  elementIds?: string[];
  priority: 'high' | 'medium' | 'low';
}

export interface SessionInsights {
  voting: VotingInsight[];
  feedback: {
    summary: string;
    topKeywords: string[];
    sentiment: 'positive' | 'negative' | 'neutral';
  };
  recommendations: Array<{
    elementId: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  trends: Array<{
    metric: string;
    value: number;
    change: number;
    direction: 'up' | 'down' | 'stable';
  }>;
}

/**
 * AI API Service
 */
export const aiService = {
  /**
   * Transcribe audio from URL
   */
  transcribeAudio: async (audioUrl: string): Promise<TranscriptionResult> => {
    const response = await api.post<{ success: boolean; data: { transcription: TranscriptionResult } }>(
      '/ai/transcribe',
      { audioUrl }
    );
    return response.data.data.transcription;
  },

  /**
   * Analyze feedback text
   */
  analyzeFeedback: async (feedbackText: string): Promise<FeedbackAnalysis> => {
    const response = await api.post<{ success: boolean; data: { analysis: FeedbackAnalysis } }>(
      '/ai/analyze-feedback',
      { feedbackText }
    );
    return response.data.data.analysis;
  },

  /**
   * Get session insights
   */
  getSessionInsights: async (sessionId: string): Promise<SessionInsights> => {
    const response = await api.get<{ success: boolean; data: { insights: SessionInsights } }>(
      `/ai/insights/${sessionId}`
    );
    return response.data.data.insights;
  },

  /**
   * Get voting patterns
   */
  getVotingPatterns: async (sessionId: string): Promise<VotingInsight[]> => {
    const response = await api.get<{ success: boolean; data: { insights: VotingInsight[] } }>(
      `/ai/voting-patterns/${sessionId}`
    );
    return response.data.data.insights;
  },
};

export default aiService;

