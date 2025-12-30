/**
 * Server Configuration
 * Centralized environment variable loading and validation
 */

interface ServerConfig {
  // Server
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  frontendUrl: string;
  socketCorsOrigin: string;

  // Database
  mongodbUri: string;

  // JWT
  jwtSecret: string;
  jwtRefreshSecret: string;
  jwtExpiresIn: string;
  jwtRefreshExpiresIn: string;

  // Cloudinary
  cloudinary: {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
  };

  // OpenAI (optional)
  openai: {
    apiKey: string | null;
    model: string;
    maxTokens: number;
    temperature: number;
  };

  // Deepgram (optional)
  deepgram: {
    apiKey: string | null;
    model: string;
    language: string;
  };

  // OAuth (optional)
  oauth: {
    google: {
      clientId: string | null;
      clientSecret: string | null;
      callbackUrl: string;
    };
    github: {
      clientId: string | null;
      clientSecret: string | null;
      callbackUrl: string;
    };
    spotify: {
      clientId: string | null;
      clientSecret: string | null;
      callbackUrl: string;
    };
  };

  // Rate Limiting
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };

  // AI Processing
  ai: {
    batchSize: number;
    delayMs: number;
    retryAttempts: number;
  };
}

/**
 * Validate required environment variables
 */
const validateRequired = (name: string, value: string | undefined): string => {
  if (!value || value.trim() === '') {
    throw new Error(`Required environment variable ${name} is missing or empty`);
  }
  return value;
};

/**
 * Get optional environment variable with default
 */
const getOptional = (name: string, defaultValue: string): string => {
  return process.env[name] || defaultValue;
};

/**
 * Get optional environment variable
 */
const getOptionalOrNull = (name: string): string | null => {
  const value = process.env[name];
  return value && value.trim() !== '' ? value : null;
};

/**
 * Load and validate server configuration
 */
const loadConfig = (): ServerConfig => {
  const config: ServerConfig = {
    // Server
    port: parseInt(getOptional('PORT', '5000'), 10),
    nodeEnv: (process.env.NODE_ENV as 'development' | 'production' | 'test') || 'development',
    frontendUrl: getOptional('FRONTEND_URL', 'http://localhost:5173'),
    socketCorsOrigin: getOptional('SOCKET_CORS_ORIGIN', 'http://localhost:5173'),

    // Database (required)
    mongodbUri: validateRequired('MONGODB_URI', process.env.MONGODB_URI),

    // JWT (required)
    jwtSecret: validateRequired('JWT_SECRET', process.env.JWT_SECRET),
    jwtRefreshSecret: validateRequired('JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET),
    jwtExpiresIn: getOptional('JWT_EXPIRES_IN', '15m'),
    jwtRefreshExpiresIn: getOptional('JWT_REFRESH_EXPIRES_IN', '7d'),

    // Cloudinary (required)
    cloudinary: {
      cloudName: validateRequired('CLOUDINARY_CLOUD_NAME', process.env.CLOUDINARY_CLOUD_NAME),
      apiKey: validateRequired('CLOUDINARY_API_KEY', process.env.CLOUDINARY_API_KEY),
      apiSecret: validateRequired('CLOUDINARY_API_SECRET', process.env.CLOUDINARY_API_SECRET),
    },

    // OpenAI (optional)
    openai: {
      apiKey: getOptionalOrNull('OPENAI_API_KEY'),
      model: getOptional('OPENAI_MODEL', 'gpt-4'),
      maxTokens: parseInt(getOptional('OPENAI_MAX_TOKENS', '1000'), 10),
      temperature: parseFloat(getOptional('OPENAI_TEMPERATURE', '0.7')),
    },

    // Deepgram (optional)
    deepgram: {
      apiKey: getOptionalOrNull('DEEPGRAM_API_KEY'),
      model: getOptional('DEEPGRAM_MODEL', 'nova-2'),
      language: getOptional('DEEPGRAM_LANGUAGE', 'en-US'),
    },

    // OAuth (optional)
    oauth: {
      google: {
        clientId: getOptionalOrNull('GOOGLE_CLIENT_ID'),
        clientSecret: getOptionalOrNull('GOOGLE_CLIENT_SECRET'),
        callbackUrl: getOptional('GOOGLE_CALLBACK_URL', 'http://localhost:5000/api/auth/google/callback'),
      },
      github: {
        clientId: getOptionalOrNull('GITHUB_CLIENT_ID'),
        clientSecret: getOptionalOrNull('GITHUB_CLIENT_SECRET'),
        callbackUrl: getOptional('GITHUB_CALLBACK_URL', 'http://localhost:5000/api/auth/github/callback'),
      },
      spotify: {
        clientId: getOptionalOrNull('SPOTIFY_CLIENT_ID'),
        clientSecret: getOptionalOrNull('SPOTIFY_CLIENT_SECRET'),
        callbackUrl: getOptional('SPOTIFY_CALLBACK_URL', 'http://localhost:5000/api/auth/spotify/callback'),
      },
    },

    // Rate Limiting
    rateLimit: {
      windowMs: parseInt(getOptional('RATE_LIMIT_WINDOW_MS', '900000'), 10),
      maxRequests: parseInt(getOptional('RATE_LIMIT_MAX_REQUESTS', '100'), 10),
    },

    // AI Processing
    ai: {
      batchSize: parseInt(getOptional('AI_BATCH_SIZE', '10'), 10),
      delayMs: parseInt(getOptional('AI_DELAY_MS', '1000'), 10),
      retryAttempts: parseInt(getOptional('AI_RETRY_ATTEMPTS', '3'), 10),
    },
  };

  return config;
};

/**
 * Log configuration status
 */
const logConfigStatus = (config: ServerConfig): void => {
  console.log('📋 Server Configuration:');
  console.log(`   Environment: ${config.nodeEnv}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   Frontend URL: ${config.frontendUrl}`);
  console.log(`   MongoDB: ${config.mongodbUri.replace(/\/\/.*@/, '//***:***@')}`); // Hide credentials
  console.log(`   JWT: Configured`);
  console.log(`   Cloudinary: ${config.cloudinary.cloudName ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   OpenAI: ${config.openai.apiKey ? '✅ Enabled' : '⚠️  Disabled (optional)'}`);
  console.log(`   Deepgram: ${config.deepgram.apiKey ? '✅ Enabled' : '⚠️  Disabled (optional)'}`);
  console.log(`   Google OAuth: ${config.oauth.google.clientId ? '✅ Enabled' : '⚠️  Disabled (optional)'}`);
  console.log(`   GitHub OAuth: ${config.oauth.github.clientId ? '✅ Enabled' : '⚠️  Disabled (optional)'}`);
  console.log(`   Spotify OAuth: ${config.oauth.spotify.clientId ? '✅ Enabled' : '⚠️  Disabled (optional)'}`);
};

// Load configuration
let serverConfig: ServerConfig;

try {
  serverConfig = loadConfig();
  logConfigStatus(serverConfig);
} catch (error: any) {
  console.error('❌ Configuration Error:', error.message);
  console.error('\n📝 Please check your .env file and ensure all required variables are set.');
  console.error('   See server/env.example for all required variables.\n');
  process.exit(1);
}

export default serverConfig;
export { ServerConfig };

