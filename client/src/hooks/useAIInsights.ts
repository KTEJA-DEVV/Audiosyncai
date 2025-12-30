import { useState, useEffect, useCallback } from 'react';
import { aiService, SessionInsights, VotingInsight } from '@/services/ai.service';
import { toast } from 'react-hot-toast';

/**
 * Hook for AI insights
 * Fetches and manages AI-generated insights for sessions
 */
export const useAIInsights = (sessionId: string | null, autoRefresh: boolean = false) => {
  const [insights, setInsights] = useState<SessionInsights | null>(null);
  const [votingPatterns, setVotingPatterns] = useState<VotingInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  /**
   * Fetch session insights
   */
  const fetchInsights = useCallback(async () => {
    if (!sessionId) return;

    setIsLoading(true);
    setError(null);

    try {
      const [insightsData, patternsData] = await Promise.all([
        aiService.getSessionInsights(sessionId),
        aiService.getVotingPatterns(sessionId),
      ]);

      setInsights(insightsData);
      setVotingPatterns(patternsData);
      setLastUpdated(new Date());
    } catch (err: any) {
      const errorMsg = err.response?.data?.error?.message || 'Failed to fetch insights';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  /**
   * Refresh insights
   */
  const refresh = useCallback(() => {
    fetchInsights();
  }, [fetchInsights]);

  // Auto-refresh if enabled
  useEffect(() => {
    if (autoRefresh && sessionId) {
      fetchInsights();

      // Refresh every 30 seconds
      const interval = setInterval(() => {
        fetchInsights();
      }, 30 * 1000);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, sessionId, fetchInsights]);

  // Initial fetch
  useEffect(() => {
    if (sessionId && !autoRefresh) {
      fetchInsights();
    }
  }, [sessionId, autoRefresh, fetchInsights]);

  return {
    insights,
    votingPatterns,
    isLoading,
    error,
    lastUpdated,
    refresh,
  };
};

export default useAIInsights;

