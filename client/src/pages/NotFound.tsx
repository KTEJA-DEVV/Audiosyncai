import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ArrowLeft } from 'lucide-react';

/**
 * NotFound - 404 page
 * Calm Tech: Simple centered message, back link
 */
const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h1 className="text-lg text-text-primary font-medium mb-2">
          Page not found
        </h1>
        <p className="text-sm text-text-secondary mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/">
          <Button
            variant="primary"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Back to home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;

