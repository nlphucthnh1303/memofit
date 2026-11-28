import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../ui/button';

export interface ErrorAlertProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  retryText?: string;
  className?: string;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  title = 'Đã có lỗi xảy ra',
  message,
  onRetry,
  isRetrying = false,
  retryText = 'Thử lại',
  className = ''
}) => (
  <div
    role="alert"
    className={`rounded-xl border border-danger-line bg-danger-soft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
  >
    <div className="flex items-start gap-2.5 min-w-0">
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-danger" strokeWidth={2} />
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-danger-ink">{title}</h3>
        <p className="text-sm text-danger-ink/90 mt-0.5 break-words">{message}</p>
      </div>
    </div>
    {onRetry && (
      <Button variant="danger" size="sm" onClick={onRetry} isLoading={isRetrying} className="shrink-0 self-start sm:self-center">
        {!isRetrying && <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />}
        <span>{retryText}</span>
      </Button>
    )}
  </div>
);
