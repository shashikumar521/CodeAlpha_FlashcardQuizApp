import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CardStatus, Flashcard, StudyMode, Subject } from '../types';
import { shuffleArray } from '../utils/storage';
import { Icon } from './Icon';
import { StatusBadge } from './StatusBadge';

interface StudyViewProps {
  cards: Flashcard[];
  subjects: Subject[];
  initialSubjectFilter: string; // 'all' | 'practice' | subject.id
  initialFocusCardId?: string;
  defaultStudyMode: StudyMode;
  shuffleByDefault: boolean;
  showNotesOnFlip: boolean;
  onChangeSubjectFilter: (filter: string) => void;
  onRateCard: (cardId: string, status: CardStatus) => void;
  onCompleteSession: (summary: {
    mode: StudyMode;
    subjectLabel: string;
    cardsReviewed: number;
    knownCount: number;
    practiceCount: number;
  }) => void;
  onBack: () => void;
  onStartQuiz: (subjectFilter: string) => void;
  onAddCard: () => void;
}

export const StudyView: React.FC<StudyViewProps> = ({
  cards,
  subjects,
  initialSubjectFilter,
  initialFocusCardId,
  defaultStudyMode,
  shuffleByDefault,
  showNotesOnFlip,
  onChangeSubjectFilter,
  onRateCard,
  onCompleteSession,
  onBack,
  onStartQuiz,
  onAddCard,
}) => {
  const effectiveInitialMode: StudyMode =
    defaultStudyMode === 'normal' && shuffleByDefault ? 'shuffle' : defaultStudyMode;
  const [mode, setMode] = useState<StudyMode>(effectiveInitialMode);
  const [isShuffled, setIsShuffled] = useState<boolean>(
    effectiveInitialMode === 'shuffle' || shuffleByDefault
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [noteVisible, setNoteVisible] = useState(showNotesOnFlip);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionRatings, setSessionRatings] = useState<Record<string, 'known' | 'practice'>>({});
  const [sessionLogged, setSessionLogged] = useState(false);
  const [deckPickerOpen, setDeckPickerOpen] = useState(false);
  const [deckOrder, setDeckOrder] = useState<string[]>([]);
  const pickerRef = useRef<HTMLDivElement>(null);

  const sessionStats = useMemo(() => {
    let known = 0;
    let practice = 0;
    Object.values(sessionRatings).forEach((val) => {
      if (val === 'known') known += 1;
      else practice += 1;
    });
    return { known, practice };
  }, [sessionRatings]);

  const subjectById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  // Filter candidate cards based on active deck filter + study mode
  const filteredPool = useMemo(() => {
    let base = cards;
    if (initialSubjectFilter === 'practice') {
      base = cards.filter((c) => c.status === 'practice');
    } else if (initialSubjectFilter !== 'all') {
      base = cards.filter((c) => c.subjectId === initialSubjectFilter);
    }
    if (mode === 'quick') {
      return base.filter((c) => c.status === 'practice');
    }
    return base;
  }, [cards, initialSubjectFilter, mode]);

  // Build stable deck order when filter/mode/shuffle changes
  useEffect(() => {
    let ids = filteredPool.map((c) => c.id);
    if (isShuffled || mode === 'shuffle') {
      ids = shuffleArray(ids);
    }
    if (initialFocusCardId && ids.includes(initialFocusCardId)) {
      ids = [initialFocusCardId, ...ids.filter((id) => id !== initialFocusCardId)];
    }
    setDeckOrder(ids);
    setCurrentIndex(0);
    setFlipped(false);
    setNoteVisible(showNotesOnFlip);
    setSessionDone(false);
    setSessionRatings({});
    setSessionLogged(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSubjectFilter, mode, isShuffled, initialFocusCardId, showNotesOnFlip]);

  // Close deck picker dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!deckPickerOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setDeckPickerOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDeckPickerOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [deckPickerOpen]);

  const cardById = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const deckCards = deckOrder
    .map((id) => cardById.get(id))
    .filter((c): c is Flashcard => Boolean(c));

  const safeIndex = Math.min(currentIndex, Math.max(0, deckCards.length - 1));
  const activeCard = deckCards[safeIndex];
  const progressPct =
    deckCards.length === 0 ? 0 : Math.round(((safeIndex + 1) / deckCards.length) * 100);

  const activeDeckTitle =
    initialSubjectFilter === 'all'
      ? 'All Subjects'
      : initialSubjectFilter === 'practice'
      ? 'Need Practice'
      : subjectById.get(initialSubjectFilter)?.name ?? 'Study Deck';

  const handleFlip = () => {
    setFlipped((prev) => !prev);
  };

  const handleNext = () => {
    if (deckCards.length === 0) return;
    if (safeIndex + 1 >= deckCards.length) {
      setSessionDone(true);
      if (!sessionLogged) {
        setSessionLogged(true);
        const totalReviewed = sessionStats.known + sessionStats.practice;
        onCompleteSession({
          mode,
          subjectLabel: activeDeckTitle,
          cardsReviewed: Math.max(deckCards.length, totalReviewed),
          knownCount: sessionStats.known,
          practiceCount: sessionStats.practice,
        });
      }
    } else {
      setCurrentIndex(safeIndex + 1);
      setFlipped(false);
      setNoteVisible(showNotesOnFlip);
    }
  };

  const handlePrevious = () => {
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
      setFlipped(false);
      setNoteVisible(showNotesOnFlip);
    }
  };

  const handleMark = (status: 'known' | 'practice') => {
    if (!activeCard) return;
    const alreadyRatedSame = sessionRatings[activeCard.id] === status;
    if (!alreadyRatedSame) {
      onRateCard(activeCard.id, status);
    }
    const nextRatings = { ...sessionRatings, [activeCard.id]: status };
    setSessionRatings(nextRatings);

    let nextKnown = 0;
    let nextPractice = 0;
    Object.values(nextRatings).forEach((val) => {
      if (val === 'known') nextKnown += 1;
      else nextPractice += 1;
    });

    if (flipped) {
      if (safeIndex + 1 >= deckCards.length) {
        setSessionDone(true);
        if (!sessionLogged) {
          setSessionLogged(true);
          onCompleteSession({
            mode,
            subjectLabel: activeDeckTitle,
            cardsReviewed: Math.max(deckCards.length, nextKnown + nextPractice),
            knownCount: nextKnown,
            practiceCount: nextPractice,
          });
        }
      } else {
        setCurrentIndex(safeIndex + 1);
        setFlipped(false);
        setNoteVisible(showNotesOnFlip);
      }
    }
  };

  const handleRestart = () => {
    const ids = filteredPool.map((c) => c.id);
    setDeckOrder(isShuffled || mode === 'shuffle' ? shuffleArray(ids) : ids);
    setCurrentIndex(0);
    setFlipped(false);
    setNoteVisible(showNotesOnFlip);
    setSessionDone(false);
    setSessionRatings({});
    setSessionLogged(false);
  };

  // Keyboard shortcuts for desktop study flow
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLButtonElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLAnchorElement
      ) {
        return;
      }
      if (sessionDone || !activeCard || deckPickerOpen) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === '1') {
        handleMark('practice');
      } else if (e.key === '2') {
        handleMark('known');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Study Top Bar */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant/70 dark:border-dark-outline-variant px-3 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between sticky top-0 z-20">
        <button
          type="button"
          aria-label="Back to Home"
          onClick={onBack}
          className="inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
        >
          <Icon name="arrow_back" className="text-[22px]" />
        </button>

        <div className="relative flex flex-col items-center min-w-0 flex-1 px-2" ref={pickerRef}>
          <button
            type="button"
            onClick={() => setDeckPickerOpen((prev) => !prev)}
            className="inline-flex items-center gap-0.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary cursor-pointer max-w-full sm:max-w-xs"
          >
            <span className="truncate">{activeDeckTitle}</span>
            <Icon name="expand_more" className="text-[16px] shrink-0" />
          </button>
          <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
            {deckCards.length === 0 ? '0 cards' : `Card ${safeIndex + 1} of ${deckCards.length}`}
          </span>

          {deckPickerOpen && (
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-60 max-w-[calc(100vw-2rem)] max-h-[60dvh] overflow-y-auto rounded-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-lg z-40 py-1.5 animate-surface-enter">
              <button
                type="button"
                onClick={() => {
                  onChangeSubjectFilter('all');
                  setDeckPickerOpen(false);
                }}
                className={`w-full text-left px-4 py-2 font-label text-label-md flex items-center justify-between cursor-pointer ${
                  initialSubjectFilter === 'all'
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low/70'
                }`}
              >
                <span>All Subjects</span>
                <span className="font-mono text-mono-md tabular-nums">{cards.length}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeSubjectFilter('practice');
                  setDeckPickerOpen(false);
                }}
                className={`w-full text-left px-4 py-2 font-label text-label-md flex items-center justify-between cursor-pointer ${
                  initialSubjectFilter === 'practice'
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low/70'
                }`}
              >
                <span>Need Practice</span>
                <span className="font-mono text-mono-md tabular-nums">
                  {cards.filter((c) => c.status === 'practice').length}
                </span>
              </button>
              <div className="my-1 border-t border-light-outline-variant dark:border-dark-outline-variant" />
              {subjects.map((subj) => {
                const count = cards.filter((c) => c.subjectId === subj.id).length;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => {
                      onChangeSubjectFilter(subj.id);
                      setDeckPickerOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 font-label text-label-md flex items-center justify-between cursor-pointer ${
                      initialSubjectFilter === subj.id
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low/70'
                    }`}
                  >
                    <span className="truncate">{subj.name}</span>
                    <span className="font-mono text-mono-md tabular-nums ml-2">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={isShuffled ? 'Shuffle active (click to disable)' : 'Shuffle deck'}
            aria-pressed={isShuffled}
            onClick={() => {
              const nextShuffled = !isShuffled;
              setIsShuffled(nextShuffled);
              if (!nextShuffled && mode === 'shuffle') {
                setMode('normal');
              } else if (nextShuffled && mode === 'normal') {
                setMode('shuffle');
              }
            }}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full cursor-pointer transition-colors ${
              isShuffled
                ? 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <Icon name="shuffle" className="text-[20px]" />
          </button>
          <button
            type="button"
            aria-label="Restart session"
            onClick={handleRestart}
            className="inline-flex items-center justify-center w-10 h-10 -mr-2 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer transition-colors"
          >
            <Icon name="restart_alt" className="text-[20px]" />
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-light-surface-variant dark:bg-dark-surface-variant">
        <div
          className="h-full bg-light-secondary dark:bg-dark-secondary transition-all duration-300"
          style={{ width: `${sessionDone ? 100 : progressPct}%` }}
        />
      </div>

      {/* Immersive Study Area */}
      <main className="flex-1 px-4 py-3.5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:p-gutter-lg md:pb-10 max-w-2xl w-full mx-auto flex flex-col justify-between gap-3.5 md:gap-gutter-md">
        {/* Single-Row Mode Strip on Mobile, Wrapped on Tablet+ */}
        <div className="flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            type="button"
            onClick={() => {
              setMode('normal');
              setIsShuffled(false);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'normal'
                ? 'bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="sm:hidden">Study</span>
            <span className="hidden sm:inline">Normal Study</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('shuffle');
              setIsShuffled(true);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'shuffle'
                ? 'bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="sm:hidden">Shuffle</span>
            <span className="hidden sm:inline">Shuffle Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('quick')}
            className={`shrink-0 px-3 py-1.5 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'quick'
                ? 'bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="sm:hidden">Quick</span>
            <span className="hidden sm:inline">Quick Review</span>
          </button>
          <button
            type="button"
            onClick={() => onStartQuiz(initialSubjectFilter)}
            className="shrink-0 px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-secondary dark:text-dark-secondary font-label text-label-sm hover:border-light-secondary transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Icon name="quiz" className="text-[14px]" />
            <span className="sm:hidden">Quiz</span>
            <span className="hidden sm:inline">Practice Quiz</span>
          </button>
        </div>

        {/* Empty Deck */}
        {deckCards.length === 0 ? (
          <section className="my-auto rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Icon name={mode === 'quick' ? 'verified' : 'style'} className="text-[24px]" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                {mode === 'quick' ? 'No cards need practice' : 'No cards in this deck'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {mode === 'quick'
                  ? 'Great job! Switch to Normal Study to review all cards in this deck.'
                  : 'Switch to another subject or create a new flashcard to start studying.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-1">
              {mode === 'quick' ? (
                <button
                  type="button"
                  onClick={() => setMode('normal')}
                  className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
                >
                  Switch to Normal Study
                </button>
              ) : (
                <>
                  {initialSubjectFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onChangeSubjectFilter('all')}
                      className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
                    >
                      Study All Subjects
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onAddCard}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
                  >
                    <Icon name="add" className="text-[18px]" />
                    <span>Add Flashcard</span>
                  </button>
                </>
              )}
            </div>
          </section>
        ) : sessionDone ? (
          /* Session Complete Card */
          <section className="my-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-md flex flex-col items-center text-center gap-4 animate-surface-enter">
            <div className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <Icon name="verified" className="text-[28px]" />
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Session Complete
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {deckCards.length === 1
                  ? `You finished 1 card in ${activeDeckTitle}.`
                  : `You finished all ${deckCards.length} cards in ${activeDeckTitle}.`}
              </p>
            </div>
            <div className="w-full grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-md bg-success-container/60 dark:bg-success/15 p-3 text-center">
                <p className="font-headline text-headline-md text-on-success-container dark:text-success-container tabular-nums">
                  {sessionStats.known}
                </p>
                <p className="font-label text-label-sm text-on-success-container dark:text-success-container">
                  Marked Known
                </p>
              </div>
              <div className="rounded-md bg-warning-container/70 dark:bg-warning/15 p-3 text-center">
                <p className="font-headline text-headline-md text-on-warning-container dark:text-warning-container tabular-nums">
                  {sessionStats.practice}
                </p>
                <p className="font-label text-label-sm text-on-warning-container dark:text-warning-container">
                  Need Practice
                </p>
              </div>
            </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
              >
                <Icon name="restart_alt" className="text-[18px]" />
                <span>Study Again</span>
              </button>
              <button
                type="button"
                onClick={() => onStartQuiz(initialSubjectFilter)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                <Icon name="quiz" className="text-[18px]" />
                <span>Take Practice Quiz</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Large Centered Flip Flashcard */}
            <div className="flip-scene flex-1 min-h-[270px] sm:min-h-[340px] lg:min-h-[400px] my-auto flex flex-col justify-center">
              <div className={`flip-card flex-1 grid max-h-[460px] ${flipped ? 'is-flipped' : ''}`}>
                {/* Question Face */}
                <article
                  className="flip-face flip-face-front col-start-1 row-start-1 rounded-2xl md:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant shadow-[0_6px_24px_rgba(0,35,111,0.07)] p-5 sm:p-gutter-lg flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-[11px] uppercase tracking-wide">
                      Question
                    </span>
                    <StatusBadge status={activeCard.status} />
                  </div>

                  <button
                    type="button"
                    onClick={handleFlip}
                    aria-label="Reveal answer"
                    className="my-auto py-3 sm:py-4 w-full max-h-[240px] overflow-y-auto text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary rounded-md"
                  >
                    <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary mb-2 break-words">
                      {subjectById.get(activeCard.subjectId)?.name ?? 'Deck'} · {activeCard.category}
                    </p>
                    <h1 className="font-headline text-[19px] leading-[27px] font-semibold sm:text-headline-md lg:text-[26px] lg:leading-[34px] text-light-on-surface dark:text-dark-on-surface text-balance break-words">
                      {activeCard.question}
                    </h1>
                  </button>

                  <button
                    type="button"
                    onClick={handleFlip}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl md:rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 transition-colors cursor-pointer"
                  >
                    <Icon name="visibility" className="text-[20px]" />
                    <span>Show Answer</span>
                  </button>
                </article>

                {/* Answer Face */}
                <article
                  className="flip-face flip-face-back col-start-1 row-start-1 rounded-2xl md:rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-high border-2 border-light-secondary dark:border-dark-secondary shadow-[0_6px_24px_rgba(75,65,225,0.12)] p-5 sm:p-gutter-lg flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary font-label text-[11px] uppercase tracking-wide">
                      Answer
                    </span>
                    <button
                      type="button"
                      onClick={handleFlip}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full md:rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm cursor-pointer hover:bg-light-surface-container-low"
                    >
                      <Icon name="flip" className="text-[15px]" />
                      <span>Question</span>
                    </button>
                  </div>

                  <div className="my-auto flex flex-col gap-3 overflow-y-auto max-h-[260px] pr-0.5 min-w-0">
                    <h2 className="font-headline text-[17px] leading-[25px] font-medium sm:text-headline-sm lg:text-headline-md text-light-on-surface dark:text-dark-on-surface text-pretty break-words">
                      {activeCard.answer}
                    </h2>

                    {activeCard.notes && (
                      noteVisible ? (
                        <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                              Note
                            </span>
                            <button
                              type="button"
                              onClick={() => setNoteVisible(false)}
                              className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline cursor-pointer"
                            >
                              Hide
                            </button>
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                            {activeCard.notes}
                          </p>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setNoteVisible(true)}
                          className="self-start inline-flex items-center gap-1 font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer"
                        >
                          <Icon name="info" className="text-[16px]" />
                          <span>Show Note</span>
                        </button>
                      )
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <button
                      type="button"
                      onClick={() => handleMark('practice')}
                      className="inline-flex items-center justify-center gap-1.5 py-3 rounded bg-warning-container text-on-warning-container font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <Icon name="flag" className="text-[18px]" />
                      <span>Practice</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMark('known')}
                      className="inline-flex items-center justify-center gap-1.5 py-3 rounded bg-success text-on-success font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <Icon name="check_circle" className="text-[18px]" />
                      <span>Known</span>
                    </button>
                  </div>
                </article>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-col gap-2.5">
              {!flipped && (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleMark('practice')}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl md:rounded bg-warning-container text-on-warning-container font-label text-label-md sm:text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Icon name="flag" className="text-[17px]" />
                    <span>Need Practice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMark('known')}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl md:rounded bg-success-container text-on-success-container font-label text-label-md sm:text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Icon name="check_circle" className="text-[17px]" />
                    <span>Known</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={handlePrevious}
                  className="min-h-[46px] inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl md:rounded border border-light-outline-variant/80 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
                >
                  <Icon name="arrow_back" className="text-[18px]" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl md:rounded font-label text-label-lg transition-colors cursor-pointer ${
                    flipped
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container'
                      : 'border border-light-outline-variant/80 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <span>{safeIndex + 1 >= deckCards.length ? 'Finish' : flipped ? 'Next Card' : 'Next'}</span>
                  <Icon name="arrow_forward" className="text-[18px]" />
                </button>
              </div>
              <p className="hidden lg:block text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Shortcuts: Space to flip · ← / → to navigate · 1 Practice · 2 Known
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
