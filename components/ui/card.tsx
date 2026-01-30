import { forwardRef, type HTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'interactive' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding, ...props }, ref) => {
    const variants = {
      default: cn(
        'bg-card border border-card-border',
        'shadow-sm'
      ),
      elevated: cn(
        'bg-card border border-card-border',
        'shadow-md'
      ),
      interactive: cn(
        'bg-card border border-card-border',
        'shadow-sm',
        'transition-all duration-[var(--duration-normal)]',
        'hover:shadow-lg hover:border-border-strong',
        'hover:-translate-y-0.5',
        'cursor-pointer'
      ),
      outlined: cn(
        'bg-transparent border-2 border-border',
        'hover:border-primary/50'
      ),
    };

    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    return (
      <div
        ref={ref}
        className={cn(
          // Base
          'rounded-[var(--radius-lg)]',
          'overflow-hidden',
          // Variant
          variants[variant],
          // Padding (if specified)
          padding && paddings[padding],
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';

const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-col gap-1.5 p-6',
        className
      )}
      {...props}
    />
  )
);
CardHeader.displayName = 'CardHeader';

const CardTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      'font-display text-xl font-semibold',
      'leading-tight tracking-tight',
      'text-foreground',
      className
    )}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

const CardDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      'text-sm text-foreground-muted',
      'leading-relaxed',
      className
    )}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('px-6 pb-6', className)}
      {...props}
    />
  )
);
CardContent.displayName = 'CardContent';

const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex items-center gap-3 px-6 pb-6',
        'border-t border-border pt-4 mt-2',
        className
      )}
      {...props}
    />
  )
);
CardFooter.displayName = 'CardFooter';

// Additional card components for specific use cases

const CardImage = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & { aspectRatio?: 'video' | 'square' | 'wide' }
>(({ className, aspectRatio = 'video', ...props }, ref) => {
  const ratios = {
    video: 'aspect-video',
    square: 'aspect-square',
    wide: 'aspect-[21/9]',
  };

  return (
    <div
      ref={ref}
      className={cn(
        'overflow-hidden',
        'bg-muted',
        ratios[aspectRatio],
        '[&>img]:w-full [&>img]:h-full [&>img]:object-cover',
        className
      )}
      {...props}
    />
  );
});
CardImage.displayName = 'CardImage';

const CardBadge = forwardRef<
  HTMLSpanElement,
  HTMLAttributes<HTMLSpanElement> & {
    variant?: 'default' | 'success' | 'warning' | 'error';
  }
>(({ className, variant = 'default', ...props }, ref) => {
  const variants = {
    default: 'bg-muted text-foreground-muted',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
    error: 'bg-error-50 text-error-600',
  };

  return (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center',
        'px-2.5 py-0.5',
        'text-xs font-medium',
        'rounded-full',
        variants[variant],
        className
      )}
      {...props}
    />
  );
});
CardBadge.displayName = 'CardBadge';

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  CardImage,
  CardBadge,
};
