# AudioSync Authentication System

Complete JWT and OAuth 2.0 authentication implementation following Calm Tech design principles.

## Server-Side Implementation

### Files Created

1. **`server/src/utils/jwt.ts`**
   - `generateToken()` - Creates JWT tokens
   - `verifyToken()` - Verifies and decodes tokens
   - `decodeToken()` - Decodes without verification

2. **`server/src/config/passport.ts`**
   - Google OAuth 2.0 strategy
   - GitHub OAuth 2.0 strategy
   - Spotify OAuth 2.0 strategy
   - Automatic user creation/linking for OAuth users

3. **`server/src/controllers/authController.ts`**
   - `register` - User registration with validation
   - `login` - Email/password authentication
   - `getCurrentUser` - Get authenticated user data
   - `oauthCallback` - Handle OAuth callbacks
   - `logout` - Logout endpoint
   - Validation middleware included

4. **`server/src/routes/authRoutes.ts`**
   - `POST /api/auth/register` - Register new user
   - `POST /api/auth/login` - Login with email/password
   - `POST /api/auth/logout` - Logout
   - `GET /api/auth/me` - Get current user (protected)
   - `GET /api/auth/google` - Initiate Google OAuth
   - `GET /api/auth/google/callback` - Google OAuth callback
   - `GET /api/auth/github` - Initiate GitHub OAuth
   - `GET /api/auth/github/callback` - GitHub OAuth callback
   - `GET /api/auth/spotify` - Initiate Spotify OAuth
   - `GET /api/auth/spotify/callback` - Spotify OAuth callback

### Features

- **JWT Authentication**: Stateless token-based auth
- **Password Hashing**: Bcrypt with salt rounds
- **OAuth Integration**: Google, GitHub, Spotify
- **User Linking**: OAuth accounts linked to existing emails
- **Validation**: Express-validator for input validation
- **Error Handling**: Comprehensive error responses

## Client-Side Implementation

### Files Created

1. **`client/src/services/authService.ts`**
   - API service for all auth endpoints
   - TypeScript interfaces for requests/responses

2. **`client/src/context/AuthContext.tsx`** (Enhanced)
   - `login()` - Email/password login
   - `register()` - User registration
   - `logout()` - Clear auth state
   - `refreshUser()` - Refresh user data from token
   - Automatic token verification on mount

3. **`client/src/pages/Login.tsx`**
   - Calm Tech design (minimal, clean)
   - Email/password form
   - OAuth buttons (Google, GitHub, Spotify)
   - Error handling
   - Loading states

4. **`client/src/pages/Register.tsx`**
   - Registration form with validation
   - Role selection (Producer/Listener)
   - Terms acceptance checkbox
   - OAuth options
   - Password confirmation

5. **`client/src/pages/AuthCallback.tsx`**
   - Handles OAuth callback
   - Extracts token from URL
   - Stores token and redirects

6. **`client/src/components/ProtectedRoute.tsx`**
   - Route protection component
   - Role-based access control
   - Loading state handling
   - Automatic redirects

### Design Features

- **Calm Tech UI**: Minimal, clean, no visual noise
- **Dark Theme**: Background #0E1116, Surface #151A21
- **Subtle Accents**: Teal cyan (#3ED6C2) for primary actions
- **No Shadows/Blur**: Clean borders only
- **Minimal Animations**: Fade in on mount, subtle button press
- **Clear Typography**: Inter font, proper sizing
- **Accessible**: Proper labels, focus states

## Authentication Flow

### Email/Password Flow

1. User submits login/register form
2. Client sends request to `/api/auth/login` or `/api/auth/register`
3. Server validates credentials
4. Server generates JWT token
5. Client stores token in localStorage
6. Client updates AuthContext with user data
7. Protected routes check authentication

### OAuth Flow

1. User clicks OAuth button (Google/GitHub/Spotify)
2. Redirects to `/api/auth/{provider}`
3. Passport redirects to provider
4. User authorizes on provider
5. Provider redirects to `/api/auth/{provider}/callback`
6. Server creates/links user account
7. Server generates JWT token
8. Server redirects to `/auth/callback?token={token}`
9. Client stores token and updates AuthContext

## Environment Variables

### Server (.env)

```env
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback

SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_CALLBACK_URL=http://localhost:5000/api/auth/spotify/callback

FRONTEND_URL=http://localhost:5173
```

### Client (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

## Usage Examples

### Protected Route

```tsx
import ProtectedRoute from '@/components/ProtectedRoute';

<Route
  path="/dashboard"
  element={
    <ProtectedRoute requireRole="producer">
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

### Using Auth Context

```tsx
import { useAuth } from '@/context/AuthContext';

const MyComponent = () => {
  const { user, isAuthenticated, login, logout } = useAuth();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <p>Welcome, {user?.username}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
};
```

## Security Features

- **Password Requirements**: Min 8 chars, uppercase, lowercase, number
- **JWT Expiration**: Configurable (default 7 days)
- **Token Storage**: localStorage (consider httpOnly cookies for production)
- **CORS**: Configured for frontend origin only
- **Input Validation**: Server-side validation with express-validator
- **Password Hashing**: Bcrypt with 12 salt rounds
- **OAuth State**: Can be enhanced with state parameter for CSRF protection

## Next Steps

1. Add password reset functionality
2. Add email verification
3. Add refresh token rotation
4. Consider httpOnly cookies for token storage
5. Add rate limiting to auth endpoints
6. Add 2FA support
7. Add session management

