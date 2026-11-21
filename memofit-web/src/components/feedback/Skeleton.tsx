import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rectangular' | 'circular' | 'rounded';
  width?: string | number;
  height?: string | number;
}

const variantStyles = {
  rectangular: 'rounded-none',
  circular: 'rounded-full',
  rounded: 'rounded-2xl'
};

export const Skeleton: React.FC<SkeletonProps> = ({ variant = 'rounded', width, height, className = '', style, ...props }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse bg-sunken ${variantStyles[variant]} ${className}`}
    style={{
      width: typeof width === 'number' ? `${width}px` : width,
      height: typeof height === 'number' ? `${height}px` : height,
      ...style
    }}
    {...props}
  />
);
