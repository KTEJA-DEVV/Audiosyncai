import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not defined');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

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

export default openai;

