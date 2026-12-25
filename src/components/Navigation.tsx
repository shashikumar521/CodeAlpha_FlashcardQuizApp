import React from 'react';
import { AppRoute, UserProfile } from '../types';
import { Icon } from './Icon';

interface NavTab {
  id: AppRoute;
  label: string;
  icon: string;
  matchRoutes: AppRoute[];
}

const PRIMARY_TABS: NavTab[] = [
  { id: 'home', label: 'Home', icon: 'home', matchRoutes: ['home'] },
  { id: 'study', label: 'Study', icon: 'style', matchRoutes: ['study', 'quiz'] },
  {
    id: 'flashcards',
    label: 'Flashcards',
    icon: 'library_books',
    matchRoutes: ['flashcards', 'add-card', 'edit-card', 'subjects', 'states'],
  },
  { id: 'progress', label: 'Progress', icon: 'monitoring', matchRoutes: ['progress'] },
  { id: 'settings', label: 'Settings', icon: 'settings', matchRoutes: ['settings'] },
];

interface MobileBottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentRoute,
  onNavigate,
}) => (
  <nav
    aria-label="Mobile navigation"
    className="md:hidden fixed bottom-0 inset-x-0 z-30 pb-[env(safe-area-inset-bottom)] bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant/70 dark:border-dark-outline-variant shadow-[0_-2px_12px_rgba(0,35,111,0.06)]"
  >
    <div className="h-[64px] px-1.5 grid grid-cols-5 items-center">
      {PRIMARY_TABS.map((tab) => {
        const isActive = tab.matchRoutes.includes(currentRoute);
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(tab.id)}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary ${
              isActive
                ? 'text-light-primary dark:text-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span
              className={`w-12 h-7 rounded-full flex items-center justify-center transition-colors duration-150 ${
                isActive
                  ? 'bg-light-secondary-container/90 dark:bg-dark-secondary-container'
                  : 'bg-transparent'
              }`}
            >
              <Icon name={tab.icon} filled={isActive} className="text-[20px]" />
            </span>
            <span
              className={`font-label text-[11px] leading-tight whitespace-nowrap ${
                isActive ? 'font-semibold' : 'font-medium'
              }`}
            >
              {tab.label === 'Flashcards' ? 'Cards' : tab.label}
            </span>
          </button>
        );
      })}
    </div>
  </nav>
);

interface NavigationRailProps {
  currentRoute: AppRoute;
  profile: UserProfile;
  cardCount: number;
  subjectCount: number;
  onNavigate: (route: AppRoute) => void;
  onAddCard: () => void;
  onStartQuiz: () => void;
}

export const TabletNavRail: React.FC<NavigationRailProps> = ({
  currentRoute,
  profile,
  onNavigate,
  onAddCard,
  onStartQuiz,
}) => (
  <aside
    aria-label="Tablet navigation"
    className="hidden md:flex lg:hidden flex-col items-center w-20 shrink-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant sticky top-0 h-[100dvh] py-3 justify-between gap-2"
  >
    <div className="flex flex-col items-center gap-3 w-full min-h-0 flex-1">
      <button
        type="button"
        aria-label="FlashLearn Home"
        onClick={() => onNavigate('home')}
        className="w-10 h-10 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center cursor-pointer"
      >
        <Icon name="style" className="text-[20px]" />
      </button>

      <button
        type="button"
        aria-label="Add Flashcard"
        title="Add Flashcard"
        onClick={onAddCard}
        className="w-11 h-11 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
      >
        <Icon name="add" className="text-[22px]" />
      </button>

      <nav className="flex flex-col items-center gap-1 w-full px-1.5 mt-1 overflow-y-auto no-scrollbar">
        {PRIMARY_TABS.map((tab) => {
          const isActive =
            currentRoute === tab.id ||
            (tab.id === 'flashcards' &&
              (currentRoute === 'add-card' ||
                currentRoute === 'edit-card' ||
                currentRoute === 'states'));
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(tab.id)}
              className={`w-full flex flex-col items-center justify-center py-2 px-1 rounded transition-colors cursor-pointer ${
                isActive
                  ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-high/60'
              }`}
            >
              <Icon name={tab.icon} filled={isActive} className="text-[21px]" />
              <span className="font-label text-[11px] leading-tight mt-1 whitespace-nowrap">
                {tab.label === 'Flashcards' ? 'Cards' : tab.label}
              </span>
            </button>
          );
        })}

        <div className="w-8 my-1 border-t border-light-outline-variant dark:border-dark-outline-variant" />

        <button
          type="button"
          aria-current={currentRoute === 'subjects' ? 'page' : undefined}
          onClick={() => onNavigate('subjects')}
          className={`w-full flex flex-col items-center justify-center py-2 px-1 rounded transition-colors cursor-pointer ${
            currentRoute === 'subjects'
              ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-high/60'
          }`}
        >
          <Icon name="folder_open" filled={currentRoute === 'subjects'} className="text-[21px]" />
          <span className="font-label text-[11px] leading-tight mt-1 whitespace-nowrap">
            Subjects
          </span>
        </button>

        <button
          type="button"
          aria-current={currentRoute === 'quiz' ? 'page' : undefined}
          onClick={onStartQuiz}
          className={`w-full flex flex-col items-center justify-center py-2 px-1 rounded transition-colors cursor-pointer ${
            currentRoute === 'quiz'
              ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-high/60'
          }`}
        >
          <Icon name="quiz" filled={currentRoute === 'quiz'} className="text-[21px]" />
          <span className="font-label text-[11px] leading-tight mt-1 whitespace-nowrap">
            Quiz
          </span>
        </button>
      </nav>
    </div>

    <button
      type="button"
      aria-label="Open profile and settings"
      onClick={() => onNavigate('settings')}
      className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-md shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
    >
      {profile.initials}
    </button>
  </aside>
);

export const DesktopSidebar: React.FC<NavigationRailProps> = ({
  currentRoute,
  profile,
  cardCount,
  subjectCount,
  onNavigate,
  onAddCard,
  onStartQuiz,
}) => (
  <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant sticky top-0 h-[100dvh]">
    <div className="h-14 shrink-0 px-5 flex items-center gap-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="flex items-center gap-2.5 cursor-pointer"
      >
        <div className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
          <Icon name="style" className="text-[18px]" />
        </div>
        <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
          FlashLearn
        </span>
      </button>
    </div>

    <div className="p-4">
      <button
        type="button"
        onClick={onAddCard}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 transition-colors cursor-pointer"
      >
        <Icon name="add" className="text-[18px]" />
        <span>Add Flashcard</span>
      </button>
    </div>

    <nav aria-label="Primary navigation" className="flex-1 px-3 flex flex-col gap-1 overflow-y-auto">
      {PRIMARY_TABS.map((tab) => {
        const isActive =
          currentRoute === tab.id ||
          (tab.id === 'flashcards' &&
            (currentRoute === 'add-card' ||
              currentRoute === 'edit-card' ||
              currentRoute === 'states'));
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(tab.id)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-label text-label-lg transition-colors cursor-pointer ${
              isActive
                ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-high/60'
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon name={tab.icon} filled={isActive} className="text-[20px]" />
              <span className="whitespace-nowrap">{tab.label}</span>
            </span>
            {tab.id === 'flashcards' && (
              <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {cardCount}
              </span>
            )}
          </button>
        );
      })}

      <div className="my-2 border-t border-light-outline-variant dark:border-dark-outline-variant" />

      <button
        type="button"
        aria-current={currentRoute === 'subjects' ? 'page' : undefined}
        onClick={() => onNavigate('subjects')}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-label text-label-lg transition-colors cursor-pointer ${
          currentRoute === 'subjects'
            ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-high/60'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon name="folder_open" filled={currentRoute === 'subjects'} className="text-[20px]" />
          <span className="whitespace-nowrap">Subjects</span>
        </span>
        <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {subjectCount}
        </span>
      </button>

      <button
        type="button"
        aria-current={currentRoute === 'quiz' ? 'page' : undefined}
        onClick={onStartQuiz}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-label text-label-lg transition-colors cursor-pointer ${
          currentRoute === 'quiz'
            ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-high/60'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon name="quiz" filled={currentRoute === 'quiz'} className="text-[20px]" />
          <span className="whitespace-nowrap">Practice Quiz</span>
        </span>
      </button>
    </nav>

    <div className="p-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
      <button
        type="button"
        onClick={() => onNavigate('settings')}
        className="w-full flex items-center gap-3 p-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors text-left cursor-pointer"
      >
        <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-md shrink-0">
          {profile.initials}
        </div>
        <div className="min-w-0">
          <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
            {profile.name}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {profile.email}
          </p>
        </div>
      </button>
    </div>
  </aside>
);
