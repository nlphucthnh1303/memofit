import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';

export interface ErrorAlertProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  title = 'Đã có lỗi xảy ra',
  message,
  onRetry,
  isRetrying = false,
  className = ''
}) => {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-[#ea2b2b]/30 bg-[#fee2e2]/60 dark:bg-[#3d1414]/60 p-4 text-[#ea2b2b] dark:text-[#f87171] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <h5 className="text-sm font-semibold">{title}</h5>
          <p className="text-xs text-[#ea2b2b]/90 dark:text-[#f87171]/90 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="danger"
          size="sm"
          onClick={onRetry}
          isLoading={isRetrying}
          className="shrink-0 self-end sm:self-center"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Thử lại</span>
        </Button>
      )}
    </div>
  );
};
