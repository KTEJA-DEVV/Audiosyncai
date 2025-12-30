import { HTMLAttributes, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'interactive';
  padding?: 'sm' | 'md' | 'lg';
  as?: keyof JSX.IntrinsicElements;
  fadeIn?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', as: Component = 'div', fadeIn = false, children, ...props }, ref) => {
    const baseStyles = 'bg-surface border border-border rounded-xl'; // 12px border radius
    
    const variants = {
      default: 'bg-surface border-border',
      elevated: 'bg-surface-elevated border-border',
      interactive: 'bg-surface border-border hover:border-accent transition-colors duration-200 cursor-pointer',
    };

    const paddings = {
      sm: 'p-3', // 12px
      md: 'p-4', // 16px
      lg: 'p-5', // 20px
    };

    const content = (
      <Component
        ref={ref}
        className={cn(baseStyles, variants[variant as keyof typeof variants], paddings[padding as keyof typeof paddings], className)}
        {...props}
      >
        {children}
      </Component>
    );

    if (fadeIn) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {content}
        </motion.div>
      );
    }

    return content;
  }
);

Card.displayName = 'Card';

export default Card;
