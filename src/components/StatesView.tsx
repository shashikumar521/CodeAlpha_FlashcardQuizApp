import React from 'react';
import { Icon } from './Icon';

interface StatesViewProps {
  onBack: () => void;
  onCreateFirstCard: () => void;
  onClearFilters: () => void;
  onRetrySync: () => void;
}

export const StatesView: React.FC<StatesViewProps> = ({
  onBack,
  onCreateFirstCard,
  onClearFilters,
  onRetrySync,
}) => (
  <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
    <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center gap-2 sticky top-0 z-20">
      <button
        type="button"
        aria-label="Back"
        onClick={onBack}
        className="inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
      >
        <Icon name="arrow_back" className="text-[22px]" />
      </button>
      <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
        Empty &amp; Error States
      </h1>
    </header>

    <main className="flex-1 p-4 md:p-gutter-lg pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10 max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-gutter-md items-start">
      {/* Empty Deck State */}
      <section className="rounded-xl md:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-5 md:p-gutter-lg shadow-sm flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
          <Icon name="style" className="text-[24px]" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            No flashcards yet
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Create your first flashcard to start building your study deck and tracking progress.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateFirstCard}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
        >
          <Icon name="add" className="text-[18px]" />
          <span>Create First Flashcard</span>
        </button>
      </section>

      {/* Empty Search Results State */}
      <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center">
          <Icon name="search_off" className="text-[24px]" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            No matching cards
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Try adjusting your search query or clearing the active subject filter.
          </p>
        </div>
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full inline-flex items-center justify-center px-4 py-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
        >
          <span>Clear Filters</span>
        </button>
      </section>

      {/* Sync / Load Error State */}
      <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-error p-gutter-lg shadow-sm flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-light-error-container text-light-error flex items-center justify-center">
          <Icon name="cloud_off" className="text-[24px]" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Unable to load deck
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            We could not sync your flashcards right now. Check your connection and try again.
          </p>
        </div>
        <button
          type="button"
          onClick={onRetrySync}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded bg-light-error text-light-on-error font-label text-label-lg cursor-pointer"
        >
          <Icon name="refresh" className="text-[18px]" />
          <span>Retry</span>
        </button>
      </section>
    </main>
  </div>
);
