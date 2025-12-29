import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../ui';
import { cn } from '@/utils/cn';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
  showIcon?: boolean;
}

/**
 * ErrorMessage - Error display component
 * Calm Tech: Subtle red tint, no dramatic colors or animations
 */
const ErrorMessage = ({
  title = 'Error',
  message,
  onRetry,
  className,
  showIcon = true,
}: ErrorMessageProps) => {
  return (
    <div
      className={cn(
        'bg-error/10 border border-error/30 rounded-lg p-4',
        className
      )}
    >
      <div className="flex items-start gap-3">
        {showIcon && (
          <AlertCircle className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm text-error font-medium mb-1">{title}</h3>
          <p className="text-sm text-text-secondary">{message}</p>
          {onRetry && (
            <div className="mt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={onRetry}
                leftIcon={<RefreshCw className="w-4 h-4" />}
              >
                Retry
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;

