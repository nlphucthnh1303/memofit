import React from 'react';

export interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 36, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className={`shrink-0 ${className}`}>
    <rect width="48" height="48" rx="14" fill="var(--mf-brand)" />
    <path
      d="M13 33V21a5 5 0 0 1 10 0v12M23 21a5 5 0 0 1 10 0v12"
      fill="none"
      stroke="var(--mf-on-brand)"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="36.5" cy="13.5" r="3.5" fill="var(--mf-accent)" />
  </svg>
);

export const BrandWordmark: React.FC<{ subtitle?: string; size?: number }> = ({ subtitle, size = 36 }) => (
  <div className="flex items-center gap-3 min-w-0">
    <BrandMark size={size} />
    <div className="min-w-0">
      <span className="block text-[22px] leading-none font-extrabold tracking-tight text-brand">memofit</span>
      {subtitle && <span className="block text-[13px] font-medium text-ink-muted mt-1 truncate">{subtitle}</span>}
    </div>
  </div>
);
