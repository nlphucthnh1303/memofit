import React from 'react';

export interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 36, className = '' }) => (
  <img
    data-testid="brand-logo-slot"
    src="/logo-mark.png"
    alt="Memofit"
    width={size}
    height={size}
    style={{ width: size, height: size, borderRadius: Math.round(size * 0.28) }}
    className={`shrink-0 object-cover select-none ${className}`}
  />
);

export const BrandWordmark: React.FC<{ subtitle?: string; size?: number }> = ({ subtitle, size = 36 }) => {
  if (!subtitle) {
    return (
      <div className="flex items-center min-w-0 dark:bg-white/95 dark:px-2.5 dark:py-1 dark:rounded-xl">
        <img
          data-testid="brand-wordmark-slot"
          src="/logo-wordmark.png"
          alt="MemoFit"
          style={{ height: Math.max(38, size + 4) }}
          className="w-auto object-contain select-none"
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <BrandMark size={size} />
      <div className="min-w-0 leading-tight">
        <span className="block font-heading text-base font-black tracking-tight text-ink">MemoFit</span>
        <span className="block text-xs font-semibold text-ink-muted truncate">{subtitle}</span>
      </div>
    </div>
  );
};
