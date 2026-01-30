import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'destructive' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      leftIcon,
      rightIcon,
      ...props
    },
    ref
  ) => {
    const baseStyles = cn(
      // Base
      'relative inline-flex items-center justify-center font-medium',
      // Typography
      'font-sans tracking-tight',
      // Border radius
      'rounded-[var(--radius-md)]',
      // Transitions
      'transition-all duration-[var(--duration-fast)]',
      // Transform on press
      'active:scale-[0.98]',
      // Focus
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      // Disabled
      'disabled:pointer-events-none disabled:opacity-50'
    );

    const variants = {
      primary: cn(
        'bg-primary text-primary-foreground',
        'hover:bg-primary-hover',
        'shadow-sm hover:shadow-gold',
        // Subtle gradient overlay
        'before:absolute before:inset-0 before:rounded-[inherit]',
        'before:bg-gradient-to-b before:from-white/10 before:to-transparent',
        'before:opacity-0 hover:before:opacity-100 before:transition-opacity'
      ),
      secondary: cn(
        'bg-secondary text-secondary-foreground',
        'hover:bg-secondary-hover',
        'shadow-sm hover:shadow-md'
      ),
      outline: cn(
        'border-2 border-border bg-transparent',
        'text-foreground',
        'hover:border-primary hover:text-primary',
        'hover:bg-accent/50'
      ),
      ghost: cn(
        'bg-transparent text-foreground',
        'hover:bg-muted hover:text-foreground'
      ),
      danger: cn(
        'bg-error-500 text-white',
        'hover:bg-error-600',
        'shadow-sm hover:shadow-md'
      ),
      destructive: cn(
        'bg-error-500 text-white',
        'hover:bg-error-600',
        'shadow-sm hover:shadow-md'
      ),
      success: cn(
        'bg-success-500 text-white',
        'hover:bg-success-600',
        'shadow-sm hover:shadow-md'
      ),
    };

    const sizes = {
      sm: 'h-9 px-3.5 text-sm gap-1.5',
      md: 'h-11 px-5 text-sm gap-2',
      lg: 'h-12 px-7 text-base gap-2.5',
      icon: 'h-10 w-10 p-0',
    };

    const iconSizes = {
      sm: 'h-3.5 w-3.5',
      md: 'h-4 w-4',
      lg: 'h-5 w-5',
      icon: 'h-5 w-5',
    };

    const Spinner = () => (
      <svg
        className={cn('animate-spin', iconSizes[size])}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-20"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-80"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    return (
      <button
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          isLoading && 'cursor-wait',
          className
        )}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <Spinner />
            <span className="ml-1">Chargement...</span>
          </>
        ) : (
          <>
            {leftIcon && (
              <span className={cn('shrink-0', iconSizes[size])}>{leftIcon}</span>
            )}
            {children}
            {rightIcon && (
              <span className={cn('shrink-0', iconSizes[size])}>{rightIcon}</span>
            )}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
