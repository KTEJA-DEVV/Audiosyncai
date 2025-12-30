/**
 * Client Configuration
 * Centralized environment variable loading and validation
 */

interface ClientConfig {
  apiUrl: string;
  socketUrl: string;
  googleClientId: string | null;
  nodeEnv: 'development' | 'production' | 'test';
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
 * Get optional environment variable
 */
const getOptionalOrNull = (name: string): string | null => {
  const value = import.meta.env[name];
  return value && value.trim() !== '' ? value : null;
};

/**
 * Load and validate client configuration
 */
const loadConfig = (): ClientConfig => {
  const config: ClientConfig = {
    // API URL (required)
    apiUrl: validateRequired('VITE_API_URL', import.meta.env.VITE_API_URL),

    // Socket URL (required, defaults to API URL)
    socketUrl: import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000',

    // Google OAuth (optional)
    googleClientId: getOptionalOrNull('VITE_GOOGLE_CLIENT_ID'),

    // Environment
    nodeEnv: (import.meta.env.MODE as 'development' | 'production' | 'test') || 'development',
  };

  return config;
};

/**
 * Log configuration status
 */
const logConfigStatus = (config: ClientConfig): void => {
  if (import.meta.env.MODE === 'development') {
    console.log('📋 Client Configuration:');
    console.log(`   Environment: ${config.nodeEnv}`);
    console.log(`   API URL: ${config.apiUrl}`);
    console.log(`   Socket URL: ${config.socketUrl}`);
    console.log(`   Google OAuth: ${config.googleClientId ? '✅ Enabled' : '⚠️  Disabled (optional)'}`);
  }
};

// Load configuration
let clientConfig: ClientConfig;

try {
  clientConfig = loadConfig();
  logConfigStatus(clientConfig);
} catch (error: any) {
  console.error('❌ Configuration Error:', error.message);
  console.error('\n📝 Please check your .env file and ensure all required variables are set.');
  console.error('   See client/env.example for all required variables.\n');
  // In development, we can continue with defaults, but warn
  if (import.meta.env.MODE === 'development') {
    console.warn('⚠️  Continuing with default values...');
    clientConfig = {
      apiUrl: 'http://localhost:5000/api',
      socketUrl: 'http://localhost:5000',
      googleClientId: null,
      nodeEnv: 'development',
    };
  } else {
    throw error;
  }
}

export default clientConfig;
export { ClientConfig };

