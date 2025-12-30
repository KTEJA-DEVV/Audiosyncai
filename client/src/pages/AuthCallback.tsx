import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import authService from '@/services/authService';
import { Loader2 } from 'lucide-react';

const AuthCallback = () => {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      // Extract token from URL using authService
      const token = authService.handleOAuthCallback();
      
      if (token) {
        try {
          // Refresh user data
          await refreshUser();
          navigate('/');
        } catch (error) {
          console.error('Failed to fetch user data:', error);
          navigate('/login');
        }
      } else {
        navigate('/login');
      }
    };

    handleCallback();
  }, [navigate, refreshUser]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto mb-4" />
        <p className="text-sm text-text-secondary">Completing sign in...</p>
      </div>
    </div>
  );
};

export default AuthCallback;

