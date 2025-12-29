import { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface DividerProps {
  text?: string;
  orientation?: 'horizontal' | 'vertical';
  spacing?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Divider = ({ text, orientation = 'horizontal', spacing = 'md', className }: DividerProps) => {
  const spacings = {
    sm: 'my-2',
    md: 'my-4',
    lg: 'my-6',
  };

  if (orientation === 'vertical') {
    return <div className={cn('w-px h-full bg-border', className)} />;
  }

  if (text) {
    return (
      <div className={cn('flex items-center gap-4', spacings[spacing], className)}>
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-text-muted">{text}</span>
        <div className="flex-1 h-px bg-border" />
      </div>
    );
  }

  return <div className={cn('h-px bg-border', spacings[spacing], className)} />;
};

export default Divider;

