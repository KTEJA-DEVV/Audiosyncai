# AudioSync Project Structure

## Directory Overview

```
/audiosync
├── /client                    # React frontend application
│   ├── /src
│   │   ├── /components
│   │   │   ├── /ui            # Minimal UI components (Button, Card, Input)
│   │   │   ├── /producer      # Producer-specific components
│   │   │   ├── /user          # Listener/user components
│   │   │   ├── /shared        # Shared components (Layout)
│   │   │   └── /audio         # Audio components (Waveform, AudioPlayer)
│   │   ├── /pages             # Route pages
│   │   ├── /hooks             # Custom React hooks
│   │   ├── /context           # React contexts (Auth, Socket)
│   │   ├── /services          # API service layer
│   │   ├── /utils             # Utility functions
│   │   ├── /types             # TypeScript type definitions
│   │   └── /styles            # Global styles and CSS
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── /server                    # Express backend application
│   ├── /src
│   │   ├── /config            # Configuration (database, socket)
│   │   ├── /controllers       # Route controllers
│   │   ├── /middleware        # Express middleware
│   │   ├── /models            # Mongoose models
│   │   ├── /routes            # API routes
│   │   ├── /services          # Business logic services
│   │   ├── /utils             # Utility functions
│   │   ├── /types             # TypeScript type definitions
│   │   └── server.ts          # Entry point
│   ├── tsconfig.json
│   └── package.json
│
└── /shared                    # Shared code between client and server
    └── /types                 # Shared TypeScript types
```

## Key Files

### Client
- `src/main.tsx` - React entry point
- `src/App.tsx` - Main app component with providers
- `src/styles/index.css` - Global styles with Calm Tech theme
- `src/utils/motion.ts` - Framer Motion variants
- `src/context/AuthContext.tsx` - Authentication context
- `src/context/SocketContext.tsx` - Socket.IO context

### Server
- `src/server.ts` - Express server entry point
- `src/config/database.ts` - MongoDB connection
- `src/config/socket.ts` - Socket.IO setup
- `src/middleware/auth.ts` - JWT authentication middleware
- `src/middleware/errorHandler.ts` - Error handling middleware

### Models
- `server/src/models/User.ts` - User model
- `server/src/models/Sound.ts` - Sound/Audio model
- `server/src/models/Session.ts` - Session model
- `server/src/models/Vote.ts` - Vote model

### Services
- `server/src/services/cloudinary.ts` - Cloudinary file upload
- `server/src/services/openai.ts` - OpenAI API integration
- `server/src/services/deepgram.ts` - Deepgram transcription

## Design System

### Colors
- Background: `#0E1116`
- Surface: `#151A21`
- Accent: `#3ED6C2` (Teal Cyan)
- Text Primary: `#E6EAF0`
- Text Secondary: `#9AA4B2`

### Typography
- Primary: Inter
- Display: Satoshi (optional)
- Mono: JetBrains Mono

### Motion
- Fast: 0.15s
- Default: 0.2s
- Smooth: 0.25s
- Spring: Custom spring config

## Next Steps

1. Implement authentication routes (OAuth + JWT)
2. Create sound upload functionality
3. Build session management
4. Implement real-time voting with Socket.IO
5. Add AI insights integration
6. Create producer dashboard
7. Build listener interface

