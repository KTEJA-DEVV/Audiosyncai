# AudioSync Mongoose Models

Complete Mongoose models with TypeScript interfaces, middleware, methods, and indexes.

## Models Overview

### 1. **User.model.ts**
User accounts with authentication and preferences.

**Features:**
- Email/username authentication
- OAuth support (Google, GitHub, Spotify)
- User stats tracking
- Notification preferences
- Password hashing with bcrypt
- Static methods: `findByEmail()`, `findByOAuth()`
- Instance methods: `comparePassword()`, `toJSON()`

**Key Fields:**
- `email`, `username`, `password`
- `role`: 'producer' | 'listener'
- `stats`: sessionsCreated, elementsUploaded, votesCast, songsCreated
- `preferences.notifications`: email, push, sessionUpdates, newSongs

---

### 2. **Element.model.ts**
Audio elements (sounds/clips) uploaded by producers.

**Features:**
- Audio file metadata (URL, duration, fileSize, waveform)
- Category classification (beat, melody, bass, vocal, fx, other)
- BPM and key tracking
- Usage statistics
- Public/private visibility
- Static methods: `findByProducer()`, `findByCategory()`, `search()`
- Instance methods: `incrementUsage()`, `updateStats()`

**Key Fields:**
- `producerId`, `title`, `audioUrl`, `duration`
- `category`: 'beat' | 'melody' | 'bass' | 'vocal' | 'fx' | 'other'
- `metadata`: originalFileName, cloudinaryPublicId, transcription, aiTags
- `stats`: timesUsed, totalVotes, averageRating

---

### 3. **Session.model.ts**
Live collaborative music creation sessions.

**Features:**
- Element management (add/remove)
- Live session control (start/end)
- Voting settings and duration
- Real-time statistics
- Static methods: `findByProducer()`, `findLiveSessions()`, `findPublicSessions()`
- Instance methods: `addElement()`, `removeElement()`, `startSession()`, `endSession()`, `getCurrentElement()`, `updateStats()`

**Key Fields:**
- `producerId`, `title`, `elements[]`
- `isLive`, `isArchived`
- `currentElementIndex`
- `settings`: allowVoting, allowComments, maxElements, votingDuration
- `stats`: totalVotes, uniqueVoters, averageRating, views

---

### 4. **Vote.model.ts**
User votes on elements during sessions.

**Features:**
- Vote value range: -1 (dislike) to 1 (like)
- Optional comments
- Prevents duplicate votes (unique index on userId + elementId)
- Aggregation methods for statistics
- Static methods: `findBySession()`, `findByElement()`, `findByUser()`, `getAggregatedStats()`, `getElementStats()`
- Instance methods: `updateValue()`

**Key Fields:**
- `userId`, `elementId`, `sessionId`
- `value`: number (-1 to 1)
- `comment`: optional string
- Virtual: `sentiment` (positive/negative/neutral)

---

### 5. **Song.model.ts**
Finalized songs created from sessions.

**Features:**
- Final mixed/rendered audio
- Element credits tracking
- Publishing workflow
- Play statistics
- Static methods: `findByProducer()`, `findPublished()`, `findByGenre()`, `search()`
- Instance methods: `publish()`, `unpublish()`, `incrementPlay()`, `incrementLike()`, `incrementShare()`, `incrementDownload()`

**Key Fields:**
- `producerId`, `sessionId` (optional), `title`, `audioUrl`
- `elements[]`: final selected elements
- `metadata`: bpm, key, genre, tags, coverArt
- `credits`: elements with producer info, collaborators
- `stats`: plays, likes, shares, downloads
- `isPublished`, `publishedAt`

---

### 6. **Feedback.model.ts**
User comments and feedback on sessions, songs, or elements.

**Features:**
- Threaded comments (parentId for replies)
- Multiple feedback types (comment, suggestion, question, review)
- Reactions (likes, helpful)
- Soft delete functionality
- Static methods: `findByTarget()`, `findByUser()`, `findThread()`
- Instance methods: `edit()`, `softDelete()`, `addReaction()`, `removeReaction()`

**Key Fields:**
- `userId`, `targetType`, `targetId`
- `type`: 'comment' | 'suggestion' | 'question' | 'review'
- `parentId`: for threaded replies
- `content`: string (max 2000 chars)
- `reactions`: likes, helpful
- `isEdited`, `isDeleted`

---

### 7. **Notification.model.ts**
User notifications for various events.

**Features:**
- Multiple notification types
- Read/unread tracking
- Automatic cleanup (keeps last 100 per user)
- User preference checking
- Static methods: `findByUser()`, `markAllAsRead()`, `createNotification()`
- Instance methods: `markAsRead()`, `markAsUnread()`
- Virtual: `age` (time since creation)

**Key Fields:**
- `userId`, `type`, `title`, `message`
- `type`: 'session_started' | 'session_ended' | 'new_vote' | 'new_comment' | 'song_published' | 'element_used' | 'collaboration_request' | 'system'
- `link`: optional URL or path
- `metadata`: flexible object for additional data
- `isRead`, `readAt`

---

## Database Utilities (`db.utils.ts`)

Utility functions for database operations:

- `clearAllCollections()` - Clear all collections (testing only)
- `getDatabaseStats()` - Get counts for all collections
- `getUserStats()` - Get user statistics
- `syncUserStats()` - Sync user stats with actual counts
- `cleanupOrphanedDocuments()` - Remove documents with invalid references
- `rebuildIndexes()` - Rebuild all indexes
- `getCollectionSizes()` - Get collection size statistics
- `validateReferences()` - Validate document references

---

## Model Relationships

```
User
├── creates → Element (producerId)
├── creates → Session (producerId)
├── creates → Song (producerId)
├── casts → Vote (userId)
├── writes → Feedback (userId)
└── receives → Notification (userId)

Session
├── contains → Element (elements[])
├── receives → Vote (sessionId)
└── can become → Song (sessionId)

Element
├── belongs to → User (producerId)
├── used in → Session (elements[])
├── used in → Song (elements[])
└── receives → Vote (elementId)

Vote
├── by → User (userId)
├── on → Element (elementId)
└── in → Session (sessionId)

Song
├── created by → User (producerId)
├── from → Session (sessionId, optional)
└── contains → Element (elements[])

Feedback
├── by → User (userId)
├── on → Session/Song/Element (targetType + targetId)
└── replies to → Feedback (parentId)

Notification
└── for → User (userId)
```

---

## Usage Examples

### Creating a User
```typescript
import User from './models/User.model';

const user = new User({
  email: 'producer@example.com',
  username: 'producer123',
  password: 'securepassword',
  role: 'producer',
});

await user.save();
```

### Creating a Session
```typescript
import Session from './models/Session.model';

const session = new Session({
  producerId: user._id,
  title: 'My First Session',
  elements: [element1._id, element2._id],
});

await session.startSession();
```

### Casting a Vote
```typescript
import Vote from './models/Vote.model';

const vote = new Vote({
  userId: user._id,
  elementId: element._id,
  sessionId: session._id,
  value: 0.8, // Positive vote
});

await vote.save();
```

### Getting Session Stats
```typescript
const stats = await Vote.getAggregatedStats(sessionId);
// Returns array of stats per element
```

---

## Indexes

All models include optimized indexes for:
- Primary lookups (userId, producerId, etc.)
- Compound queries (userId + elementId, etc.)
- Text search (title, description)
- Sorting (createdAt, rating, etc.)
- Unique constraints (email, username, vote uniqueness)

---

## Middleware

Models include pre/post save hooks for:
- Password hashing (User)
- Stat updates (User, Element, Session)
- Validation (all models)
- Reference cleanup (Vote, Feedback, Notification)

---

## Notes

- All timestamps are automatically managed by Mongoose
- Passwords are excluded from JSON output by default
- Soft deletes are used for Feedback (preserves data)
- Stats are automatically updated via middleware
- Virtual properties are available for computed values

