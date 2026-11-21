import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading = false, disabled, children, className = '', ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none select-none focus:outline-none focus:ring-2 focus:ring-offset-2';

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs rounded-md gap-1.5',
      md: 'px-4 py-2 text-sm rounded-lg gap-2',
      lg: 'px-6 py-3 text-base rounded-xl gap-2.5'
    }[size];

    const variantStyles = {
      primary: 'bg-[#00ed64] hover:bg-[#00b545] active:bg-[#008c34] text-[#001e2b] font-semibold focus:ring-[#00ed64] shadow-sm',
      secondary: 'bg-[#f4f7f6] dark:bg-[#103242] text-[#001e2b] dark:text-[#f9fbfa] hover:bg-[#e1e5e8] dark:hover:bg-[#1c3b4a] focus:ring-[#5c6c7a]',
      outline: 'border border-[#e1e5e8] dark:border-[#1c3b4a] bg-transparent text-[#001e2b] dark:text-[#f9fbfa] hover:bg-[#f4f7f6] dark:hover:bg-[#103242] focus:ring-[#00ed64]',
      ghost: 'bg-transparent text-[#5c6c7a] dark:text-[#a8b3bc] hover:bg-[#f4f7f6] dark:hover:bg-[#103242] hover:text-[#001e2b] dark:hover:text-[#f9fbfa] focus:ring-[#5c6c7a]',
      danger: 'bg-[#ea2b2b] hover:bg-[#d42222] text-white focus:ring-[#ea2b2b] shadow-sm'
    }[variant];

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
