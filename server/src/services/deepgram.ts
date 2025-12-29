import { createClient } from '@deepgram/sdk';

if (!process.env.DEEPGRAM_API_KEY) {
  throw new Error('DEEPGRAM_API_KEY is not defined');
}

const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

export const transcribeAudio = async (
  audioUrl: string
): Promise<string> => {
  try {
    const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
      audioUrl,
      {
        model: 'nova-2',
        language: 'en',
        punctuate: true,
        paragraphs: true,
      }
    );

    if (error) {
      throw error;
    }

    return result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
  } catch (error) {
    console.error('Deepgram API error:', error);
    throw error;
  }
};

export default deepgram;

