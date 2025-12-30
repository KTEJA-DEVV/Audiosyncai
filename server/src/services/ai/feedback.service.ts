import OpenAI from 'openai';
import aiConfig from '../../config/ai.config';

/**
 * Feedback Analysis Service
 * Analyzes feedback for sentiment, keywords, and insights
 */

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

class FeedbackService {
  private openai: OpenAI | null = null;

  constructor() {
    if (aiConfig.openai.apiKey) {
      this.openai = new OpenAI({
        apiKey: aiConfig.openai.apiKey,
      });
    } else {
      console.warn('OpenAI API key not configured. Feedback analysis will be limited.');
    }
  }

  /**
   * Analyze sentiment of feedback text
   */
  async analyzeSentiment(feedbackText: string): Promise<SentimentAnalysis> {
    if (!this.openai) {
      // Fallback to simple keyword-based sentiment
      return this.fallbackSentimentAnalysis(feedbackText);
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: aiConfig.openai.model,
        messages: [
          {
            role: 'system',
            content:
              'You are a sentiment analysis tool. Analyze the sentiment of user feedback and return a JSON object with positive, negative, and neutral scores (0-1), overall sentiment (positive/negative/neutral), and confidence (0-1).',
          },
          {
            role: 'user',
            content: `Analyze the sentiment of this feedback: "${feedbackText}"`,
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 200,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return this.fallbackSentimentAnalysis(feedbackText);
      }

      const parsed = JSON.parse(content);
      return {
        positive: parsed.positive || 0,
        negative: parsed.negative || 0,
        neutral: parsed.neutral || 0,
        overall: parsed.overall || 'neutral',
        confidence: parsed.confidence || 0.5,
      };
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return this.fallbackSentimentAnalysis(feedbackText);
    }
  }

  /**
   * Extract keywords from feedback
   */
  async extractKeywords(feedbackText: string, limit: number = 10): Promise<KeywordExtraction> {
    if (!this.openai) {
      return this.fallbackKeywordExtraction(feedbackText, limit);
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: aiConfig.openai.model,
        messages: [
          {
            role: 'system',
            content:
              'You are a keyword extraction tool. Extract the most important keywords and topics from user feedback. Return a JSON object with keywords (array of {word, frequency, relevance}), and topics (array of strings).',
          },
          {
            role: 'user',
            content: `Extract keywords from this feedback: "${feedbackText}"`,
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 300,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return this.fallbackKeywordExtraction(feedbackText, limit);
      }

      const parsed = JSON.parse(content);
      return {
        keywords:
          parsed.keywords?.slice(0, limit).map((k: any) => ({
            word: k.word || '',
            frequency: k.frequency || 1,
            relevance: k.relevance || 0.5,
          })) || [],
        topics: parsed.topics || [],
      };
    } catch (error) {
      console.error('Keyword extraction error:', error);
      return this.fallbackKeywordExtraction(feedbackText, limit);
    }
  }

  /**
   * Full feedback analysis
   */
  async analyzeFeedback(feedbackText: string): Promise<FeedbackAnalysis> {
    const [sentiment, keywords] = await Promise.all([
      this.analyzeSentiment(feedbackText),
      this.extractKeywords(feedbackText),
    ]);

    // Generate summary
    let summary = '';
    let actionable: string[] = [];

    if (this.openai) {
      try {
        const response = await this.openai.chat.completions.create({
          model: aiConfig.openai.model,
          messages: [
            {
              role: 'system',
              content:
                'You are a feedback analysis assistant. Provide a brief summary and actionable insights from user feedback.',
            },
            {
              role: 'user',
              content: `Analyze this feedback: "${feedbackText}"`,
            },
          ],
          max_tokens: 200,
          temperature: 0.5,
        });

        const content = response.choices[0]?.message?.content || '';
        const lines = content.split('\n').filter((l) => l.trim());
        summary = lines[0] || '';
        actionable = lines.slice(1).filter((l) => l.startsWith('-') || l.startsWith('•'));
      } catch (error) {
        console.error('Feedback summary error:', error);
        summary = feedbackText.substring(0, 100);
      }
    } else {
      summary = feedbackText.substring(0, 100);
    }

    return {
      sentiment,
      keywords,
      summary,
      actionable,
    };
  }

  /**
   * Batch analyze multiple feedback items
   */
  async analyzeBatch(feedbackTexts: string[]): Promise<FeedbackAnalysis[]> {
    const analyses = await Promise.all(
      feedbackTexts.map((text) => this.analyzeFeedback(text))
    );
    return analyses;
  }

  /**
   * Fallback sentiment analysis (simple keyword-based)
   */
  private fallbackSentimentAnalysis(text: string): SentimentAnalysis {
    const lowerText = text.toLowerCase();
    const positiveWords = ['good', 'great', 'love', 'amazing', 'awesome', 'excellent', 'perfect', 'nice', 'best'];
    const negativeWords = ['bad', 'terrible', 'hate', 'awful', 'worst', 'disappointing', 'poor', 'wrong'];

    let positive = 0;
    let negative = 0;

    positiveWords.forEach((word) => {
      if (lowerText.includes(word)) positive++;
    });

    negativeWords.forEach((word) => {
      if (lowerText.includes(word)) negative++;
    });

    const total = positive + negative;
    const neutral = total === 0 ? 1 : 0;

    return {
      positive: total > 0 ? positive / total : 0,
      negative: total > 0 ? negative / total : 0,
      neutral,
      overall: positive > negative ? 'positive' : negative > positive ? 'negative' : 'neutral',
      confidence: total > 0 ? 0.7 : 0.3,
    };
  }

  /**
   * Fallback keyword extraction (simple word frequency)
   */
  private fallbackKeywordExtraction(text: string, limit: number): KeywordExtraction {
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 3);

    const stopWords = new Set(['the', 'this', 'that', 'with', 'from', 'have', 'been', 'were', 'what', 'when', 'where', 'which', 'who', 'will', 'would', 'could', 'should']);

    const wordFreq = new Map<string, number>();
    words.forEach((word) => {
      if (!stopWords.has(word)) {
        wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
      }
    });

    const sorted = Array.from(wordFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    return {
      keywords: sorted.map(([word, frequency]) => ({
        word,
        frequency,
        relevance: frequency / words.length,
      })),
      topics: sorted.slice(0, 5).map(([word]) => word),
    };
  }

  /**
   * Check if service is available
   */
  isAvailable(): boolean {
    return this.openai !== null;
  }
}

export default new FeedbackService();

