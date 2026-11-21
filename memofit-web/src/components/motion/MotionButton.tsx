import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export interface MotionButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const MotionButton = React.forwardRef<HTMLButtonElement, MotionButtonProps>(
  ({ variant = 'primary', size = 'md', children, className = '', ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium transition-colors select-none focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs rounded-md gap-1.5',
      md: 'px-4 py-2 text-sm rounded-lg gap-2',
      lg: 'px-6 py-3 text-base rounded-xl gap-2.5'
    }[size];

    const variantStyles = {
      primary: 'bg-[#00ed64] hover:bg-[#00b545] text-[#001e2b] font-semibold focus:ring-[#00ed64] shadow-sm',
      secondary: 'bg-[#f4f7f6] dark:bg-[#103242] text-[#001e2b] dark:text-[#f9fbfa] hover:bg-[#e1e5e8] dark:hover:bg-[#1c3b4a] focus:ring-[#5c6c7a]',
      outline: 'border border-[#e1e5e8] dark:border-[#1c3b4a] bg-transparent text-[#001e2b] dark:text-[#f9fbfa] hover:bg-[#f4f7f6] dark:hover:bg-[#103242] focus:ring-[#00ed64]',
      ghost: 'bg-transparent text-[#5c6c7a] dark:text-[#a8b3bc] hover:bg-[#f4f7f6] dark:hover:bg-[#103242] hover:text-[#001e2b] dark:hover:text-[#f9fbfa] focus:ring-[#5c6c7a]',
      danger: 'bg-[#ea2b2b] hover:bg-[#d42222] text-white focus:ring-[#ea2b2b] shadow-sm'
    }[variant];

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

MotionButton.displayName = 'MotionButton';
