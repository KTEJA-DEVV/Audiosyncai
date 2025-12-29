# AudioSync WebSocket System

Complete Socket.IO implementation for real-time collaboration.

## Server-Side Implementation

### Files Created

1. **`server/src/middleware/socketAuth.ts`**
   - JWT authentication middleware for Socket.IO
   - Validates token from handshake
   - Attaches user info to socket

2. **`server/src/services/socketService.ts`**
   - Main socket service class
   - Handles all socket events
   - Room management for sessions
   - Vote broadcasting
   - User join/leave tracking

3. **`server/src/config/socket.ts`** (Updated)
   - Initializes Socket.IO with authentication
   - Sets up socket service
   - Exports socket service getter

4. **`server/src/utils/socketHelpers.ts`**
   - Helper functions for broadcasting
   - Notification sending
   - Active user counting

### Socket Events (Server → Client)

- `session:update` - Full session state update
- `session:user-joined` - User joined session
- `session:user-left` - User left session
- `session:status-changed` - Session status changed (started/ended/paused/resumed)
- `vote:updated` - Vote was cast/updated
- `notification:new` - New notification for user
- `error` - Error message

### Socket Events (Client → Server)

- `session:join` - Join a session room
- `session:leave` - Leave a session room
- `vote:cast` - Cast a vote on an element
- `session:request-update` - Request current session state

### Room Structure

- `session:{sessionId}` - All users in a session
- `user:{userId}` - Personal room for notifications

## Client-Side Implementation

### Files Created

1. **`client/src/components/shared/ConnectionStatus.tsx`**
   - Unobtrusive connection indicator
   - Only visible when NOT connected
   - States: connecting (pulse), disconnected (warning), error (error)
   - Tooltip on hover

2. **`client/src/context/SocketContext.tsx`** (Enhanced)
   - Connection state management
   - Automatic reconnection
   - Authentication token passing
   - Connection state tracking

3. **`client/src/hooks/useSocket.ts`**
   - Simple hook to access socket context

4. **`client/src/hooks/useSessionSocket.ts`**
   - Session-specific socket events
   - Join/leave session rooms
   - Session updates
   - User join/leave events
   - Status change events

5. **`client/src/hooks/useRealtimeVotes.ts`**
   - Real-time vote updates
   - Vote statistics
   - Cast vote function
   - Flash effect for vote updates

6. **`client/src/components/shared/VoteFlash.tsx`**
   - Subtle flash effect component
   - Used for vote update feedback

7. **`client/src/components/shared/UserCountBadge.tsx`**
   - User count display
   - Optional join/leave indicator

## Connection Status Indicator

### Design Specifications

- **Position**: Fixed bottom-left
- **Visibility**: Only when NOT connected
- **States**:
  - **Connected**: Invisible (no indicator)
  - **Connecting**: 8px dot, accent color, subtle pulse
  - **Disconnected**: 8px dot, warning color (#FACC15)
  - **Error**: 8px dot, error color, tooltip on hover
- **Animation**: Pulse (opacity 0.5→1, 1s loop) for connecting
- **Tooltip**: Appears on hover, shows status message

### Implementation

```tsx
<ConnectionStatus />
```

Automatically handles all connection states and displays appropriate indicator.

## Real-Time Update Patterns

### Vote Updates

- **Number changes**: Instant update, no animation
- **Flash effect**: Subtle background flash (accent-muted → transparent, 300ms)
- **Usage**: Wrap vote count in `<VoteFlash>` component

```tsx
<VoteFlash isFlashing={isElementFlashing(elementId)}>
  <div>{voteCount}</div>
</VoteFlash>
```

### User Join/Leave

- **No toast notifications**: Silent updates
- **Count update**: Instant
- **Optional indicator**: Subtle "+1" or "-1" that fades (300ms)

```tsx
<UserCountBadge
  count={activeUsers}
  showChange={!!userJoined || !!userLeft}
  changeType={userJoined ? 'joined' : 'left'}
/>
```

### Session Status Changes

- **Immediate update**: UI updates instantly
- **Transition**: Opacity fade (200ms)
- **State display**: Appropriate overlay/indicator

## Usage Examples

### Using Session Socket

```tsx
import { useSessionSocket } from '@/hooks/useSessionSocket';

const SessionPage = ({ sessionId }: { sessionId: string }) => {
  const {
    sessionUpdate,
    activeUsers,
    statusChange,
  } = useSessionSocket(sessionId);

  return (
    <div>
      <h1>{sessionUpdate?.session.title}</h1>
      <p>Active users: {activeUsers}</p>
      {statusChange && (
        <div>Status: {statusChange.status}</div>
      )}
    </div>
  );
};
```

### Using Real-Time Votes

```tsx
import { useRealtimeVotes } from '@/hooks/useRealtimeVotes';
import VoteFlash from '@/components/shared/VoteFlash';

const ElementCard = ({ elementId, sessionId }: Props) => {
  const { castVote, getElementStats, isElementFlashing } = useRealtimeVotes(sessionId);
  const stats = getElementStats(elementId);

  return (
    <VoteFlash isFlashing={isElementFlashing(elementId)}>
      <div>
        <p>Votes: {stats?.totalVotes || 0}</p>
        <button onClick={() => castVote(elementId, 1)}>Like</button>
        <button onClick={() => castVote(elementId, -1)}>Dislike</button>
      </div>
    </VoteFlash>
  );
};
```

### Connection Status

Automatically displayed in App.tsx. No configuration needed.

## Authentication

Socket connections require JWT token:

1. Client sends token in `auth.token` during handshake
2. Server validates token via `socketAuth` middleware
3. User info attached to socket instance
4. Unauthenticated connections are rejected

## Error Handling

- **Connection errors**: Shown in ConnectionStatus component
- **Socket errors**: Emitted as `error` events
- **Reconnection**: Automatic with exponential backoff
- **Failed reconnection**: Shows error state

## Performance Considerations

- **Room management**: Users only receive events for rooms they're in
- **Update batching**: Session updates sent on demand
- **Vote history**: Limited to last 50 updates
- **Active user tracking**: Efficient room-based counting

## Security

- **Authentication required**: All connections must be authenticated
- **Room isolation**: Users only receive events for sessions they're in
- **User validation**: Server validates all actions
- **Rate limiting**: Can be added to vote casting

## Next Steps

1. Add typing indicators
2. Add producer controls (pause/resume)
3. Add chat functionality
4. Add screen sharing
5. Add audio streaming
6. Add presence indicators
7. Add rate limiting for votes

