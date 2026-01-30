import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  inputSize?: 'sm' | 'md' | 'lg';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      error,
      label,
      hint,
      leftIcon,
      rightIcon,
      inputSize = 'md',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name;

    const sizes = {
      sm: {
        input: 'h-9 text-sm',
        padding: leftIcon ? 'pl-9 pr-3' : rightIcon ? 'pl-3 pr-9' : 'px-3',
        icon: 'h-4 w-4',
        iconLeft: 'left-3',
        iconRight: 'right-3',
      },
      md: {
        input: 'h-11 text-sm',
        padding: leftIcon ? 'pl-10 pr-4' : rightIcon ? 'pl-4 pr-10' : 'px-4',
        icon: 'h-4 w-4',
        iconLeft: 'left-3.5',
        iconRight: 'right-3.5',
      },
      lg: {
        input: 'h-12 text-base',
        padding: leftIcon ? 'pl-11 pr-4' : rightIcon ? 'pl-4 pr-11' : 'px-4',
        icon: 'h-5 w-5',
        iconLeft: 'left-4',
        iconRight: 'right-4',
      },
    };

    const sizeConfig = sizes[inputSize];

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'mb-2 block text-sm font-medium',
              'text-foreground',
              'transition-colors duration-[var(--duration-fast)]',
              error && 'text-error-500'
            )}
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <span
              className={cn(
                'absolute top-1/2 -translate-y-1/2',
                sizeConfig.iconLeft,
                sizeConfig.icon,
                'text-foreground-muted',
                'pointer-events-none',
                'transition-colors duration-[var(--duration-fast)]',
                'peer-focus:text-primary'
              )}
            >
              {leftIcon}
            </span>
          )}

          <input
            type={type}
            id={inputId}
            className={cn(
              // Base
              'peer flex w-full',
              'rounded-[var(--radius-md)]',
              'border border-input bg-background-elevated',
              'font-sans',
              // Size
              sizeConfig.input,
              sizeConfig.padding,
              // Placeholder
              'placeholder:text-foreground-muted/60',
              // Transitions
              'transition-all duration-[var(--duration-fast)]',
              // Hover
              'hover:border-border-strong',
              // Focus
              'focus:border-primary focus:outline-none',
              'focus:ring-2 focus:ring-ring/20',
              // Disabled
              'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
              // Error state
              error && [
                'border-error-500',
                'hover:border-error-500',
                'focus:border-error-500 focus:ring-error-500/20',
              ],
              className
            )}
            ref={ref}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            {...props}
          />

          {rightIcon && (
            <span
              className={cn(
                'absolute top-1/2 -translate-y-1/2',
                sizeConfig.iconRight,
                sizeConfig.icon,
                'text-foreground-muted',
                'pointer-events-none',
                'transition-colors duration-[var(--duration-fast)]'
              )}
            >
              {rightIcon}
            </span>
          )}
        </div>

        {/* Error message */}
        {error && (
          <p
            id={`${inputId}-error`}
            className={cn(
              'mt-2 text-sm text-error-500',
              'flex items-center gap-1.5',
              'animate-fade-in'
            )}
            role="alert"
          >
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </p>
        )}

        {/* Hint text (only shown when no error) */}
        {hint && !error && (
          <p
            id={`${inputId}-hint`}
            className="mt-2 text-sm text-foreground-muted"
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
