import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const token = searchParams.get('token');

  useEffect(() => {
    const handleCallback = async () => {
      if (token) {
        // Store token
        localStorage.setItem('auth_token', token);
        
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
  }, [token, navigate, refreshUser]);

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

