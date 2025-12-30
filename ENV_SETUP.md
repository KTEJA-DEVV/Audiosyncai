# Environment Variables Setup

This document explains how to set up environment variables for the AudioSync project.

## Client Environment Variables

Create a `.env` file in the `client/` directory with the following variables:

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000

# OAuth Providers
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
VITE_GITHUB_CLIENT_ID=your_github_client_id_here
VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id_here

# Feature Flags (optional)
VITE_ENABLE_PWA=true
VITE_ENABLE_ANALYTICS=false

# Environment
VITE_NODE_ENV=development
```

## Server Environment Variables

Create a `.env` file in the `server/` directory with the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/audiosync
MONGODB_URI_PROD=mongodb+srv://username:password@cluster.mongodb.net/audiosync?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_token_secret_change_this
JWT_REFRESH_EXPIRES_IN=30d

# OAuth Providers
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback

SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_CALLBACK_URL=http://localhost:5000/api/auth/spotify/callback

# AI Services
OPENAI_API_KEY=your_openai_api_key
DEEPGRAM_API_KEY=your_deepgram_api_key

# Cloud Storage (Cloudinary)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# CORS
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Socket.IO
SOCKET_IO_CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Session Configuration
SESSION_SECRET=your_session_secret_change_this
SESSION_MAX_AGE=86400000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=10485760
ALLOWED_AUDIO_TYPES=audio/mpeg,audio/wav,audio/ogg,audio/mp4
```

## Setup Instructions

1. **Copy the example files:**
   - Copy `client/.env.example` to `client/.env`
   - Copy `server/.env.example` to `server/.env`

2. **Fill in your values:**
   - Replace all placeholder values with your actual API keys and configuration
   - Never commit `.env` files to version control (they're in `.gitignore`)

3. **Generate secure secrets:**
   - Use a secure random string generator for `JWT_SECRET` and `SESSION_SECRET`
   - Minimum 32 characters recommended

4. **OAuth Setup:**
   - Create OAuth apps in Google, GitHub, and Spotify developer consoles
   - Set callback URLs to match your development/production URLs

5. **AI Services:**
   - Get API keys from OpenAI and Deepgram
   - Add them to your `.env` file

## Security Notes

- Never commit `.env` files
- Use different secrets for development and production
- Rotate secrets regularly in production
- Use environment-specific values for different deployments

