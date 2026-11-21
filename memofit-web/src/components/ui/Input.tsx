import React, { useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, id, className = '', ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const describedBy = error || hint ? `${inputId}-desc` : undefined;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-semibold text-ink">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 text-ink-muted pointer-events-none flex items-center">{leftIcon}</div>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`w-full h-12 rounded-2xl border-2 bg-sunken text-[15px] text-ink placeholder:text-ink-muted transition-colors focus:outline-none focus:bg-surface disabled:opacity-60 ${
              leftIcon ? 'pl-11' : 'pl-4'
            } ${rightIcon ? 'pr-11' : 'pr-4'} ${
              error ? 'border-danger focus:border-danger' : 'border-line focus:border-brand'
            } ${className}`}
            {...props}
          />
          {rightIcon && <div className="absolute right-3.5 text-ink-muted flex items-center">{rightIcon}</div>}
        </div>
        {(error || hint) && (
          <span id={describedBy} className={`text-[13px] ${error ? 'text-danger-ink' : 'text-ink-muted'}`}>
            {error || hint}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
