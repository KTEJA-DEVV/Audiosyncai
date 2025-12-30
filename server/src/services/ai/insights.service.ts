import OpenAI from 'openai';
import aiConfig from '../../config/ai.config';
import { Session } from '../../models/Session.model';
import { Element } from '../../models/Element.model';
import { Vote } from '../../models/Vote.model';
import { Feedback } from '../../models/Feedback.model';

/**
 * AI Insights Service
 * Generates insights from voting patterns and feedback
 */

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

class InsightsService {
  private openai: OpenAI | null = null;

  constructor() {
    if (aiConfig.openai.apiKey) {
      this.openai = new OpenAI({
        apiKey: aiConfig.openai.apiKey,
      });
    } else {
      console.warn('OpenAI API key not configured. AI insights will be limited.');
    }
  }

  /**
   * Analyze voting patterns
   */
  async analyzeVotingPatterns(
    session: Session,
    elements: Element[],
    votes: Vote[]
  ): Promise<VotingInsight[]> {
    const insights: VotingInsight[] = [];

    // Calculate vote statistics
    const elementVotes = new Map<string, { up: number; down: number; total: number }>();
    votes.forEach((vote) => {
      const elementId = vote.elementId.toString();
      if (!elementVotes.has(elementId)) {
        elementVotes.set(elementId, { up: 0, down: 0, total: 0 });
      }
      const stats = elementVotes.get(elementId)!;
      if (vote.value > 0) stats.up++;
      else if (vote.value < 0) stats.down++;
      stats.total++;
    });

    // Identify trending elements
    const sortedElements = Array.from(elementVotes.entries())
      .map(([elementId, stats]) => ({
        elementId,
        ...stats,
        score: stats.up - stats.down,
        approvalRate: stats.total > 0 ? stats.up / stats.total : 0,
      }))
      .sort((a, b) => b.score - a.score);

    // Top performers
    const topElements = sortedElements.slice(0, 3);
    if (topElements.length > 0 && topElements[0].score > 0) {
      insights.push({
        type: 'trend',
        title: 'Top Performing Elements',
        description: `Elements with highest approval: ${topElements.map((e) => e.elementId).join(', ')}`,
        confidence: 0.9,
        elementIds: topElements.map((e) => e.elementId),
        priority: 'high',
      });
    }

    // Underperforming elements
    const bottomElements = sortedElements.slice(-3).reverse();
    if (bottomElements.length > 0 && bottomElements[0].score < 0) {
      insights.push({
        type: 'alert',
        title: 'Elements Needing Attention',
        description: `These elements have negative scores and may need adjustment`,
        confidence: 0.8,
        elementIds: bottomElements.map((e) => e.elementId),
        priority: 'medium',
      });
    }

    // Voting activity
    const totalVotes = votes.length;
    const uniqueVoters = new Set(votes.map((v) => v.userId.toString())).size;
    const avgVotesPerUser = uniqueVoters > 0 ? totalVotes / uniqueVoters : 0;

    if (avgVotesPerUser > 5) {
      insights.push({
        type: 'pattern',
        title: 'High Engagement',
        description: `Users are highly engaged with ${avgVotesPerUser.toFixed(1)} votes per user on average`,
        confidence: 0.85,
        priority: 'low',
      });
    }

    // Generate AI-powered insights if available
    if (this.openai && sortedElements.length > 0) {
      try {
        const aiInsight = await this.generateAIInsight(session, elements, votes);
        if (aiInsight) {
          insights.push(aiInsight);
        }
      } catch (error) {
        console.error('AI insight generation error:', error);
      }
    }

    return insights;
  }

  /**
   * Generate comprehensive session insights
   */
  async generateSessionInsights(
    session: Session,
    elements: Element[],
    votes: Vote[],
    feedback: Feedback[]
  ): Promise<SessionInsights> {
    const votingInsights = await this.analyzeVotingPatterns(session, elements, votes);

    // Analyze feedback
    const feedbackTexts = feedback.map((f) => f.content || '').filter((t) => t.length > 0);
    const feedbackSummary = feedbackTexts.length > 0
      ? await this.summarizeFeedback(feedbackTexts)
      : { summary: 'No feedback yet', topKeywords: [], sentiment: 'neutral' as const };

    // Generate recommendations
    const recommendations = await this.generateRecommendations(elements, votes, feedback);

    // Calculate trends
    const trends = this.calculateTrends(elements, votes);

    return {
      voting: votingInsights,
      feedback: feedbackSummary,
      recommendations,
      trends,
    };
  }

  /**
   * Generate AI-powered insight
   */
  private async generateAIInsight(
    session: Session,
    elements: Element[],
    votes: Vote[]
  ): Promise<VotingInsight | null> {
    if (!this.openai) return null;

    try {
      const voteSummary = votes.reduce(
        (acc, vote) => {
          const elementId = vote.elementId.toString();
          if (!acc[elementId]) {
            acc[elementId] = { up: 0, down: 0 };
          }
          if (vote.value > 0) acc[elementId].up++;
          else if (vote.value < 0) acc[elementId].down++;
          return acc;
        },
        {} as Record<string, { up: number; down: number }>
      );

      const prompt = `Analyze this music production session voting data and provide one key insight:

Session: ${session.title}
Elements: ${elements.map((e) => `${e.name} (${voteSummary[e._id.toString()]?.up || 0} up, ${voteSummary[e._id.toString()]?.down || 0} down)`).join(', ')}

Provide a concise insight (max 100 words) about voting patterns, trends, or recommendations.`;

      const response = await this.openai.chat.completions.create({
        model: aiConfig.openai.model,
        messages: [
          {
            role: 'system',
            content:
              'You are a music production assistant. Analyze voting patterns and provide actionable insights.',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 200,
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) return null;

      return {
        type: 'recommendation',
        title: 'AI Insight',
        description: content,
        confidence: 0.75,
        priority: 'medium',
      };
    } catch (error) {
      console.error('AI insight generation error:', error);
      return null;
    }
  }

  /**
   * Summarize feedback
   */
  private async summarizeFeedback(feedbackTexts: string[]): Promise<{
    summary: string;
    topKeywords: string[];
    sentiment: 'positive' | 'negative' | 'neutral';
  }> {
    if (!this.openai || feedbackTexts.length === 0) {
      return {
        summary: 'No feedback available',
        topKeywords: [],
        sentiment: 'neutral',
      };
    }

    try {
      const combinedFeedback = feedbackTexts.join(' | ');
      const response = await this.openai.chat.completions.create({
        model: aiConfig.openai.model,
        messages: [
          {
            role: 'system',
            content:
              'You are a feedback analysis assistant. Summarize user feedback and extract key topics.',
          },
          {
            role: 'user',
            content: `Summarize this feedback: ${combinedFeedback}`,
          },
        ],
        max_tokens: 150,
        temperature: 0.5,
      });

      const content = response.choices[0]?.message?.content || 'No summary available';
      return {
        summary: content,
        topKeywords: this.extractKeywordsSimple(combinedFeedback),
        sentiment: this.detectSentimentSimple(combinedFeedback),
      };
    } catch (error) {
      console.error('Feedback summarization error:', error);
      return {
        summary: feedbackTexts[0]?.substring(0, 100) || 'No summary available',
        topKeywords: [],
        sentiment: 'neutral',
      };
    }
  }

  /**
   * Generate recommendations
   */
  private async generateRecommendations(
    elements: Element[],
    votes: Vote[],
    feedback: Feedback[]
  ): Promise<Array<{ elementId: string; reason: string; priority: 'high' | 'medium' | 'low' }>> {
    const recommendations: Array<{ elementId: string; reason: string; priority: 'high' | 'medium' | 'low' }> = [];

    // Calculate element scores
    const elementScores = new Map<string, number>();
    votes.forEach((vote) => {
      const elementId = vote.elementId.toString();
      elementScores.set(elementId, (elementScores.get(elementId) || 0) + vote.value);
    });

    // Top 3 elements
    const sorted = Array.from(elementScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    sorted.forEach(([elementId, score], index) => {
      const element = elements.find((e) => e._id.toString() === elementId);
      if (element) {
        recommendations.push({
          elementId,
          reason: `High approval rating (${score} net votes)`,
          priority: index === 0 ? 'high' : 'medium',
        });
      }
    });

    return recommendations;
  }

  /**
   * Calculate trends
   */
  private calculateTrends(elements: Element[], votes: Vote[]): Array<{
    metric: string;
    value: number;
    change: number;
    direction: 'up' | 'down' | 'stable';
  }> {
    const totalVotes = votes.length;
    const uniqueVoters = new Set(votes.map((v) => v.userId.toString())).size;
    const avgVoteValue = votes.length > 0
      ? votes.reduce((sum, v) => sum + v.value, 0) / votes.length
      : 0;

    return [
      {
        metric: 'Total Votes',
        value: totalVotes,
        change: 0, // Would need historical data for real change
        direction: 'stable',
      },
      {
        metric: 'Unique Voters',
        value: uniqueVoters,
        change: 0,
        direction: 'stable',
      },
      {
        metric: 'Average Vote',
        value: avgVoteValue,
        change: 0,
        direction: avgVoteValue > 0 ? 'up' : avgVoteValue < 0 ? 'down' : 'stable',
      },
    ];
  }

  /**
   * Simple keyword extraction
   */
  private extractKeywordsSimple(text: string): string[] {
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 4);

    const wordFreq = new Map<string, number>();
    words.forEach((word) => {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    });

    return Array.from(wordFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);
  }

  /**
   * Simple sentiment detection
   */
  private detectSentimentSimple(text: string): 'positive' | 'negative' | 'neutral' {
    const lowerText = text.toLowerCase();
    const positiveWords = ['good', 'great', 'love', 'amazing', 'awesome', 'excellent', 'perfect'];
    const negativeWords = ['bad', 'terrible', 'hate', 'awful', 'worst', 'disappointing'];

    let positive = 0;
    let negative = 0;

    positiveWords.forEach((word) => {
      if (lowerText.includes(word)) positive++;
    });

    negativeWords.forEach((word) => {
      if (lowerText.includes(word)) negative++;
    });

    if (positive > negative) return 'positive';
    if (negative > positive) return 'negative';
    return 'neutral';
  }

  /**
   * Check if service is available
   */
  isAvailable(): boolean {
    return this.openai !== null;
  }
}

export default new InsightsService();

