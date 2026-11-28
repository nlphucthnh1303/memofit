import React from 'react';

export interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 36, className = '' }) => (
  <div
    data-testid="brand-logo-slot"
    aria-label="Vị trí logo"
    style={{ width: size, height: size }}
    className={`shrink-0 rounded-xl border-2 border-dashed border-line-strong bg-sunken ${className}`}
  />
);

export const BrandWordmark: React.FC<{ subtitle?: string; size?: number }> = ({ subtitle, size = 36 }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <BrandMark size={size} />
    {subtitle && (
      <div className="min-w-0">
        <span className="block text-xs font-semibold text-ink-muted truncate">{subtitle}</span>
      </div>
    )}
  </div>
);
