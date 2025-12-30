import { useEffect, useState, useCallback } from 'react';
import { useSocket } from '@/context/SocketContext';

export interface FeedbackMessage {
  id: string;
  userId: string;
  sessionId: string;
  content: string;
  type: 'comment' | 'suggestion' | 'question';
  transcription?: string;
  timestamp: string;
}

export interface FeedbackSentiment {
  positive: number;
  negative: number;
  neutral: number;
}

export const useRealtimeFeedback = (sessionId: string | null) => {
  const { socket, isConnected } = useSocket();
  const [feedbackMessages, setFeedbackMessages] = useState<FeedbackMessage[]>([]);
  const [sentiment, setSentiment] = useState<FeedbackSentiment>({
    positive: 0,
    negative: 0,
    neutral: 0,
  });

  // Submit feedback
  const submitFeedback = useCallback(
    (content: string, type: 'comment' | 'suggestion' | 'question' = 'comment', transcription?: string) => {
      if (socket && sessionId && isConnected) {
        socket.emit('submit_feedback', {
          sessionId,
          content,
          type,
          transcription,
        });
      }
    },
    [socket, sessionId, isConnected]
  );

  // Listen to feedback events
  useEffect(() => {
    if (!socket || !sessionId) return;

    const handleNewFeedback = (feedback: FeedbackMessage) => {
      if (feedback.sessionId === sessionId) {
        setFeedbackMessages((prev) => [feedback, ...prev].slice(0, 100)); // Keep last 100
      }
    };

    socket.on('new_feedback', handleNewFeedback);

    return () => {
      socket.off('new_feedback', handleNewFeedback);
    };
  }, [socket, sessionId]);

  // Calculate sentiment from feedback (simplified - would use AI in production)
  useEffect(() => {
    // This is a placeholder - in production, you'd analyze sentiment from feedback content
    const positive = feedbackMessages.filter((f) => f.type === 'comment').length;
    const negative = feedbackMessages.filter((f) => f.type === 'suggestion').length;
    const neutral = feedbackMessages.filter((f) => f.type === 'question').length;

    setSentiment({ positive, negative, neutral });
  }, [feedbackMessages]);

  // Get recent feedback
  const getRecentFeedback = useCallback(
    (limit: number = 10): FeedbackMessage[] => {
      return feedbackMessages.slice(0, limit);
    },
    [feedbackMessages]
  );

  // Clear feedback
  const clearFeedback = useCallback(() => {
    setFeedbackMessages([]);
  }, []);

  return {
    feedbackMessages,
    sentiment,
    submitFeedback,
    getRecentFeedback,
    clearFeedback,
  };
};

export default useRealtimeFeedback;

