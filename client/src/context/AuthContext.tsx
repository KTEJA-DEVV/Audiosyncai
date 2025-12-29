import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '@/types';
import authService from '@/services/authService';
import { fadeIn } from '@/utils/motion';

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
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth token on mount
    const token = localStorage.getItem('auth_token');
    if (token) {
      // Verify token and fetch user data
      refreshUser().catch(() => {
        // Token invalid, clear it
        localStorage.removeItem('auth_token');
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const refreshUser = async (): Promise<void> => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData as User);
    } catch (error) {
      // Token invalid or expired
      localStorage.removeItem('auth_token');
      setUser(null);
      throw error;
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    const { user: userData, token } = await authService.login({ email, password });
    localStorage.setItem('auth_token', token);
    setUser(userData as User);
  };

  const register = async (data: {
    email: string;
    username: string;
    password: string;
    role?: 'producer' | 'listener';
  }): Promise<void> => {
    const { user: userData, token } = await authService.register(data);
    localStorage.setItem('auth_token', token);
    setUser(userData as User);
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    authService.logout().catch(() => {
      // Ignore errors on logout
    });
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
