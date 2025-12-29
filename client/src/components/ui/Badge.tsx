import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface BadgeProps {
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error' | 'live';
  size?: 'sm' | 'default';
  children: ReactNode;
  className?: string;
}

const Badge = ({ variant = 'default', size = 'default', children, className }: BadgeProps) => {
  const variants = {
    default: 'bg-surface-elevated text-text-secondary',
    accent: 'bg-accent-muted text-accent',
    success: 'bg-success/15 text-success',
    warning: 'bg-warning/15 text-warning',
    error: 'bg-error/15 text-error',
    live: 'bg-recording/15 text-recording',
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    default: 'text-xs px-2.5 py-1',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {variant === 'live' && (
        <motion.span
          className="w-1.5 h-1.5 rounded-full bg-recording"
          style={{ width: '6px', height: '6px' }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [1, 0.5, 1],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
      {children}
    </span>
  );
};

export default Badge;

