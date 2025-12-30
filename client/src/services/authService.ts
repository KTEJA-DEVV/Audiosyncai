import axios, { AxiosInstance } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      withCredentials: true, // Include cookies for refresh token
    });

    // Request interceptor: Add access token to requests
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor: Handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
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
            window.location.href = '/login';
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
      localStorage.setItem('access_token', response.data.data.accessToken);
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
      localStorage.setItem('access_token', response.data.data.accessToken);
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
          localStorage.setItem('access_token', response.data.data.accessToken);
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
    localStorage.removeItem('access_token');
  }

  /**
   * Get stored access token
   */
  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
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
    window.location.href = `${API_URL}/auth/${provider}`;
  }
}

const authService = new AuthService();
export default authService;
