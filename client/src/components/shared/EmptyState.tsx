import { ReactNode } from 'react';
import { Button } from '../ui';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

/**
 * EmptyState - Empty state display
 * Calm Tech: Simple icon, clear text, optional action
 */
const EmptyState = ({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-4',
        className
      )}
    >
      {icon && (
        <div className="w-8 h-8 text-text-muted mb-4 flex items-center justify-center">
          {icon}
        </div>
      )}
      <h3 className="text-md text-text-primary font-medium mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-text-secondary mb-6 max-w-md">
          {description}
        </p>
      )}
      {action && (
        <Button variant="primary" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;

