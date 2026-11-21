import React from 'react';
import { Button } from '../ui/Button';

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
  <div className={`flex flex-col items-center justify-center text-center px-6 py-10 rounded-2xl border-2 border-line bg-surface ${className}`}>
    {icon && (
      <div className="w-16 h-16 rounded-full bg-sunken flex items-center justify-center text-ink-muted mb-4">{icon}</div>
    )}
    <h3 className="text-lg font-bold text-ink">{title}</h3>
    {description && <p className="text-[15px] text-ink-soft mt-1.5 max-w-sm leading-relaxed">{description}</p>}
    {actionText && onAction && (
      <Button variant="secondary" size="sm" onClick={onAction} className="mt-5">
        {actionIcon}
        <span>{actionText}</span>
      </Button>
    )}
  </div>
);
