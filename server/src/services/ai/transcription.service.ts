import { createClient } from '@deepgram/sdk';
import aiConfig from '../../config/ai.config';

/**
 * Deepgram Transcription Service
 * Handles audio transcription for voice feedback
 */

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

class TranscriptionService {
  private client: ReturnType<typeof createClient> | null = null;

  constructor() {
    if (aiConfig.deepgram.apiKey) {
      this.client = createClient(aiConfig.deepgram.apiKey);
    } else {
      console.warn('Deepgram API key not configured. Transcription will be disabled.');
    }
  }

  /**
   * Transcribe audio file from URL
   */
  async transcribeFromUrl(audioUrl: string): Promise<TranscriptionResult> {
    if (!this.client) {
      throw new Error('Deepgram client not initialized. Please configure DEEPGRAM_API_KEY.');
    }

    try {
      const response = await this.client.listen.prerecorded.transcribeUrl(
        audioUrl,
        {
          model: aiConfig.deepgram.model,
          language: aiConfig.deepgram.language,
          punctuate: true,
          diarize: false,
          smart_format: true,
        }
      );

      const result = response.result;
      const alternative = result.results?.channels?.[0]?.alternatives?.[0];

      if (!alternative) {
        throw new Error('No transcription result found');
      }

      return {
        text: alternative.transcript || '',
        confidence: alternative.confidence || 0,
        words:
          alternative.words?.map((w: any) => ({
            word: w.word || '',
            start: w.start || 0,
            end: w.end || 0,
            confidence: w.confidence || 0,
          })) || [],
        duration: result.metadata?.duration || 0,
      };
    } catch (error: any) {
      console.error('Deepgram transcription error:', error);
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }

  /**
   * Transcribe audio buffer
   */
  async transcribeFromBuffer(audioBuffer: Buffer, mimetype: string = 'audio/wav'): Promise<TranscriptionResult> {
    if (!this.client) {
      throw new Error('Deepgram client not initialized. Please configure DEEPGRAM_API_KEY.');
    }

    try {
      const response = await this.client.listen.prerecorded.transcribeFile(
        audioBuffer,
        {
          model: aiConfig.deepgram.model,
          language: aiConfig.deepgram.language,
          punctuate: true,
          diarize: false,
          smart_format: true,
        }
      );

      const result = response.result;
      const alternative = result.results?.channels?.[0]?.alternatives?.[0];

      if (!alternative) {
        throw new Error('No transcription result found');
      }

      return {
        text: alternative.transcript || '',
        confidence: alternative.confidence || 0,
        words:
          alternative.words?.map((w: any) => ({
            word: w.word || '',
            start: w.start || 0,
            end: w.end || 0,
            confidence: w.confidence || 0,
          })) || [],
        duration: result.metadata?.duration || 0,
      };
    } catch (error: any) {
      console.error('Deepgram transcription error:', error);
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }

  /**
   * Check if service is available
   */
  isAvailable(): boolean {
    return this.client !== null;
  }
}

export default new TranscriptionService();

