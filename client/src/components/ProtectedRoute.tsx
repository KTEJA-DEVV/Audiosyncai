import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';
import authService from '@/services/authService';

interface ProtectedRouteProps {
  children: ReactNode;
  requireRole?: 'producer' | 'listener';
}

const ProtectedRoute = ({ children, requireRole }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const [isCheckingToken, setIsCheckingToken] = useState(true);

  // Check for token in localStorage as initial hint
  useEffect(() => {
    const token = authService.getAccessToken();
    if (!token && !isLoading) {
      setIsCheckingToken(false);
    } else if (token && isLoading) {
      // Wait for auth context to finish loading
      setIsCheckingToken(true);
    } else {
      setIsCheckingToken(false);
    }
  }, [isLoading]);

  // Show loading state while checking authentication
  if (isLoading || isCheckingToken) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto mb-4" />
          <p className="text-sm text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Store the attempted location for redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role requirement
  if (requireRole && user?.role !== requireRole) {
    // Redirect to appropriate page based on user role
    if (user?.role === 'listener') {
      return <Navigate to="/" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

