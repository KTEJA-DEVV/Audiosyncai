# AudioSync Setup Guide

## Prerequisites

- **Node.js** 18+ (recommended: use nvm or fnm)
- **MongoDB** (local installation or MongoDB Atlas)
- **npm** or **yarn** package manager

## Initial Setup

### 1. Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Variables

#### Server Environment (.env)

Create `server/.env` file with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/audiosync

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# OAuth - Google
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# OAuth - GitHub
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback

# OAuth - Spotify
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_CALLBACK_URL=http://localhost:5000/api/auth/spotify/callback

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# Deepgram
DEEPGRAM_API_KEY=your-deepgram-api-key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Socket.IO
SOCKET_CORS_ORIGIN=http://localhost:5173
```

#### Client Environment (.env)

Create `client/.env` file:

```env
# API URL
VITE_API_URL=http://localhost:5000/api

# Socket.IO URL
VITE_SOCKET_URL=http://localhost:5000

# OAuth - Google
VITE_GOOGLE_CLIENT_ID=your-google-client-id

# OAuth - GitHub
VITE_GITHUB_CLIENT_ID=your-github-client-id

# OAuth - Spotify
VITE_SPOTIFY_CLIENT_ID=your-spotify-client-id
```

### 3. MongoDB Setup

#### Local MongoDB

1. Install MongoDB locally or use Docker:
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. Update `MONGODB_URI` in `server/.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/audiosync
   ```

#### MongoDB Atlas (Cloud)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Get your connection string
3. Update `MONGODB_URI` in `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/audiosync
   ```

### 4. OAuth Setup

#### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Copy Client ID and Secret to `.env`

#### GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Create a new OAuth App
3. Set Authorization callback URL: `http://localhost:5000/api/auth/github/callback`
4. Copy Client ID and Secret to `.env`

#### Spotify OAuth

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add redirect URI: `http://localhost:5000/api/auth/spotify/callback`
4. Copy Client ID and Secret to `.env`

### 5. Cloudinary Setup

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Get your Cloud Name, API Key, and API Secret from the dashboard
3. Add them to `server/.env`

### 6. API Keys

#### OpenAI

1. Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Add to `server/.env`

#### Deepgram

1. Sign up at [Deepgram](https://www.deepgram.com/)
2. Get API key from dashboard
3. Add to `server/.env`

## Running the Application

### Development Mode

Open two terminal windows:

**Terminal 1 - Server:**
```bash
cd server
npm run dev
```

**Terminal 2 - Client:**
```bash
cd client
npm run dev
```

- Server will run on: `http://localhost:5000`
- Client will run on: `http://localhost:5173`

### Production Build

**Server:**
```bash
cd server
npm run build
npm start
```

**Client:**
```bash
cd client
npm run build
npm run preview
```

## Verification

1. **Server Health Check:**
   - Visit: `http://localhost:5000/api/health`
   - Should return: `{ "success": true, "message": "AudioSync API is running" }`

2. **Client:**
   - Visit: `http://localhost:5173`
   - Should see the AudioSync homepage

3. **MongoDB Connection:**
   - Check server console for: `✅ MongoDB connected successfully`

4. **Socket.IO:**
   - Check server console for: `✅ Socket.IO initialized`
   - Check client console for: `🔌 Socket connected`

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running
- Check `MONGODB_URI` is correct
- For Atlas, ensure IP is whitelisted

### Port Already in Use

- Change `PORT` in `server/.env`
- Update `VITE_API_URL` in `client/.env` accordingly

### CORS Errors

- Ensure `FRONTEND_URL` in server `.env` matches client URL
- Check `SOCKET_CORS_ORIGIN` matches client URL

### TypeScript Errors

- Run `npm run type-check` in both client and server
- Ensure all dependencies are installed

## Next Steps

1. Implement authentication routes
2. Set up file upload functionality
3. Create real-time voting system
4. Integrate AI services
5. Build producer and listener interfaces

