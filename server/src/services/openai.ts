import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not defined');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface OpenAIInsight {
  type: 'recommendation' | 'alert' | 'info';
  title: string;
  description: string;
  confidence?: number;
}

export interface AIRecommendation {
  elementId: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
}

export const generateInsight = async (
  prompt: string,
  context?: string
): Promise<string> => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content:
            'You are a music production assistant for AudioSync, a collaborative music creation platform. Provide concise, helpful insights about music production, sound design, and creative suggestions.',
        },
        ...(context
          ? [{ role: 'user', content: `Context: ${context}` }]
          : []),
        { role: 'user', content: prompt },
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || 'No response generated';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
};

export const generateRecommendations = async (
  sessionData: {
    elements: Array<{ id: string; name: string; votes: number }>;
    feedback: string[];
  }
): Promise<AIRecommendation[]> => {
  try {
    const prompt = `Based on the following session data, provide 3-5 recommendations for which elements to use:
    
Elements: ${JSON.stringify(sessionData.elements)}
Feedback: ${sessionData.feedback.join(', ')}

Return recommendations as JSON array with elementId, reason, and priority (high/medium/low).`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content:
            'You are a music production assistant. Analyze voting patterns and feedback to recommend the best elements for a song.',
        },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 1000,
      temperature: 0.5,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return [];

    const parsed = JSON.parse(content);
    return parsed.recommendations || [];
  } catch (error) {
    console.error('OpenAI recommendations error:', error);
    return [];
  }
};

export default openai;
