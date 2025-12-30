import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import transcriptionService from '../services/ai/transcription.service';
import feedbackService from '../services/ai/feedback.service';
import insightsService from '../services/ai/insights.service';
import { Session } from '../models/Session.model';
import { Element } from '../models/Element.model';
import { Vote } from '../models/Vote.model';
import { Feedback } from '../models/Feedback.model';

/**
 * Transcribe audio
 * POST /api/ai/transcribe
 */
export const transcribeAudio = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { audioUrl } = req.body;

    if (!audioUrl) {
      res.status(400).json({
        success: false,
        error: { message: 'audioUrl is required' },
      });
      return;
    }

    const result = await transcriptionService.transcribeFromUrl(audioUrl);

    res.json({
      success: true,
      data: { transcription: result },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Analyze feedback
 * POST /api/ai/analyze-feedback
 */
export const analyzeFeedback = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { feedbackText } = req.body;

    if (!feedbackText) {
      res.status(400).json({
        success: false,
        error: { message: 'feedbackText is required' },
      });
      return;
    }

    const analysis = await feedbackService.analyzeFeedback(feedbackText);

    res.json({
      success: true,
      data: { analysis },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Get session insights
 * GET /api/ai/insights/:sessionId
 */
export const getSessionInsights = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Not authenticated' },
      });
      return;
    }

    const { sessionId } = req.params;

    // Get session
    const session = await Session.findById(sessionId);
    if (!session) {
      res.status(404).json({
        success: false,
        error: { message: 'Session not found' },
      });
      return;
    }

    // Check if user is producer
    if (session.producerId.toString() !== req.user.id) {
      res.status(403).json({
        success: false,
        error: { message: 'Not authorized' },
      });
      return;
    }

    // Get elements, votes, and feedback
    const elements = await Element.find({ sessionId: session._id });
    const votes = await Vote.find({ sessionId: session._id });
    const feedback = await Feedback.find({ sessionId: session._id });

    // Generate insights
    const insights = await insightsService.generateSessionInsights(
      session,
      elements,
      votes,
      feedback
    );

    res.json({
      success: true,
      data: { insights },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Analyze voting patterns
 * GET /api/ai/voting-patterns/:sessionId
 */
export const getVotingPatterns = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Not authenticated' },
      });
      return;
    }

    const { sessionId } = req.params;

    const session = await Session.findById(sessionId);
    if (!session) {
      res.status(404).json({
        success: false,
        error: { message: 'Session not found' },
      });
      return;
    }

    if (session.producerId.toString() !== req.user.id) {
      res.status(403).json({
        success: false,
        error: { message: 'Not authorized' },
      });
      return;
    }

    const elements = await Element.find({ sessionId: session._id });
    const votes = await Vote.find({ sessionId: session._id });

    const insights = await insightsService.analyzeVotingPatterns(session, elements, votes);

    res.json({
      success: true,
      data: { insights },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Get word cloud data
 * GET /api/ai/word-cloud/:sessionId
 */
export const getWordCloud = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Not authenticated' },
      });
      return;
    }

    const { sessionId } = req.params;

    const session = await Session.findById(sessionId);
    if (!session) {
      res.status(404).json({
        success: false,
        error: { message: 'Session not found' },
      });
      return;
    }

    if (session.producerId.toString() !== req.user.id) {
      res.status(403).json({
        success: false,
        error: { message: 'Not authorized' },
      });
      return;
    }

    const feedback = await Feedback.find({ targetId: sessionId, targetType: 'session' });
    const feedbackTexts = feedback.map((f) => f.content || '').filter((t) => t.length > 0);

    if (feedbackTexts.length === 0) {
      res.json({
        success: true,
        data: { keywords: [] },
      });
      return;
    }

    // Aggregate keywords from all feedback
    const allKeywords = await Promise.all(
      feedbackTexts.map((text) => feedbackService.extractKeywords(text, 10))
    );

    // Combine and aggregate keywords
    const keywordMap = new Map<string, { frequency: number; relevance: number }>();
    allKeywords.forEach((kw) => {
      kw.keywords.forEach((k) => {
        const existing = keywordMap.get(k.word);
        if (existing) {
          existing.frequency += k.frequency;
          existing.relevance = Math.max(existing.relevance, k.relevance);
        } else {
          keywordMap.set(k.word, { frequency: k.frequency, relevance: k.relevance });
        }
      });
    });

    const keywords = Array.from(keywordMap.entries())
      .map(([word, data]) => ({
        word,
        frequency: data.frequency,
        relevance: data.relevance,
      }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 30);

    res.json({
      success: true,
      data: { keywords },
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Get session summary
 * POST /api/ai/summary/:sessionId
 */
export const getSessionSummary = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { message: 'Not authenticated' },
      });
      return;
    }

    const { sessionId } = req.params;

    const session = await Session.findById(sessionId);
    if (!session) {
      res.status(404).json({
        success: false,
        error: { message: 'Session not found' },
      });
      return;
    }

    if (session.producerId.toString() !== req.user.id) {
      res.status(403).json({
        success: false,
        error: { message: 'Not authorized' },
      });
      return;
    }

    const elements = await Element.find({ _id: { $in: session.elements } });
    const votes = await Vote.find({ sessionId: session._id });
    const feedback = await Feedback.find({ targetId: sessionId, targetType: 'session' });

    const insights = await insightsService.generateSessionInsights(
      session,
      elements,
      votes,
      feedback
    );

    res.json({
      success: true,
      data: { summary: insights },
    });
  } catch (error: any) {
    next(error);
  }
};

