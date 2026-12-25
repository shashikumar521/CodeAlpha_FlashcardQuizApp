import React, { useMemo, useState } from 'react';
import { CardStatus, Flashcard, Subject } from '../types';
import { shuffleArray } from '../utils/storage';
import { Icon } from './Icon';

interface QuizQuestion {
  card: Flashcard;
  options: { label: string; text: string; isCorrect: boolean }[];
}

interface PracticeQuizViewProps {
  cards: Flashcard[];
  subjects: Subject[];
  subjectFilter: string;
  onChangeSubjectFilter: (filter: string) => void;
  onExit: () => void;
  onRecordResult: (cardId: string, status: CardStatus) => void;
  onCompleteQuiz: (summary: {
    subjectLabel: string;
    cardsReviewed: number;
    knownCount: number;
    practiceCount: number;
  }) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function buildQuizQuestions(pool: Flashcard[], allCards: Flashcard[], limit = 10): QuizQuestion[] {
  const uniqueByAnswer = pool.filter(
    (c) => c.answer.trim().length > 0 && c.question.trim().length > 0
  );
  const ordered = shuffleArray(uniqueByAnswer).slice(0, Math.min(limit, uniqueByAnswer.length));

  return ordered.map((card) => {
    const targetLen = card.answer.length;
    const byCloseness = (a: Flashcard, b: Flashcard) =>
      Math.abs(a.answer.length - targetLen) - Math.abs(b.answer.length - targetLen);

    const sameCategory = allCards
      .filter(
        (c) =>
          c.id !== card.id &&
          c.subjectId === card.subjectId &&
          c.category === card.category &&
          c.answer.trim().toLowerCase() !== card.answer.trim().toLowerCase()
      )
      .sort(byCloseness);

    const sameSubject = allCards
      .filter(
        (c) =>
          c.id !== card.id &&
          c.subjectId === card.subjectId &&
          c.category !== card.category &&
          c.answer.trim().toLowerCase() !== card.answer.trim().toLowerCase()
      )
      .sort(byCloseness);

    const otherSubject = allCards
      .filter(
        (c) =>
          c.id !== card.id &&
          c.subjectId !== card.subjectId &&
          c.answer.trim().toLowerCase() !== card.answer.trim().toLowerCase()
      )
      .sort(byCloseness);

    const seen = new Set([card.answer.trim().toLowerCase()]);
    const distractors: Flashcard[] = [];
    for (const candidate of [...sameCategory, ...sameSubject, ...otherSubject]) {
      const key = candidate.answer.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      distractors.push(candidate);
      if (distractors.length === 3) break;
    }

    const rawOptions = shuffleArray([
      { text: card.answer, isCorrect: true },
      ...distractors.map((d) => ({ text: d.answer, isCorrect: false })),
    ]);

    return {
      card,
      options: rawOptions.map((opt, idx) => ({
        label: OPTION_LETTERS[idx] ?? String(idx + 1),
        text: opt.text,
        isCorrect: opt.isCorrect,
      })),
    };
  });
}

export const PracticeQuizView: React.FC<PracticeQuizViewProps> = ({
  cards,
  subjects,
  subjectFilter,
  onChangeSubjectFilter,
  onExit,
  onRecordResult,
  onCompleteQuiz,
}) => {
  const [attemptKey, setAttemptKey] = useState(0);
  const [customPoolIds, setCustomPoolIds] = useState<string[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const subjectById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const { quizQuestions, isFilterEmpty } = useMemo(() => {
    let pool = cards;
    if (customPoolIds && customPoolIds.length > 0) {
      pool = cards.filter((c) => customPoolIds.includes(c.id));
    } else if (subjectFilter === 'practice') {
      pool = cards.filter((c) => c.status === 'practice');
    } else if (subjectFilter !== 'all') {
      pool = cards.filter((c) => c.subjectId === subjectFilter);
    }
    const questions = buildQuizQuestions(pool, cards, 10);
    return {
      quizQuestions: questions,
      isFilterEmpty: pool.length === 0 || questions.length === 0,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, subjectFilter, customPoolIds]);

  const currentQuestion = quizQuestions[currentIdx];
  const progressPct =
    quizQuestions.length === 0 ? 0 : Math.round(((currentIdx + (checked ? 1 : 0)) / quizQuestions.length) * 100);

  const handleCheck = () => {
    if (!currentQuestion || !selectedLabel || checked) return;
    const chosen = currentQuestion.options.find((o) => o.label === selectedLabel);
    const isRight = Boolean(chosen?.isCorrect);
    setChecked(true);
    setAnsweredCount((n) => n + 1);
    if (isRight) {
      setCorrectCount((n) => n + 1);
      onRecordResult(currentQuestion.card.id, 'known');
    } else {
      setMissedIds((prev) => [...prev, currentQuestion.card.id]);
      onRecordResult(currentQuestion.card.id, 'practice');
    }
  };

  const subjectLabel =
    customPoolIds && customPoolIds.length > 0
      ? 'Missed Cards Retry'
      : subjectFilter === 'all'
      ? 'All Subjects'
      : subjectFilter === 'practice'
      ? 'Need Practice'
      : subjectById.get(subjectFilter)?.name ?? 'Deck';

  const handleNext = () => {
    if (currentIdx + 1 >= quizQuestions.length) {
      setFinished(true);
      onCompleteQuiz({
        subjectLabel,
        cardsReviewed: quizQuestions.length,
        knownCount: correctCount,
        practiceCount: Math.max(0, quizQuestions.length - correctCount),
      });
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedLabel(null);
      setChecked(false);
    }
  };

  const restartQuiz = (onlyIds: string[] | null = null) => {
    setCustomPoolIds(onlyIds);
    setAttemptKey((k) => k + 1);
    setCurrentIdx(0);
    setSelectedLabel(null);
    setChecked(false);
    setCorrectCount(0);
    setAnsweredCount(0);
    setMissedIds([]);
    setFinished(false);
  };

  if (cards.length < 2) {
    return (
      <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
        <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md flex items-center gap-2 sticky top-0 z-20">
          <button
            type="button"
            aria-label="Exit quiz"
            onClick={onExit}
            className="inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            <Icon name="close" className="text-[22px]" />
          </button>
          <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Practice Quiz
          </h1>
        </header>
        <main className="flex-1 p-gutter-md flex items-center justify-center">
          <div className="max-w-md w-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-center flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Add a few more cards
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              You need at least 2 flashcards in your deck to generate a multiple-choice quiz.
            </p>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
            >
              Back to Study
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
      {/* Distraction-Free Quiz Header */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label="Exit quiz"
            onClick={onExit}
            className="inline-flex items-center justify-center w-10 h-10 -ml-2 shrink-0 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Icon name="close" className="text-[22px]" />
          </button>
          <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
            Practice Quiz
          </h1>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-mono-md tabular-nums whitespace-nowrap shrink-0">
          Score: {correctCount}/{answeredCount}
        </span>
      </header>

      {/* Quiz Progress Bar */}
      {!finished && !isFilterEmpty && (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-4 md:px-gutter-md lg:px-gutter-lg py-2.5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex-1 min-w-[120px] h-2 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant overflow-hidden">
            <div
              className="h-full rounded-full bg-light-secondary dark:bg-dark-secondary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <select
            aria-label="Quiz subject"
            value={subjectFilter}
            onChange={(e) => {
              onChangeSubjectFilter(e.target.value);
              restartQuiz(null);
            }}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-2 py-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface max-w-[140px] sm:max-w-none"
          >
            <option value="all">All Subjects</option>
            <option value="practice">Need Practice</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.shortName}
              </option>
            ))}
          </select>
          <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
            {currentIdx + 1} / {quizQuestions.length}
          </span>
        </div>
      )}

      {finished ? (
        <main className="flex-1 p-4 md:p-gutter-md lg:p-gutter-lg max-w-2xl w-full mx-auto flex flex-col gap-4 md:gap-gutter-md justify-center">
          <section className="rounded-2xl md:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-6 md:p-gutter-lg shadow-sm flex flex-col items-center text-center gap-4 animate-surface-enter">
            <div className="w-14 h-14 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Icon name="verified" className="text-[28px]" />
            </div>
            <div>
              <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Quiz Complete
              </p>
              <h2 className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums mt-0.5">
                {quizQuestions.length === 0 ? 0 : Math.round((correctCount / quizQuestions.length) * 100)}%
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                You answered {correctCount} of {quizQuestions.length}{' '}
                {quizQuestions.length === 1 ? 'question' : 'questions'} correctly.
              </p>
            </div>

            {missedIds.length > 0 && (
              <div className="w-full text-left border-t border-light-outline-variant dark:border-dark-outline-variant pt-4 flex flex-col gap-2">
                <h3 className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Cards to review ({missedIds.length})
                </h3>
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {missedIds.map((id) => {
                    const card = cards.find((c) => c.id === id);
                    if (!card) return null;
                    return (
                      <div key={id} className="py-2">
                        <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                          {card.question}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                          {card.answer}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {missedIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => restartQuiz(missedIds)}
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl md:rounded bg-warning-container text-on-warning-container font-label text-label-lg cursor-pointer"
                >
                  <Icon name="flag" className="text-[18px]" />
                  <span>Retry Missed ({missedIds.length})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => restartQuiz(null)}
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl md:rounded border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
                >
                  <Icon name="refresh" className="text-[18px]" />
                  <span>Retake Quiz</span>
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl md:rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                <span>Done</span>
              </button>
            </div>
          </section>
        </main>
      ) : isFilterEmpty || !currentQuestion ? (
        <main className="flex-1 p-gutter-md md:p-gutter-lg flex items-center justify-center">
          <div className="max-w-md w-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-center flex flex-col gap-3 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center mx-auto">
              <Icon name="quiz" className="text-[24px]" />
            </div>
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              {subjectFilter === 'practice'
                ? 'No cards need practice'
                : 'No cards in this quiz filter'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {subjectFilter === 'practice'
                ? 'Great work! Switch to All Subjects to test your full deck.'
                : 'Add flashcards to this subject or switch to All Subjects.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onChangeSubjectFilter('all');
                  restartQuiz(null);
                }}
                className="flex-1 px-4 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                Quiz All Subjects
              </button>
              <button
                type="button"
                onClick={onExit}
                className="flex-1 px-4 py-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
              >
                Back to Study
              </button>
            </div>
          </div>
        </main>
      ) : (
        <>
          <main className="flex-1 p-4 md:p-gutter-lg pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-28 max-w-3xl w-full mx-auto flex flex-col gap-4 md:gap-gutter-md">
            {/* Question Card */}
            <section className="rounded-2xl md:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-5 md:p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                {subjectById.get(currentQuestion.card.subjectId)?.name ?? 'Deck'} ·{' '}
                {currentQuestion.card.category}
              </span>
              <h2 className="font-headline text-[19px] leading-[27px] md:text-headline-md text-light-on-surface dark:text-dark-on-surface text-pretty break-words">
                {currentQuestion.card.question}
              </h2>
            </section>

            {/* Multiple Choice Options */}
            <section aria-label="Answer choices" className="flex flex-col gap-3">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedLabel === opt.label;
                let containerClass =
                  'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-secondary';
                let badgeClass =
                  'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant';
                let textClass = 'font-body text-body-md lg:text-body-lg text-light-on-surface dark:text-dark-on-surface';
                let trailingIcon: React.ReactNode = null;

                if (checked) {
                  if (opt.isCorrect) {
                    containerClass = 'bg-success-container/70 border-2 border-success';
                    badgeClass = 'bg-success text-on-success';
                    textClass = 'font-label text-label-lg text-on-success-container';
                    trailingIcon = <Icon name="check_circle" className="text-[20px] text-success shrink-0" />;
                  } else if (isSelected && !opt.isCorrect) {
                    containerClass = 'bg-light-error-container/80 border-2 border-light-error';
                    badgeClass = 'bg-light-error text-light-on-error';
                    textClass = 'font-label text-label-lg text-light-on-error-container';
                    trailingIcon = <Icon name="close" className="text-[20px] text-light-error shrink-0" />;
                  } else {
                    containerClass =
                      'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant opacity-60';
                  }
                } else if (isSelected) {
                  containerClass =
                    'bg-light-secondary-container dark:bg-dark-secondary-container border-2 border-light-secondary dark:border-dark-secondary';
                  badgeClass =
                    'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary';
                  textClass =
                    'font-label text-label-lg text-light-on-secondary-container dark:text-dark-on-secondary-container';
                  trailingIcon = (
                    <Icon name="check_circle" className="text-[20px] text-light-secondary dark:text-dark-secondary shrink-0" />
                  );
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={checked}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedLabel(opt.label)}
                    className={`w-full min-h-[56px] md:min-h-0 text-left rounded-xl md:rounded-md p-4 md:p-gutter-md flex items-center justify-between gap-3 transition-colors ${
                      checked ? 'cursor-default' : 'cursor-pointer'
                    } ${containerClass}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full font-mono text-mono-md flex items-center justify-center shrink-0 ${badgeClass}`}
                      >
                        {opt.label}
                      </span>
                      <span className={`${textClass} break-words min-w-0`}>{opt.text}</span>
                    </div>
                    {trailingIcon}
                  </button>
                );
              })}
            </section>

            {/* Feedback Note */}
            {checked && currentQuestion.card.notes && (
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-start gap-2.5 animate-surface-enter">
                <Icon name="info" className="text-[18px] text-light-secondary dark:text-dark-secondary mt-0.5 shrink-0" />
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {currentQuestion.card.notes}
                </p>
              </div>
            )}
          </main>

          {/* Sticky Bottom Action */}
          <footer className="fixed bottom-0 inset-x-0 md:left-20 lg:left-64 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="max-w-3xl mx-auto">
              {!checked ? (
                <button
                  type="button"
                  disabled={!selectedLabel}
                  onClick={handleCheck}
                  className="w-full min-h-[50px] md:min-h-0 inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl md:rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span>Check Answer</span>
                  <Icon name="arrow_forward" className="text-[18px]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full min-h-[50px] md:min-h-0 inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl md:rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span>
                    {currentIdx + 1 >= quizQuestions.length ? 'View Results' : 'Next Question'}
                  </span>
                  <Icon name="arrow_forward" className="text-[18px]" />
                </button>
              )}
            </div>
          </footer>
        </>
      )}
    </div>
  );
};
