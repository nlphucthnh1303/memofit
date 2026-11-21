import React, { useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton?: boolean;
  footer?: React.ReactNode;
}

const maxWidthClass = {
  sm: 'sm:max-w-[420px]',
  md: 'sm:max-w-[520px]',
  lg: 'sm:max-w-[600px]',
  xl: 'sm:max-w-[680px]'
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'md',
  showCloseButton = true,
  footer
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-scrim"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${maxWidthClass[maxWidth]} max-h-[92dvh] flex flex-col bg-surface rounded-t-3xl sm:rounded-3xl border-2 border-line shadow-float`}
          >
            {(title || showCloseButton) && (
              <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-2">
                <div className="min-w-0">
                  {title && (
                    <h2 id={titleId} className="text-xl font-bold tracking-tight text-ink">
                      {title}
                    </h2>
                  )}
                  {description && <p className="text-[15px] text-ink-soft mt-1 leading-relaxed">{description}</p>}
                </div>
                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Đóng"
                    className="shrink-0 -mr-2 -mt-1 w-10 h-10 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-sunken transition-colors"
                  >
                    <X className="w-5 h-5" strokeWidth={2.5} />
                  </button>
                )}
              </div>
            )}
            <div className="px-6 pb-6 pt-2 overflow-y-auto">{children}</div>
            {footer && <div className="px-6 py-4 border-t-2 border-line">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
