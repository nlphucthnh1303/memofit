import React from 'react';
import { AlertCircle } from 'lucide-react';

export interface FormErrorProps {
  message: string;
  children?: React.ReactNode;
  className?: string;
}

export const FormError: React.FC<FormErrorProps> = ({ message, children, className = '' }) => (
  <div
    role="alert"
    className={`flex items-start gap-2.5 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger-ink ${className}`}
  >
    <AlertCircle className="w-[18px] h-[18px] shrink-0 mt-px" strokeWidth={2.5} />
    <div className="flex flex-col gap-1.5 min-w-0">
      <span>{message}</span>
      {children}
    </div>
  </div>
);
