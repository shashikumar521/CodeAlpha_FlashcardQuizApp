import React from 'react';
import { Icon } from './Icon';

interface ToastProps {
  message: string | null;
  tone?: 'info' | 'success' | 'error';
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, tone = 'success', onDismiss }) => {
  if (!message) return null;

  const toneClasses =
    tone === 'error'
      ? 'bg-light-error text-light-on-error'
      : tone === 'success'
      ? 'bg-light-inverse-surface text-light-inverse-on-surface dark:bg-dark-inverse-surface dark:text-dark-inverse-on-surface'
      : 'bg-light-primary text-light-on-primary';

  const iconName = tone === 'error' ? 'error' : tone === 'success' ? 'check_circle' : 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 pointer-events-none w-full max-w-[calc(100vw-1rem)] sm:max-w-sm flex justify-center"
    >
      <div
        className={`pointer-events-auto inline-flex items-center gap-2 max-w-full px-4 py-2.5 rounded-full shadow-lg font-label text-label-md animate-surface-enter ${toneClasses}`}
      >
        <Icon name={iconName} className="text-[18px] shrink-0" />
        <span className="truncate">{message}</span>
        <button
          type="button"
          aria-label="Dismiss message"
          onClick={onDismiss}
          className="ml-1 opacity-80 hover:opacity-100 cursor-pointer"
        >
          <Icon name="close" className="text-[16px]" />
        </button>
      </div>
    </div>
  );
};
