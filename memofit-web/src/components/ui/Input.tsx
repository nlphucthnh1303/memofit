import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, id, className = '', ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-[#1c2d38] dark:text-[#c1ccd6]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3 text-[#7c8c9a] pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full rounded-lg border text-sm transition-colors duration-150 py-2 bg-white dark:bg-[#0a2533] text-[#001e2b] dark:text-[#f9fbfa] placeholder:text-[#a8b3bc] dark:placeholder:text-[#5c6c7a] focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:bg-[#f4f7f6] dark:disabled:bg-[#103242] ${
              leftIcon ? 'pl-9' : 'pl-3'
            } ${rightIcon ? 'pr-9' : 'pr-3'} ${
              error
                ? 'border-[#ea2b2b] focus:border-[#ea2b2b] focus:ring-[#ea2b2b]/20'
                : 'border-[#e1e5e8] dark:border-[#1c3b4a] focus:border-[#00ed64] focus:ring-[#00ed64]/20'
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 text-[#7c8c9a] flex items-center justify-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error ? (
          <span className="text-xs text-[#ea2b2b] font-normal">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-[#7c8c9a] font-normal">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
