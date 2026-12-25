import React from 'react';
import { Icon } from './Icon';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('FlashLearn ErrorBoundary caught an error:', error, info);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleResetLocalData = (): void => {
    try {
      window.localStorage.removeItem('flashlearn_state_v2');
      window.localStorage.removeItem('flashlearn_state_v1');
    } catch {
      // Ignore storage errors during recovery
    }
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-5 py-10">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-lg text-center">
            <div className="w-12 h-12 rounded-xl bg-light-error-container text-light-on-error-container flex items-center justify-center mx-auto mb-4">
              <Icon name="error_outline" className="text-[26px]" />
            </div>
            <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Something went wrong
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 leading-relaxed">
              FlashLearn encountered an unexpected error. Reload the application to recover, or reset local data if stored state became corrupted.
            </p>
            {this.state.errorMessage && (
              <p className="mt-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant break-words">
                {this.state.errorMessage}
              </p>
            )}
            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 h-11 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer"
              >
                <Icon name="refresh" className="text-[18px]" />
                <span>Reload App</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetLocalData}
                className="flex-1 h-11 rounded bg-light-error-container text-light-on-error-container font-label text-label-lg flex items-center justify-center gap-2 hover:opacity-90 transition cursor-pointer"
              >
                <Icon name="delete_sweep" className="text-[18px]" />
                <span>Reset Data</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
