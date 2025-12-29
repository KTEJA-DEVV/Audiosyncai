import { Button } from '@/components/ui';
import { RefreshCw } from 'lucide-react';

/**
 * Offline - Offline fallback page
 * Calm Tech: Simple centered message, no elaborate illustrations
 */
const Offline = () => {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h1 className="text-xl text-text-primary font-medium mb-2">
          You're offline
        </h1>
        <p className="text-sm text-text-secondary mb-6">
          Please check your internet connection and try again.
        </p>
        <Button
          variant="primary"
          onClick={handleRetry}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Retry
        </Button>
      </div>
    </div>
  );
};

export default Offline;

