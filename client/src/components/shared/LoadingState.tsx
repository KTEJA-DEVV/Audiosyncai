import { ReactNode } from 'react';
import Spinner from '../ui/Spinner';
import Skeleton from '../ui/Skeleton';
import { cn } from '@/utils/cn';

interface LoadingStateProps {
  variant?: 'spinner' | 'skeleton' | 'inline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  message?: string;
  skeletonCount?: number;
}

/**
 * LoadingState - Loading indicator component
 * Calm Tech: Simple spinner or skeleton, no bouncing
 */
const LoadingState = ({
  variant = 'spinner',
  size = 'md',
  className,
  message,
  skeletonCount = 3,
}: LoadingStateProps) => {
  if (variant === 'skeleton') {
    return (
      <div className={cn('space-y-3', className)}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <Skeleton key={i} variant="card" shimmer={true} animate={true} />
        ))}
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={cn('flex items-center justify-center py-4', className)}>
        <Spinner size={size} />
        {message && (
          <span className="ml-2 text-sm text-text-secondary">{message}</span>
        )}
      </div>
    );
  }

  // Default: centered spinner
  return (
    <div className={cn('flex flex-col items-center justify-center py-12', className)}>
      <Spinner size={size} />
      {message && (
        <p className="mt-4 text-sm text-text-secondary">{message}</p>
      )}
    </div>
  );
};

export default LoadingState;

