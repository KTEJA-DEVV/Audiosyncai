import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { User } from '@/types';
import authService from '@/services/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    username: string;
    password: string;
    role?: 'producer' | 'listener';
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  loginWithGoogle: () => void;
  loginWithGithub: () => void;
  loginWithSpotify: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check for stored access token on mount
    const token = authService.getAccessToken();
    if (token) {
      // Verify token and fetch user data
      refreshUser()
        .then(() => {
          // Start auto-refresh interval (refresh 5 minutes before expiry)
          startAutoRefresh();
        })
        .catch(() => {
          // Token invalid, clear it
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }

    // Cleanup on unmount
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []);

  /**
   * Start automatic token refresh (every 10 minutes)
   */
  const startAutoRefresh = () => {
    // Clear existing interval
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }

    // Refresh token every 10 minutes (access tokens expire in 15 minutes)
    refreshIntervalRef.current = setInterval(async () => {
      try {
        // The authService interceptor will handle the refresh automatically
        // But we can also proactively refresh here
        await refreshUser();
      } catch (error) {
        // Refresh failed, stop interval
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
        }
      }
    }, 10 * 60 * 1000); // 10 minutes
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData as User);
      setIsLoading(false);
    } catch (error) {
      // Token invalid or expired
      setUser(null);
      setIsLoading(false);
      throw error;
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    const { user: userData, accessToken } = await authService.login({ email, password });
    setUser(userData as User);
    startAutoRefresh();
  };

  const register = async (data: {
    email: string;
    username: string;
    password: string;
    role?: 'producer' | 'listener';
  }): Promise<void> => {
    const { user: userData, accessToken } = await authService.register(data);
    setUser(userData as User);
    startAutoRefresh();
  };

  const logout = async (): Promise<void> => {
    // Stop auto-refresh
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }
    
    setUser(null);
    await authService.logout();
  };

  const loginWithGoogle = (): void => {
    authService.oauthLogin('google');
  };

  const loginWithGithub = (): void => {
    authService.oauthLogin('github');
  };

  const loginWithSpotify = (): void => {
    authService.oauthLogin('spotify');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        loginWithGoogle,
        loginWithGithub,
        loginWithSpotify,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
