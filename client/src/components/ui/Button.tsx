import { ButtonHTMLAttributes, forwardRef, ReactNode, ElementType, ForwardedRef } from 'react';
import { motion } from 'framer-motion';
import { Link, LinkProps } from 'react-router-dom';
import { cn } from '@/utils/cn';
import Spinner from './Spinner';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  fullWidth?: boolean;
  as?: ElementType;
  to?: LinkProps['to'];
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant = 'primary', 
    size = 'md', 
    isLoading = false,
    leftIcon,
    fullWidth = false,
    as,
    to,
    children, 
    disabled,
    ...props 
  }: ButtonProps, ref: ForwardedRef<HTMLButtonElement>) => {
    const Component = as || (to ? Link : 'button');
    const componentProps = to ? { to } : {};
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-[10px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:pointer-events-none';
    
    const variants = {
      primary: 'bg-accent text-background hover:bg-accent-hover',
      secondary: 'bg-surface-elevated text-text-primary border border-border hover:bg-surface',
      ghost: 'bg-transparent text-text-secondary hover:bg-surface hover:text-text-primary',
      danger: 'bg-error text-white hover:bg-error/90',
    };

    const sizes = {
      sm: 'h-8 px-3 text-xs',
      md: 'h-10 px-4 text-sm',
      lg: 'h-11 px-5 text-base',
    };

    const isDisabled = disabled || isLoading;

    const motionProps = Component === 'button' || Component === Link
      ? {
          whileHover: !isDisabled ? { scale: 1.01 } : {},
          whileTap: !isDisabled ? { scale: 0.99 } : {},
          transition: { duration: 0.2, ease: 'easeOut' },
        }
      : {};

    // If using as or to, render as custom component
    if (as || to) {
      return (
        <motion.div
          as={Component}
          ref={ref}
          className={cn(
            baseStyles,
            variant && variants[variant as keyof typeof variants],
            size && sizes[size as keyof typeof sizes],
            fullWidth && 'w-full',
            'inline-flex items-center justify-center',
            className
          )}
          {...motionProps}
          {...componentProps}
          {...props}
        >
          {isLoading ? (
            <Spinner size="sm" />
          ) : (
            <>
              {leftIcon && <span className="mr-2">{leftIcon}</span>}
              {children}
            </>
          )}
        </motion.div>
      );
    }

    // Default: render as button
    return (
      <motion.button
        ref={ref}
        className={cn(
          baseStyles,
          variant && variants[variant as keyof typeof variants],
          size && sizes[size as keyof typeof sizes],
          fullWidth && 'w-full',
          className
        )}
        disabled={isDisabled}
        {...motionProps}
        {...props}
      >
        {isLoading ? (
          <Spinner size="sm" />
        ) : (
          <>
            {leftIcon && <span className="mr-2">{leftIcon}</span>}
            {children}
          </>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
