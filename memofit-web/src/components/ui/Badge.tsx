import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'neutral' | 'brand' | 'accent' | 'success' | 'danger' | 'outline';
  size?: 'sm' | 'md';
}

const sizeStyles = {
  sm: 'h-6 px-2 text-xs gap-1',
  md: 'h-7 px-2.5 text-[13px] gap-1.5'
};

const variantStyles = {
  neutral: 'bg-sunken text-ink-soft',
  brand: 'bg-brand-soft text-brand-ink',
  accent: 'bg-accent-soft text-accent-ink',
  success: 'bg-success-soft text-success-ink',
  danger: 'bg-danger-soft text-danger-ink',
  outline: 'border-2 border-line text-ink-soft'
};

export const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', size = 'md', children, className = '', ...props }) => (
  <span
    className={`inline-flex items-center justify-center font-semibold rounded-lg select-none whitespace-nowrap ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    {...props}
  >
    {children}
  </span>
);
