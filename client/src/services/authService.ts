import api from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  role?: 'producer' | 'listener';
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    username: string;
    role: string;
    avatar?: string;
    createdAt: string;
  };
  token: string;
}

export const authService = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<{ success: true; data: AuthResponse }>(
      '/auth/register',
      data
    );
    return response.data.data;
  },

  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post<{ success: true; data: AuthResponse }>(
      '/auth/login',
      credentials
    );
    return response.data.data;
  },

  getCurrentUser: async (): Promise<AuthResponse['user']> => {
    const response = await api.get<{ success: true; data: { user: AuthResponse['user'] } }>(
      '/auth/me'
    );
    return response.data.data.user;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
};

export default authService;

