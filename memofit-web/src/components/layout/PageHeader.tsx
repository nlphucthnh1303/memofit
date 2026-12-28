import React from 'react';
import { cn } from 'cn';

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, actions, className }) => (
  <div className={cn('flex flex-col sm:flex-row sm:items-center justify-between gap-x-6 gap-y-3', className)}>
    <div className="min-w-0">
      <h1 className="font-heading text-2xl font-extrabold tracking-tight text-ink text-balance">{title}</h1>
      {description && <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-ink-soft">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);
