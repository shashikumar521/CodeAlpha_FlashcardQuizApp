import React, { useEffect } from 'react';
import { Icon } from './Icon';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  previewMeta?: string;
  previewText?: string;
  confirmLabel: string;
  confirmIcon?: string;
  children?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  previewMeta,
  previewText,
  confirmLabel,
  confirmIcon = 'delete',
  children,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-light-on-surface/50 dark:bg-black/65 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md"
      onClick={onCancel}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-t sm:border border-light-outline-variant/70 dark:border-dark-outline-variant p-5 sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-gutter-lg shadow-xl flex flex-col gap-4 animate-surface-enter"
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center shrink-0">
            <Icon name={confirmIcon === 'restart_alt' ? 'restart_alt' : 'delete_forever'} className="text-[24px]" />
          </div>
          <div className="flex flex-col gap-1">
            <h2
              id="confirm-dialog-title"
              className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
            >
              {title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {description}
            </p>
          </div>
        </div>

        {(previewMeta || previewText) && (
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-1">
            {previewMeta && (
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                {previewMeta}
              </span>
            )}
            {previewText && (
              <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                {previewText}
              </p>
            )}
          </div>
        )}

        {children}

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-label-lg hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error cursor-pointer transition-opacity"
          >
            <Icon name={confirmIcon} className="text-[18px]" />
            <span>{confirmLabel}</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full inline-flex items-center justify-center px-4 py-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer transition-colors"
          >
            <span>Cancel</span>
          </button>
        </div>
      </section>
    </div>
  );
};
