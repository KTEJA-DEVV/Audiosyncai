/**
 * AI Configuration
 * Centralized configuration for all AI services
 */

export interface AIConfig {
  openai: {
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
  };
  deepgram: {
    apiKey: string;
    model: string;
    language: string;
  };
  processing: {
    batchSize: number;
    delayMs: number;
    retryAttempts: number;
  };
}

const config: AIConfig = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4',
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '1000', 10),
    temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
  },
  deepgram: {
    apiKey: process.env.DEEPGRAM_API_KEY || '',
    model: process.env.DEEPGRAM_MODEL || 'nova-2',
    language: process.env.DEEPGRAM_LANGUAGE || 'en-US',
  },
  processing: {
    batchSize: parseInt(process.env.AI_BATCH_SIZE || '10', 10),
    delayMs: parseInt(process.env.AI_DELAY_MS || '1000', 10),
    retryAttempts: parseInt(process.env.AI_RETRY_ATTEMPTS || '3', 10),
  },
};

export default config;

