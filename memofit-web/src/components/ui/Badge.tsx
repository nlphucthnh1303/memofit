import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'outline' | 'brand';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-0.5 text-xs'
  }[size];

  const variantStyles = {
    default: 'bg-[#f4f7f6] dark:bg-[#103242] text-[#3d4f5b] dark:text-[#c1ccd6] border border-[#e1e5e8] dark:border-[#1c3b4a]',
    success: 'bg-[#e3fcef] dark:bg-[#003d4f] text-[#00684a] dark:text-[#00ed64] border border-[#c3f0d2] dark:border-[#00684a]',
    warning: 'bg-[#fff8e0] dark:bg-[#3b2a10] text-[#946f3f] dark:text-[#ffc800] border border-[#fae5a0] dark:border-[#5c4217]',
    danger: 'bg-[#fee2e2] dark:bg-[#3d1414] text-[#ea2b2b] dark:text-[#f87171] border border-[#fecaca] dark:border-[#5c1e1e]',
    outline: 'bg-transparent text-[#5c6c7a] dark:text-[#a8b3bc] border border-[#e1e5e8] dark:border-[#1c3b4a]',
    brand: 'bg-[#00ed64]/15 text-[#00684a] dark:text-[#00ed64] border border-[#00ed64]/30'
  }[variant];

  return (
    <span
      className={`inline-flex items-center justify-center font-medium rounded-full select-none ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
