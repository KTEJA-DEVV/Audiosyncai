import { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  online?: boolean;
}

const Avatar = ({ src, alt, name, size = 'md', online, className, ...props }: AvatarProps) => {
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={cn('relative inline-flex', className)} {...props}>
      <div
        className={cn(
          'rounded-full bg-surface-elevated flex items-center justify-center overflow-hidden',
          sizes[size]
        )}
      >
        {src ? (
          <img src={src} alt={alt || name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-text-secondary font-medium">
            {name ? getInitials(name) : '?'}
          </span>
        )}
      </div>
      {online && (
        <span 
          className="absolute bottom-0 right-0 bg-success rounded-full border-2 border-background"
          style={{ width: '8px', height: '8px' }}
        />
      )}
    </div>
  );
};

export default Avatar;

