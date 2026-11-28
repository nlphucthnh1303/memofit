import React from 'react';
import { Button } from '../ui/button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  actionIcon,
  className = ''
}) => (
  <div className={`flex flex-col items-center justify-center text-center px-6 py-10 rounded-xl border border-dashed border-line-strong bg-sunken/60 ${className}`}>
    {icon && (
      <div className="w-12 h-12 rounded-xl bg-surface border border-line flex items-center justify-center text-ink-muted mb-3">
        {icon}
      </div>
    )}
    <h3 className="text-base font-semibold text-ink">{title}</h3>
    {description && <p className="text-sm text-ink-soft mt-1 max-w-md leading-relaxed">{description}</p>}
    {actionText && onAction && (
      <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
        {actionIcon}
        <span>{actionText}</span>
      </Button>
    )}
  </div>
);
