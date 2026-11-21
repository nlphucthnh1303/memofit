import React from 'react';
import { Button } from '../ui/Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center max-w-sm mx-auto ${className}`}>
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#f4f7f6] dark:bg-[#103242] flex items-center justify-center text-[#7c8c9a] mb-4">
          {icon}
        </div>
      )}
      <h4 className="text-base font-semibold text-[#001e2b] dark:text-[#f9fbfa]">
        {title}
      </h4>
      {description && (
        <p className="text-xs text-[#5c6c7a] dark:text-[#a8b3bc] mt-1 mb-4 leading-relaxed">
          {description}
        </p>
      )}
      {actionText && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};
