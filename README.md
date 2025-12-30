# AudioSync

A collaborative music creation platform where producers upload sounds and audiences vote in real-time to shape songs together.

## 🎵 Features

- **Real-time Collaboration**: Live voting and feedback via WebSocket
- **Audio Upload & Processing**: Upload sounds, generate waveforms, detect BPM/key
- **AI-Powered Insights**: Sentiment analysis, keyword extraction, voting pattern analysis
- **Session Management**: Create, manage, and save sessions as songs
- **Mobile-First PWA**: Installable app with offline support
- **Calm Tech Design**: Minimal, audio-first interface

## 🛠 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: MongoDB + Mongoose
- **Real-time**: Socket.IO
- **Authentication**: JWT + OAuth 2.0 (Google, GitHub, Spotify)
- **Styling**: Tailwind CSS + Framer Motion
- **File Storage**: Cloudinary
- **AI Services**: OpenAI API, Deepgram
- **Testing**: Jest (server), Vitest (client)

## 📋 Prerequisites

- Node.js 18+
- MongoDB 7.0+ (local or cloud)
- npm or yarn
- Docker & Docker Compose (optional, for containerized deployment)

## 🚀 Quick Start

### Option 1: Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/AudioSync.git
   cd AudioSync
   ```

2. **Install dependencies**
   ```bash
   # Server
   cd server
   npm install
   
   # Client
   cd ../client
   npm install
   ```

3. **Set up environment variables**
   
   **Server** (`server/.env`):
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/audiosync
   JWT_SECRET=your-jwt-secret
   JWT_REFRESH_SECRET=your-refresh-secret
   OPENAI_API_KEY=your-openai-key
   DEEPGRAM_API_KEY=your-deepgram-key
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GITHUB_CLIENT_ID=your-github-client-id
   GITHUB_CLIENT_SECRET=your-github-client-secret
   SPOTIFY_CLIENT_ID=your-spotify-client-id
   SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
   FRONTEND_URL=http://localhost:5173
   ```

   **Client** (`client/.env`):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Start MongoDB** (if running locally)
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   
   # Or use MongoDB Atlas (cloud)
   ```

5. **Start development servers**
   ```bash
   # Terminal 1 - Server
   cd server
   npm run dev
   
   # Terminal 2 - Client
   cd client
   npm run dev
   ```

   Server: `http://localhost:5000`  
   Client: `http://localhost:5173`

### Option 2: Docker Compose

1. **Create `.env` file in root**
   ```env
   MONGO_USERNAME=admin
   MONGO_PASSWORD=password
   MONGO_DATABASE=audiosync
   JWT_SECRET=your-jwt-secret
   JWT_REFRESH_SECRET=your-refresh-secret
   # ... (add all other environment variables)
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **View logs**
   ```bash
   docker-compose logs -f
   ```

## 📁 Project Structure

```
AUDIOSYNC/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom hooks
│   │   ├── services/       # API services
│   │   ├── context/        # React contexts
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # Styles and tokens
│   ├── public/             # Static assets
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utility functions
│   │   └── jobs/           # Background jobs
│   └── package.json
├── docker-compose.yml      # Docker Compose config
├── .github/workflows/      # CI/CD workflows
└── README.md
```

## 🧪 Testing

### Server Tests
```bash
cd server
npm test              # Run tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

### Client Tests
```bash
cd client
npm test              # Run tests
npm run test:ui       # UI mode
npm run test:coverage # Coverage report
```

## 🏗 Build for Production

### Server
```bash
cd server
npm run build
npm start
```

### Client
```bash
cd client
npm run build
npm run preview
```

## 🐳 Docker Deployment

### Build Images
```bash
# Server
docker build -t audiosync-server ./server

# Client
docker build -t audiosync-client ./client
```

### Run with Docker Compose
```bash
docker-compose up -d
```

## 🚢 Production Deployment

### Environment Variables

Set all required environment variables in your production environment:

- **Server**: MongoDB URI, JWT secrets, API keys, OAuth credentials
- **Client**: API URL

### Deployment Options

1. **Traditional VPS/Cloud**
   - Deploy server as Node.js process (PM2 recommended)
   - Serve client via Nginx
   - Use MongoDB Atlas or self-hosted MongoDB

2. **Docker**
   - Use provided Dockerfiles
   - Deploy with Docker Compose or Kubernetes

3. **Platform as a Service**
   - **Server**: Heroku, Railway, Render, Fly.io
   - **Client**: Vercel, Netlify, Cloudflare Pages
   - **Database**: MongoDB Atlas

### CI/CD

GitHub Actions workflows are configured for:
- Automated testing on push/PR
- Docker image building
- Deployment (configure secrets in GitHub)

## 📚 API Documentation

See [API.md](./API.md) for complete API documentation.

## 🎨 Design Philosophy

**Calm Tech, Audio-First Minimalism**

- Minimal visual noise
- Text-first interface
- Subtle animations (200ms max)
- Muted color palette
- Adequate whitespace
- Accessible (WCAG AA)

## 🔒 Security

- JWT authentication with refresh tokens
- Rate limiting on sensitive endpoints
- CSRF protection for OAuth flows
- Secure httpOnly cookies
- Input validation and sanitization
- Helmet.js security headers

## 📝 Environment Variables

See `.env.example` files in `server/` and `client/` directories for all required variables.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

ISC

## 🆘 Support

For issues and questions:
- Open an issue on GitHub
- Check [API.md](./API.md) for API documentation
- Review environment setup in `.env.example` files

## 🗺 Roadmap

- [ ] Audio mixing/rendering service
- [ ] Advanced AI features
- [ ] Social features (follow, share)
- [ ] Mobile apps (React Native)
- [ ] Analytics dashboard
- [ ] Export to streaming platforms
