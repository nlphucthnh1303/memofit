import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost' | 'soft';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-sm gap-1.5 rounded-xl',
  md: 'h-12 px-5 text-[15px] gap-2 rounded-2xl',
  lg: 'h-14 px-6 text-base gap-2.5 rounded-2xl'
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'press [--press-edge:var(--mf-brand-edge)] bg-brand text-on-brand hover:bg-brand-hover disabled:bg-sunken disabled:text-ink-muted',
  secondary:
    'press [--press-edge:var(--mf-line-strong)] bg-surface text-ink border-2 border-line hover:bg-sunken disabled:text-ink-muted',
  accent:
    'press [--press-edge:var(--mf-accent-edge)] bg-accent text-on-accent hover:brightness-105 disabled:bg-sunken disabled:text-ink-muted',
  danger:
    'press [--press-edge:var(--mf-danger-edge)] bg-danger text-white dark:text-ground hover:brightness-105 disabled:bg-sunken disabled:text-ink-muted',
  soft: 'bg-brand-soft text-brand-ink hover:brightness-[0.98] disabled:opacity-50',
  ghost: 'bg-transparent text-ink-soft hover:bg-sunken hover:text-ink disabled:opacity-50'
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', isLoading = false, fullWidth = false, disabled, children, className = '', type = 'button', ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center font-bold select-none whitespace-nowrap disabled:cursor-not-allowed ${sizeStyles[size]} ${variantStyles[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
        {...props}
      >
        {isLoading && <Spinner />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export const Spinner: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <span
    aria-hidden="true"
    className={`inline-block shrink-0 rounded-full border-[2.5px] border-current border-t-transparent animate-spin ${className}`}
  />
);
