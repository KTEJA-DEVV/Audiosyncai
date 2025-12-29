import { cn } from '@/utils/cn';

interface SkeletonProps {
  variant?: 'text' | 'circle' | 'rect' | 'card';
  className?: string;
  width?: string | number;
  height?: string | number;
  shimmer?: boolean;
}

/**
 * Skeleton - Loading placeholder
 * Calm Tech: Subtle shimmer, no bouncing
 */
const Skeleton = ({
  variant = 'rect',
  className,
  width,
  height,
  shimmer = true,
}: SkeletonProps) => {
  const baseStyles = 'bg-surface-elevated rounded-md';

  const variants = {
    text: 'h-4 w-full',
    circle: 'rounded-full',
    rect: '',
    card: 'rounded-lg p-4',
  };

  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      className={cn(
        baseStyles,
        variants[variant],
        shimmer && 'animate-pulse',
        className
      )}
      style={style}
    />
  );
};

export default Skeleton;
