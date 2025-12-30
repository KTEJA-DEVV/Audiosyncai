import axios, { AxiosInstance } from 'axios';
import config from '@/config';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  username: string;
  password: string;
  role?: 'producer' | 'listener';
}

interface AuthResponse {
  user: {
    id: string;
    email: string;
    username: string;
    role: string;
    avatar?: string;
    createdAt: string;
  };
  accessToken: string;
}

interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  avatar?: string;
  bio?: string;
  stats?: {
    sessionsCreated: number;
    elementsUploaded: number;
    votesCast: number;
    songsCreated: number;
  };
  createdAt: string;
}

class AuthService {
  private api: AxiosInstance;
  private refreshTokenPromise: Promise<string> | null = null;
  private accessToken: string | null = null; // Store in memory only

      constructor() {
        this.api = axios.create({
          baseURL: config.apiUrl,
          withCredentials: true, // Include cookies for refresh token
        });

    // Request interceptor: Add access token to requests
    this.api.interceptors.request.use(
      (config: any) => {
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        return config;
      },
      (error: any) => Promise.reject(error)
    );

    // Response interceptor: Handle token refresh
    this.api.interceptors.response.use(
      (response: any) => response,
      async (error: any) => {
        const originalRequest = error.config;

        // If 401 and not already retrying, try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newAccessToken = await this.refreshAccessToken();
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return this.api(originalRequest);
          } catch (refreshError) {
            // Refresh failed, clear tokens and redirect to login
            this.clearTokens();
            // Don't redirect if already on login page
            if (window.location.pathname !== '/login') {
              window.location.href = '/login';
            }
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Login with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post<{ success: boolean; data: AuthResponse }>(
      '/auth/login',
      credentials
    );
    
    if (response.data.success && response.data.data.accessToken) {
      this.accessToken = response.data.data.accessToken; // Store in memory only
    }
    
    return response.data.data;
  }

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.api.post<{ success: boolean; data: AuthResponse }>(
      '/auth/register',
      data
    );
    
    if (response.data.success && response.data.data.accessToken) {
      this.accessToken = response.data.data.accessToken; // Store in memory only
    }
    
    return response.data.data;
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await this.api.post('/auth/logout');
    } finally {
      this.clearTokens();
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<User> {
    const response = await this.api.get<{ success: boolean; data: { user: User } }>(
      '/auth/me'
    );
    return response.data.data.user;
  }

  /**
   * Refresh access token
   */
  private async refreshAccessToken(): Promise<string> {
    // Prevent multiple simultaneous refresh requests
    if (this.refreshTokenPromise) {
      return this.refreshTokenPromise;
    }

    this.refreshTokenPromise = (async () => {
      try {
        const response = await this.api.post<{ success: boolean; data: { accessToken: string } }>(
          '/auth/refresh',
          {},
          { withCredentials: true }
        );

        if (response.data.success && response.data.data.accessToken) {
          this.accessToken = response.data.data.accessToken; // Store in memory only
          return response.data.data.accessToken;
        }

        throw new Error('Failed to refresh token');
      } catch (error) {
        this.clearTokens();
        throw error;
      } finally {
        this.refreshTokenPromise = null;
      }
    })();

    return this.refreshTokenPromise;
  }

  /**
   * Clear all tokens
   */
  private clearTokens(): void {
    this.accessToken = null; // Clear from memory
  }

  /**
   * Get stored access token (from memory only)
   */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Set access token (for OAuth callback)
   */
  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  /**
   * OAuth login redirect
   */
  oauthLogin(provider: 'google' | 'github' | 'spotify'): void {
    window.location.href = `${config.apiUrl}/auth/${provider}`;
  }

  /**
   * Handle OAuth callback (extract token from URL)
   */
  handleOAuthCallback(): string | null {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    if (token) {
      this.setAccessToken(token);
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    return token;
  }
}

const authService = new AuthService();
export default authService;
