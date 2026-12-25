import React, { useEffect, useRef, useState } from 'react';
import { AppNotification, AppRoute, Flashcard, StudyStats, Subject, UserProfile } from '../types';
import { Icon } from './Icon';
import { StatusBadge } from './StatusBadge';

interface DashboardViewProps {
  profile: UserProfile;
  cards: Flashcard[];
  subjects: Subject[];
  stats: StudyStats;
  notifications: AppNotification[];
  onStartStudying: (subjectId?: string, focusCardId?: string) => void;
  onAddCard: () => void;
  onStartQuiz: () => void;
  onNavigate: (route: AppRoute) => void;
  onMarkNotificationsRead: () => void;
  onOpenNotification: (notification: AppNotification) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  cards,
  subjects,
  stats,
  notifications,
  onStartStudying,
  onAddCard,
  onStartQuiz,
  onNavigate,
  onMarkNotificationsRead,
  onOpenNotification,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [notifOpen]);

  const firstName = profile.name.trim().split(/\s+/)[0] || 'there';
  const totalCards = cards.length;
  const knownCount = cards.filter((c) => c.status === 'known').length;
  const practiceCount = cards.filter((c) => c.status === 'practice').length;
  const studiedCount = knownCount + practiceCount;
  const progressPct = totalCards === 0 ? 0 : Math.round((studiedCount / totalCards) * 100);
  const readyCount = practiceCount > 0 ? practiceCount : cards.filter((c) => c.status === 'new').length;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const subjectById = new Map(subjects.map((s) => [s.id, s]));

  const recentlyStudied = [...cards]
    .filter((c) => Boolean(c.lastStudiedAt))
    .sort((a, b) => (b.lastStudiedAt ?? '').localeCompare(a.lastStudiedAt ?? ''))
    .slice(0, 4);

  const recentlyCreated = [...cards]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const weeklyTotal = stats.weeklyActivity.reduce((sum, d) => sum + d.count, 0);
  const maxDayCount = Math.max(1, ...stats.weeklyActivity.map((d) => d.count));

  const overviewSubjects = subjects.slice(0, 4).map((subject, idx) => {
    const subjectCards = cards.filter((c) => c.subjectId === subject.id);
    const subjectStudied = subjectCards.filter((c) => c.status !== 'new').length;
    const pct =
      subjectCards.length === 0 ? 0 : Math.round((subjectStudied / subjectCards.length) * 100);
    return { subject, count: subjectCards.length, pct, barTone: idx % 2 === 1 ? 'secondary' : 'primary' };
  });

  return (
    <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
      {/* Top App Bar */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant/70 dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2 md:hidden">
          <div className="w-7 h-7 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <Icon name="style" className="text-[16px]" />
          </div>
          <span className="font-headline text-[17px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            FlashLearn
          </span>
        </div>

        <h2 className="hidden md:block font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
          Dashboard
        </h2>

        <div className="flex items-center gap-2">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer transition-colors"
            >
              <Icon name="notifications" className="text-[20px]" />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-light-secondary dark:bg-dark-secondary" />
              )}
            </button>

            {notifOpen && (
              <div className="fixed inset-x-4 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 rounded-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant shadow-xl sm:shadow-lg z-40 overflow-hidden animate-surface-enter">
                <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkNotificationsRead}
                      className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-4 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
                      You are all caught up.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onOpenNotification(n);
                          setNotifOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors flex items-start gap-2.5 cursor-pointer"
                      >
                        <span
                          className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                            n.read ? 'bg-transparent' : 'bg-light-secondary dark:bg-dark-secondary'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {n.title}
                            </p>
                            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                              {n.time}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                            {n.message}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label="Open profile and settings"
            onClick={() => onNavigate('settings')}
            className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-md cursor-pointer hover:opacity-90 transition-opacity"
          >
            {profile.initials}
          </button>
        </div>
      </header>

      {/* Main Scrollable Feed */}
      <main className="flex-1 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] md:p-gutter-lg md:pb-10 max-w-6xl w-full mx-auto flex flex-col gap-5 md:gap-gutter-md lg:gap-gutter-lg">
        {/* Welcome & Primary Actions (open minimal layout on mobile, framed card on tablet/desktop) */}
        <section className="md:rounded-lg md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container md:border md:border-light-outline-variant md:dark:border-dark-outline-variant md:p-gutter-md lg:p-gutter-lg md:shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6">
          <div className="min-w-0">
            <h1 className="font-headline text-[24px] leading-[30px] font-bold tracking-tight md:text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface">
              Hi, {firstName}
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 md:mt-0.5 text-pretty">
              {readyCount > 0
                ? `${readyCount} ${readyCount === 1 ? 'card is' : 'cards are'} ready ${
                    practiceCount > 0 ? 'for practice' : 'to study'
                  } today. ${
                    stats.streakDays > 0
                      ? `Keep your ${stats.streakDays}-day streak going.`
                      : 'Start a session to begin your streak.'
                  }`
                : totalCards > 0
                ? 'All caught up for today! Start a practice quiz or review any subject.'
                : 'Create your first flashcard to begin building your study deck.'}
            </p>
          </div>
          <div className="grid grid-cols-2 lg:flex lg:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onStartStudying()}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 lg:px-5 py-3 rounded-lg md:rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] sm:text-label-lg whitespace-nowrap shadow-xs hover:bg-light-primary-container dark:hover:opacity-90 transition-colors cursor-pointer"
            >
              <Icon name="play_arrow" className="text-[18px] sm:text-[19px] shrink-0" />
              <span>Start Studying</span>
            </button>
            <button
              type="button"
              onClick={onAddCard}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 lg:px-5 py-3 rounded-lg md:rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/80 dark:border-dark-outline-variant font-label text-[13px] sm:text-label-lg whitespace-nowrap hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-highest transition-colors cursor-pointer"
            >
              <Icon name="add" className="text-[18px] sm:text-[19px] shrink-0" />
              <span>Add Card</span>
            </button>
          </div>
        </section>

        {/* Secondary Shortcuts (Mobile only — Subjects & Practice Quiz live in sidebar/rail on tablet+) */}
        <section aria-label="Quick shortcuts" className="grid grid-cols-2 gap-2.5 md:hidden">
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="min-h-[48px] rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container px-3.5 py-2.5 flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <Icon name="folder_open" className="text-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
                Subjects
              </span>
              <span className="block font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
                {subjects.length} {subjects.length === 1 ? 'deck' : 'decks'}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={onStartQuiz}
            className="min-h-[48px] rounded-xl bg-light-secondary-container/50 dark:bg-dark-secondary-container/40 px-3.5 py-2.5 flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-secondary dark:text-dark-secondary flex items-center justify-center shrink-0">
              <Icon name="quiz" className="text-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
                Practice Quiz
              </span>
              <span className="block font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
                Quick test
              </span>
            </span>
          </button>
        </section>

        {/* 2x2 Learning Statistics (4-column on desktop / landscape tablet >= 1024px) */}
        <section aria-label="Learning statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-gutter-md">
          <article className="min-w-0 rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-3.5 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                Total Cards
              </span>
              <Icon name="style" className="text-[18px] text-light-secondary dark:text-dark-secondary shrink-0" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {totalCards}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}
            </span>
          </article>

          <article className="min-w-0 rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-3.5 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                Study Streak
              </span>
              <Icon name="local_fire_department" className="text-[18px] text-warning shrink-0" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {stats.streakDays} {stats.streakDays === 1 ? 'day' : 'days'}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Best: {stats.bestStreak} {stats.bestStreak === 1 ? 'day' : 'days'}
            </span>
          </article>

          <article className="min-w-0 rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-3.5 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                Cards Studied
              </span>
              <Icon name="school" className="text-[18px] text-light-primary dark:text-dark-primary shrink-0" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {studiedCount}
            </span>
            <span className="font-body text-body-sm text-success leading-snug break-words">
              {knownCount} Known · {practiceCount} Practice
            </span>
          </article>

          <article className="min-w-0 rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-3.5 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                Progress
              </span>
              <Icon name="verified" className="text-[18px] text-success shrink-0" />
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {progressPct}%
            </span>
            <div className="w-full h-1.5 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </article>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-gutter-md">
          {/* Recently Studied Cards */}
          <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Recently Studied
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer whitespace-nowrap"
              >
                View All
              </button>
            </div>

            {recentlyStudied.length === 0 ? (
              <p className="py-4 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No cards studied yet. Tap Start Studying to begin your first session.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {recentlyStudied.slice(0, 3).map((card) => {
                  const subj = subjectById.get(card.subjectId);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => onStartStudying(card.subjectId, card.id)}
                      className="w-full text-left py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface line-clamp-2">
                          {card.question}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {subj?.shortName ?? 'Deck'} · {card.category}
                        </p>
                      </div>
                      <StatusBadge status={card.status} compact />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="hidden md:flex pt-2 mt-auto border-t border-light-outline-variant dark:border-dark-outline-variant items-center justify-between gap-2">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ready for a quick check?
              </span>
              <button
                type="button"
                onClick={onStartQuiz}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer whitespace-nowrap"
              >
                <Icon name="quiz" className="text-[16px]" />
                <span>Practice Quiz</span>
              </button>
            </div>
          </section>

          {/* Subject Overview */}
          <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Subjects Overview
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('subjects')}
                className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer"
              >
                All {subjects.length}
              </button>
            </div>

            {overviewSubjects.length === 0 ? (
              <p className="py-4 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No subjects created yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {overviewSubjects.map(({ subject, count, pct, barTone }) => (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => onStartStudying(subject.id)}
                    className="w-full text-left flex flex-col gap-1 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors truncate min-w-0">
                        {subject.name}
                      </span>
                      <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                        {count} {count === 1 ? 'card' : 'cards'}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          barTone === 'secondary'
                            ? 'bg-light-secondary dark:bg-dark-secondary'
                            : 'bg-light-primary dark:bg-dark-primary'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* New User Empty State */}
        {totalCards === 0 ? (
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Icon name="style" className="text-[24px]" />
            </div>
            <div className="max-w-md">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Welcome to FlashLearn
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Learn Smarter. Remember Better. Create your first flashcard to start building your study deck and tracking daily progress.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddCard}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
            >
              <Icon name="add" className="text-[18px]" />
              <span>Create First Flashcard</span>
            </button>
          </section>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-gutter-md">
            {/* Weekly Learning Activity */}
            <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                    Weekly Activity
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {weeklyTotal} {weeklyTotal === 1 ? 'card' : 'cards'} reviewed in the last 7 days
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('progress')}
                  className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  View Progress
                </button>
              </div>
              <div className="grid grid-cols-7 gap-2 items-end h-20 md:h-24 pt-1">
                {stats.weeklyActivity.map((day, idx) => {
                  const pct = day.count === 0 ? 8 : Math.max(14, Math.round((day.count / maxDayCount) * 95));
                  const isToday = idx === stats.weeklyActivity.length - 1;
                  return (
                    <div
                      key={day.key}
                      title={`${day.fullLabel}: ${day.count} cards`}
                      className="flex flex-col items-center gap-1 h-full justify-end"
                    >
                      <div
                        className={`w-full max-w-[18px] md:max-w-[20px] rounded-t transition-all duration-300 ${
                          isToday
                            ? 'bg-light-secondary dark:bg-dark-secondary'
                            : 'bg-light-primary/45 dark:bg-dark-primary/50'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recently Created Flashcards */}
            <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-[0_1px_2px_rgba(0,35,111,0.04)] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  Recently Created
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('flashcards')}
                  className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer whitespace-nowrap"
                >
                  View All
                </button>
              </div>
              <div className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant">
                {recentlyCreated.map((card) => {
                  const subj = subjectById.get(card.subjectId);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => onStartStudying(card.subjectId, card.id)}
                      className="w-full text-left py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {card.question}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {subj?.shortName ?? 'Deck'} · {card.category}
                        </p>
                      </div>
                      <StatusBadge status={card.status} compact />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
