# AudioSync

A collaborative music creation platform where producers upload sounds and audiences vote in real-time to shape songs together.

## Tech Stack

- **Frontend**: React 18 with Vite, TypeScript
- **Backend**: Node.js with Express.js, TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + OAuth 2.0 (Google, GitHub, Spotify)
- **Real-time**: Socket.IO
- **Styling**: Tailwind CSS + Framer Motion
- **Icons**: Lucide React
- **File Storage**: Cloudinary
- **AI Services**: OpenAI API, Deepgram

## Design Philosophy

**Calm Tech, Audio-First Minimalism**

The UI should feel invisible while the user interacts. We reduce cognitive load, prioritize clarity, and avoid visual noise. The interface disappears, keeping the music and conversation in focus.

## Project Structure

```
/audiosync
├── /client          # React frontend
├── /server          # Express backend
└── /shared          # Shared types
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

3. Set up environment variables:

```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your configuration

# Client
cp client/.env.example client/.env
# Edit client/.env with your configuration
```

4. Start the development servers:

```bash
# Terminal 1 - Server
cd server
npm run dev

# Terminal 2 - Client
cd client
npm run dev
```

The server will run on `http://localhost:5000` and the client on `http://localhost:5173`.

## Development

- **Server**: `npm run dev` (uses tsx for hot reload)
- **Client**: `npm run dev` (Vite dev server)
- **Type checking**: `npm run type-check` (both client and server)

## Build

```bash
# Server
cd server
npm run build
npm start

# Client
cd client
npm run build
npm run preview
```

## License

ISC

