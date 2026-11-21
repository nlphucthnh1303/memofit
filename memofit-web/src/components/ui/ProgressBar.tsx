import React from 'react';

export interface ProgressBarProps {
  value: number;
  tone?: 'brand' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const heights = { sm: 'h-2.5', md: 'h-4', lg: 'h-5' };

export const ProgressBar: React.FC<ProgressBarProps> = ({ value, tone = 'brand', size = 'md', label, className = '' }) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={label}
      className={`relative w-full overflow-hidden rounded-full bg-sunken ${heights[size]} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-out ${tone === 'brand' ? 'bg-brand' : 'bg-accent'}`}
        style={{ width: `${clamped}%` }}
      >
        {clamped > 6 && size !== 'sm' && (
          <span className="block mx-2.5 mt-[3px] h-[3px] rounded-full bg-white/30" />
        )}
      </div>
    </div>
  );
};
