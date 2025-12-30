import { Session } from '../models/Session.model';
import { Element } from '../models/Element.model';
import { Vote } from '../models/Vote.model';
import { Feedback } from '../models/Feedback.model';
import insightsService from '../services/ai/insights.service';
import feedbackService from '../services/ai/feedback.service';
import transcriptionService from '../services/ai/transcription.service';
import aiConfig from '../config/ai.config';

/**
 * AI Background Jobs
 * Process AI tasks asynchronously
 */

/**
 * Process pending feedback transcriptions
 */
export const processFeedbackTranscriptions = async (): Promise<void> => {
  try {
    // Find feedback without transcriptions
    const pendingFeedback = await Feedback.find({
      transcription: { $exists: false },
      audioUrl: { $exists: true, $ne: null },
    }).limit(aiConfig.processing.batchSize);

    for (const feedback of pendingFeedback) {
      try {
        if (feedback.audioUrl && transcriptionService.isAvailable()) {
          const transcription = await transcriptionService.transcribeFromUrl(feedback.audioUrl);
          feedback.transcription = transcription.text;
          await feedback.save();
        }
      } catch (error) {
        console.error(`Failed to transcribe feedback ${feedback._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error processing feedback transcriptions:', error);
  }
};

/**
 * Process pending feedback analysis
 */
export const processFeedbackAnalysis = async (): Promise<void> => {
  try {
    // Find feedback without sentiment/keywords
    const pendingFeedback = await Feedback.find({
      $or: [
        { sentiment: { $exists: false } },
        { keywords: { $exists: false } },
      ],
      content: { $exists: true, $ne: '' },
    }).limit(aiConfig.processing.batchSize);

    for (const feedback of pendingFeedback) {
      try {
        const text = feedback.transcription || feedback.content || '';
        if (text.length > 0) {
          const analysis = await feedbackService.analyzeFeedback(text);
          
          feedback.sentiment = {
            positive: analysis.sentiment.positive,
            negative: analysis.sentiment.negative,
            neutral: analysis.sentiment.neutral,
          };
          feedback.keywords = analysis.keywords.keywords.map((k) => k.word);
          await feedback.save();
        }
      } catch (error) {
        console.error(`Failed to analyze feedback ${feedback._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error processing feedback analysis:', error);
  }
};

/**
 * Generate insights for active sessions
 */
export const generateSessionInsights = async (): Promise<void> => {
  try {
    // Find active sessions
    const activeSessions = await Session.find({
      isLive: true,
      isArchived: false,
    }).limit(aiConfig.processing.batchSize);

    for (const session of activeSessions) {
      try {
        const elements = await Element.find({ sessionId: session._id });
        const votes = await Vote.find({ sessionId: session._id });
        const feedback = await Feedback.find({ sessionId: session._id });

        // Only process if there's meaningful data
        if (votes.length > 0 || feedback.length > 0) {
          const insights = await insightsService.generateSessionInsights(
            session,
            elements,
            votes,
            feedback
          );

          // Store insights in session (you may want to add an insights field to Session model)
          // For now, we'll just log them
          console.log(`Generated insights for session ${session._id}:`, {
            votingInsights: insights.voting.length,
            recommendations: insights.recommendations.length,
          });
        }
      } catch (error) {
        console.error(`Failed to generate insights for session ${session._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error generating session insights:', error);
  }
};

/**
 * Run all AI jobs
 */
export const runAIJobs = async (): Promise<void> => {
  console.log('Running AI background jobs...');
  
  await Promise.all([
    processFeedbackTranscriptions(),
    processFeedbackAnalysis(),
    generateSessionInsights(),
  ]);
  
  console.log('AI background jobs completed');
};

/**
 * Schedule AI jobs (call this from your cron/scheduler)
 */
export const scheduleAIJobs = (): void => {
  // Run every 5 minutes
  setInterval(() => {
    runAIJobs().catch((error) => {
      console.error('Error in scheduled AI jobs:', error);
    });
  }, 5 * 60 * 1000);

  // Run immediately on startup
  runAIJobs().catch((error) => {
    console.error('Error in initial AI jobs:', error);
  });
};

export default {
  processFeedbackTranscriptions,
  processFeedbackAnalysis,
  generateSessionInsights,
  runAIJobs,
  scheduleAIJobs,
};

