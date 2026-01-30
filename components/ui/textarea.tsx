import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface TextareaProps extends React.ComponentProps<'textarea'> {
  error?: boolean;
  hint?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, hint, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        <textarea
          className={cn(
            'flex min-h-[120px] w-full rounded-[var(--radius-md)] border bg-background px-3 py-2.5 text-sm text-foreground transition-all duration-[var(--duration-fast)]',
            'placeholder:text-foreground-muted/60',
            'focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500',
            'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted',
            'resize-y',
            error
              ? 'border-error-500 focus:ring-error-500/20 focus:border-error-500'
              : 'border-border hover:border-border-strong',
            className
          )}
          ref={ref}
          {...props}
        />
        {hint && (
          <p className={cn('text-xs', error ? 'text-error-500' : 'text-foreground-muted')}>
            {hint}
          </p>
        )}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
