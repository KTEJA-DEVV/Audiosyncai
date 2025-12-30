# AudioSync API Documentation

Base URL: `http://localhost:5000/api` (development) or `https://api.audiosync.app/api` (production)

## Authentication

Most endpoints require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Auth Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "string",
      "username": "string",
      "email": "string"
    },
    "accessToken": "string"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "string",
      "username": "string",
      "email": "string"
    },
    "accessToken": "string"
  }
}
```

#### Refresh Token
```http
POST /api/auth/refresh
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "string"
  }
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

## Sessions

### Create Session
```http
POST /api/sessions
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "string",
  "description": "string (optional)",
  "elements": ["string[] (optional)"],
  "settings": {
    "allowVoting": true,
    "allowComments": true,
    "maxElements": 10
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "string",
      "title": "string",
      "inviteCode": "string",
      "isLive": false,
      "createdAt": "string"
    }
  }
}
```

### List Sessions
```http
GET /api/sessions?page=1&limit=20&filter=all
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `filter` (string: 'all' | 'active' | 'ended')

**Response:**
```json
{
  "success": true,
  "data": {
    "sessions": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "pages": 5
    }
  }
}
```

### Get Session
```http
GET /api/sessions/:sessionId
Authorization: Bearer <token>
```

### Get Session by Invite Code
```http
GET /api/sessions/invite/:inviteCode
```

### Update Session
```http
PATCH /api/sessions/:sessionId
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "string (optional)",
  "description": "string (optional)"
}
```

### Start Session
```http
POST /api/sessions/:sessionId/start
Authorization: Bearer <token>
```

### Pause Session
```http
POST /api/sessions/:sessionId/pause
Authorization: Bearer <token>
```

### Resume Session
```http
POST /api/sessions/:sessionId/resume
Authorization: Bearer <token>
```

### End Session
```http
POST /api/sessions/:sessionId/end
Authorization: Bearer <token>
```

### Delete Session
```http
DELETE /api/sessions/:sessionId
Authorization: Bearer <token>
```

## Songs

### Create Song
```http
POST /api/songs
Authorization: Bearer <token>
Content-Type: application/json

{
  "sessionId": "string (optional)",
  "title": "string",
  "description": "string (optional)",
  "elementIds": ["string"],
  "audioUrl": "string (optional)",
  "waveform": [number[] (optional)],
  "duration": number (optional),
  "metadata": {
    "bpm": number (optional),
    "key": "string (optional)",
    "genre": "string (optional)",
    "tags": ["string[] (optional)"]
  }
}
```

### List Songs
```http
GET /api/songs?page=1&limit=20&sortBy=newest
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number)
- `limit` (number)
- `sortBy` ('newest' | 'oldest' | 'votes' | 'plays')

### Get Song
```http
GET /api/songs/:songId
```

### Update Song
```http
PATCH /api/songs/:songId
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "string (optional)",
  "description": "string (optional)",
  "metadata": {...},
  "isPublic": boolean (optional)
}
```

### Delete Song
```http
DELETE /api/songs/:songId
Authorization: Bearer <token>
```

### Search Songs
```http
GET /api/songs/search?q=query&page=1&limit=20&genre=electronic
```

## Stats

### Get Dashboard Stats
```http
GET /api/stats/dashboard
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSessions": 10,
    "activeSessions": 2,
    "totalSongs": 25,
    "totalVotes": 1500,
    "totalParticipants": 120
  }
}
```

## AI

### Transcribe Audio
```http
POST /api/ai/transcribe
Authorization: Bearer <token>
Content-Type: application/json

{
  "audioUrl": "string"
}
```

### Analyze Feedback
```http
POST /api/ai/analyze-feedback
Authorization: Bearer <token>
Content-Type: application/json

{
  "feedbackText": "string"
}
```

### Get Session Insights
```http
GET /api/ai/insights/:sessionId
Authorization: Bearer <token>
```

### Get Voting Patterns
```http
GET /api/ai/voting-patterns/:sessionId
Authorization: Bearer <token>
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "stack": "Error stack (development only)"
  }
}
```

**Status Codes:**
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

## Rate Limiting

- Login/Register: 5 requests per 15 minutes per IP
- API endpoints: 100 requests per 15 minutes per user
- OAuth callbacks: 10 requests per hour per IP

## WebSocket Events

### Client → Server

- `join_session` - Join a session room
- `leave_session` - Leave a session room
- `cast_vote` - Cast a vote on an element
- `submit_feedback` - Submit text/voice feedback
- `update_element_status` - Update element status (producer only)
- `change_session_status` - Change session status (producer only)
- `save_song` - Save a song from session (producer only)

### Server → Client

- `session_state` - Full session state update
- `user_joined` - User joined session
- `user_left` - User left session
- `vote_update` - Single vote update
- `votes_batch_update` - Batch vote statistics
- `element_added` - Element added to session
- `element_updated` - Element updated
- `element_removed` - Element removed
- `session_status_changed` - Session status changed
- `new_feedback` - New feedback received
- `ai_insight` - AI-generated insight
- `song_saved` - Song saved from session

