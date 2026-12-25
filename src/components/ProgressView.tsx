import React, { useMemo, useState } from 'react';
import { Flashcard, StudySessionRecord, StudyStats, Subject } from '../types';
import { formatShortDate } from '../utils/storage';
import { Icon } from './Icon';

interface ProgressViewProps {
  cards: Flashcard[];
  subjects: Subject[];
  stats: StudyStats;
  studySessions: StudySessionRecord[];
  dailyGoal: number;
  onStudySubject: (subjectId: string) => void;
  onStudyPractice: () => void;
}

const MODE_LABELS: Record<StudySessionRecord['mode'], string> = {
  normal: 'Study',
  shuffle: 'Shuffle',
  quick: 'Quick Review',
  quiz: 'Practice Quiz',
};

export const ProgressView: React.FC<ProgressViewProps> = ({
  cards,
  subjects,
  stats,
  studySessions,
  dailyGoal,
  onStudySubject,
  onStudyPractice,
}) => {
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const totalCards = cards.length;
  const knownCount = cards.filter((c) => c.status === 'known').length;
  const practiceCount = cards.filter((c) => c.status === 'practice').length;
  const notStudiedCount = cards.filter((c) => c.status === 'new').length;
  const studiedCount = knownCount + practiceCount;
  const overallPct = totalCards === 0 ? 0 : Math.round((studiedCount / totalCards) * 100);
  const knownPct = totalCards === 0 ? 0 : Math.round((knownCount / totalCards) * 100);
  const practicePct = totalCards === 0 ? 0 : Math.round((practiceCount / totalCards) * 100);

  const weeklyTotal = stats.weeklyActivity.reduce((sum, d) => sum + d.count, 0);
  const maxDayCount = Math.max(1, ...stats.weeklyActivity.map((d) => d.count));
  const activeDay = stats.weeklyActivity.find((d) => d.key === selectedDayKey) ?? null;

  const subjectBreakdown = useMemo(
    () =>
      subjects.map((subject, idx) => {
        const subjectCards = cards.filter((c) => c.subjectId === subject.id);
        const studied = subjectCards.filter((c) => c.status !== 'new').length;
        const known = subjectCards.filter((c) => c.status === 'known').length;
        const pct =
          subjectCards.length === 0 ? 0 : Math.round((studied / subjectCards.length) * 100);
        return {
          subject,
          total: subjectCards.length,
          studied,
          known,
          pct,
          barTone: idx % 2 === 1 ? 'secondary' : 'primary',
        };
      }),
    [subjects, cards]
  );

  const dailyPct = Math.min(100, Math.round((stats.studiedToday / Math.max(1, dailyGoal)) * 100));

  return (
    <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
      {/* Top App Bar */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-2 sticky top-0 z-20">
        <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
          Study Progress
        </h1>
        <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap shrink-0">
          {stats.streakDays}-day streak
        </span>
      </header>

      <main className="flex-1 p-4 md:p-gutter-lg pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10 max-w-6xl w-full mx-auto flex flex-col gap-4 md:gap-gutter-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-gutter-md">
          {/* Mastery Overview Card */}
          <section className="rounded-xl md:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Overall Mastery
                </p>
                <p className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {overallPct}%
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-mono-md text-success tabular-nums">
                  {knownCount} Known
                </p>
                <p className="font-mono text-mono-md text-warning tabular-nums">
                  {practiceCount} Need Practice
                </p>
                <p className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {notStudiedCount} Not Studied
                </p>
              </div>
            </div>
            <div className="w-full h-2.5 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant overflow-hidden flex">
              <div
                className="h-full bg-success transition-all duration-300"
                style={{ width: `${knownPct}%` }}
              />
              <div
                className="h-full bg-warning transition-all duration-300"
                style={{ width: `${practicePct}%` }}
              />
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {studiedCount} of {totalCards} {totalCards === 1 ? 'flashcard' : 'flashcards'} studied · Best streak: {stats.bestStreak} {stats.bestStreak === 1 ? 'day' : 'days'}.
            </p>
          </section>

          {/* Daily Goal Card */}
          <section className="rounded-xl md:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Today&apos;s Goal
                </p>
                <p className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {stats.studiedToday} / {dailyGoal}
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                <Icon name="local_fire_department" className="text-[22px]" />
              </div>
            </div>
            <div className="w-full h-2.5 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant overflow-hidden">
              <div
                className="h-full rounded-full bg-light-secondary dark:bg-dark-secondary transition-all duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {stats.studiedToday >= dailyGoal
                  ? 'Daily goal reached!'
                  : `${dailyGoal - stats.studiedToday} more ${
                      dailyGoal - stats.studiedToday === 1 ? 'card' : 'cards'
                    } to hit your goal`}
              </span>
              {practiceCount > 0 && (
                <button
                  type="button"
                  onClick={onStudyPractice}
                  className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer whitespace-nowrap"
                >
                  Practice {practiceCount}
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Status Summary Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-gutter-sm">
          {[
            { label: 'Total Cards', value: totalCards, tone: 'text-light-on-surface dark:text-dark-on-surface' },
            { label: 'Studied', value: studiedCount, tone: 'text-light-primary dark:text-dark-primary' },
            { label: 'Known', value: knownCount, tone: 'text-success' },
            { label: 'Not Studied', value: notStudiedCount, tone: 'text-light-on-surface-variant dark:text-dark-on-surface-variant' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-3.5 md:p-3 shadow-sm"
            >
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.label}
              </p>
              <p className={`font-headline text-headline-sm tabular-nums mt-0.5 ${item.tone}`}>
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* Weekly Activity Bar Chart */}
        <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Weekly Activity
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {activeDay
                ? `${activeDay.fullLabel}: ${activeDay.count} ${activeDay.count === 1 ? 'card' : 'cards'}`
                : `${weeklyTotal} ${weeklyTotal === 1 ? 'card' : 'cards'}`}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-24 md:h-32 pt-2">
            {stats.weeklyActivity.map((day) => {
              const heightPct = day.count === 0 ? 8 : Math.max(12, Math.round((day.count / maxDayCount) * 95));
              const isMax = day.count === maxDayCount && day.count > 0;
              const isSelected = selectedDayKey === day.key;
              const barColor =
                day.count === 0
                  ? 'bg-light-surface-variant dark:bg-dark-surface-variant'
                  : isSelected || isMax
                  ? 'bg-light-secondary dark:bg-dark-secondary'
                  : day.count >= maxDayCount * 0.75
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : day.count >= maxDayCount * 0.55
                  ? 'bg-light-primary/50 dark:bg-dark-primary/60'
                  : 'bg-light-primary/30 dark:bg-dark-primary/35';

              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDayKey((prev) => (prev === day.key ? null : day.key))}
                  aria-label={`${day.fullLabel}: ${day.count} cards studied`}
                  className="flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary rounded"
                >
                  <div
                    className={`w-full max-w-[24px] rounded-t transition-all duration-200 ${barColor} ${
                      isSelected ? 'ring-2 ring-light-primary/40' : 'group-hover:opacity-85'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span
                    className={`font-label text-label-sm ${
                      isSelected
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-gutter-md">
          {/* Subject Mastery Breakdown */}
          <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              By Subject
            </h2>

            {subjectBreakdown.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Add subjects and flashcards to see mastery breakdowns.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {subjectBreakdown.map(({ subject, total, studied, pct, barTone }) => (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => onStudySubject(subject.id)}
                    className="w-full text-left flex flex-col gap-1 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors truncate min-w-0">
                        {subject.name}
                      </span>
                      <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0 whitespace-nowrap">
                        {pct}% · {studied}/{total}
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

          {/* Recent Study Sessions */}
          <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Recent Sessions
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {studySessions.length} logged
              </span>
            </div>

            {studySessions.length === 0 ? (
              <div className="rounded bg-light-surface-container-low dark:bg-dark-surface-container-high border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-4 text-center">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Complete a study session or practice quiz to see your history here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {studySessions.slice(0, 6).map((session) => (
                  <li
                    key={session.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm whitespace-nowrap">
                          {MODE_LABELS[session.mode]}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {session.subjectLabel}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        {formatShortDate(session.completedAt)} · {session.cardsReviewed} reviewed
                      </p>
                    </div>
                    <div className="text-right shrink-0 font-mono text-mono-md tabular-nums">
                      <span className="text-success">{session.knownCount}✓</span>
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant mx-1">/</span>
                      <span className="text-warning">{session.practiceCount}↻</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
