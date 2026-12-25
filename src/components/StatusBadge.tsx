import React from 'react';
import { CardStatus } from '../types';

interface StatusBadgeProps {
  status: CardStatus;
  compact?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false }) => {
  if (status === 'known') {
    return (
      <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container dark:bg-success/25 dark:text-success-container font-label text-label-sm whitespace-nowrap">
        Known
      </span>
    );
  }
  if (status === 'practice') {
    return (
      <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container dark:bg-warning/25 dark:text-warning-container font-label text-label-sm whitespace-nowrap">
        {compact ? 'Practice' : 'Need Practice'}
      </span>
    );
  }
  return (
    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant font-label text-label-sm whitespace-nowrap">
      New
    </span>
  );
};
