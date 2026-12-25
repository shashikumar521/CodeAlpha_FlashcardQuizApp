import React, { useMemo, useState } from 'react';
import { CardStatus, Flashcard, Subject } from '../types';
import { Icon } from './Icon';
import { StatusBadge } from './StatusBadge';

interface FlashcardFormViewProps {
  mode: 'add' | 'edit';
  initialCard?: Flashcard;
  subjects: Subject[];
  defaultSubjectId?: string;
  onSave: (payload: {
    question: string;
    answer: string;
    subjectId: string;
    category: string;
    notes: string;
    status: CardStatus;
  }) => void;
  onCancel: () => void;
  onDelete?: (card: Flashcard) => void;
  onQuickAddCategory: (subjectId: string, categoryName: string) => void;
}

export const FlashcardFormView: React.FC<FlashcardFormViewProps> = ({
  mode,
  initialCard,
  subjects,
  defaultSubjectId,
  onSave,
  onCancel,
  onDelete,
  onQuickAddCategory,
}) => {
  const fallbackSubject = initialCard?.subjectId || defaultSubjectId || subjects[0]?.id || '';
  const initialSubjectObj = subjects.find((s) => s.id === fallbackSubject);

  const [question, setQuestion] = useState(initialCard?.question ?? '');
  const [answer, setAnswer] = useState(initialCard?.answer ?? '');
  const [subjectId, setSubjectId] = useState(fallbackSubject);
  const [category, setCategory] = useState(
    initialCard?.category ?? initialSubjectObj?.categories[0] ?? ''
  );
  const [notes, setNotes] = useState(initialCard?.notes ?? '');
  const [status, setStatus] = useState<CardStatus>(initialCard?.status ?? 'new');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId),
    [subjects, subjectId]
  );

  const categories = selectedSubject?.categories ?? [];

  const handleSubjectChange = (nextSubjectId: string) => {
    setSubjectId(nextSubjectId);
    const nextSubject = subjects.find((s) => s.id === nextSubjectId);
    setCategory(nextSubject?.categories[0] ?? '');
    setErrors((prev) => ({ ...prev, subjectId: '', category: '' }));
  };

  const handleQuickCategorySubmit = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed || !subjectId) return;
    const existing = categories.find((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      setCategory(existing);
    } else {
      onQuickAddCategory(subjectId, trimmed);
      setCategory(trimmed);
    }
    setNewCategoryName('');
    setAddingCategory(false);
    setErrors((prev) => ({ ...prev, category: '' }));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!question.trim()) nextErrors.question = 'Please enter a question.';
    if (!answer.trim()) nextErrors.answer = 'Please enter an answer.';
    if (!subjectId) nextErrors.subjectId = 'Please select a subject.';
    if (!category.trim()) nextErrors.category = 'Please choose or add a category.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      question: question.trim(),
      answer: answer.trim(),
      subjectId,
      category: category.trim(),
      notes: notes.trim(),
      status,
    });
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
      {/* Top App Bar */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label="Back to My Flashcards"
            onClick={onCancel}
            className="inline-flex items-center justify-center w-10 h-10 -ml-2 shrink-0 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Icon name="arrow_back" className="text-[22px]" />
          </button>
          <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
            {mode === 'add' ? 'Add Flashcard' : 'Edit Flashcard'}
          </h1>
        </div>

        {mode === 'add' ? (
          <span className="px-2.5 py-0.5 rounded-full bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary font-label text-label-sm whitespace-nowrap shrink-0">
            New Card
          </span>
        ) : (
          initialCard &&
          onDelete && (
            <button
              type="button"
              aria-label="Delete flashcard"
              onClick={() => onDelete(initialCard)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container/40 cursor-pointer"
            >
              <Icon name="delete" className="text-[20px]" />
            </button>
          )
        )}
      </header>

      {/* Form Body */}
      <main className="flex-1 p-4 md:p-gutter-lg pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-28 max-w-3xl w-full mx-auto flex flex-col gap-4 md:gap-gutter-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 md:gap-gutter-md" noValidate>
          {/* Current Status Strip (Edit Mode) */}
          {mode === 'edit' && (
            <div className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Current Status
                </span>
                <StatusBadge status={status} />
              </div>
              <div className="flex items-center gap-1.5">
                {(['new', 'practice', 'known'] as CardStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                      status === s
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {s === 'new' ? 'New' : s === 'practice' ? 'Practice' : 'Known'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Question & Answer Card */}
          <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-4 md:gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="card-question"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Question <span className="text-light-error">*</span>
              </label>
              <textarea
                id="card-question"
                rows={3}
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (errors.question) setErrors((p) => ({ ...p, question: '' }));
                }}
                placeholder="e.g., What is the time complexity of merge sort?"
                className={`w-full rounded-lg md:rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 md:px-3 py-3 md:py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none ${
                  errors.question
                    ? 'border-light-error'
                    : 'border-light-outline-variant/70 dark:border-dark-outline-variant/70 md:border-light-outline-variant md:dark:border-dark-outline-variant'
                }`}
              />
              {errors.question ? (
                <p className="font-body text-body-sm text-light-error">{errors.question}</p>
              ) : (
                mode === 'add' && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Keep the prompt focused on one concept.
                  </p>
                )
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="card-answer"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Answer <span className="text-light-error">*</span>
              </label>
              <textarea
                id="card-answer"
                rows={4}
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  if (errors.answer) setErrors((p) => ({ ...p, answer: '' }));
                }}
                placeholder="Write a clear, concise answer..."
                className={`w-full rounded-lg md:rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 md:px-3 py-3 md:py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none ${
                  errors.answer
                    ? 'border-light-error'
                    : 'border-light-outline-variant/70 dark:border-dark-outline-variant/70 md:border-light-outline-variant md:dark:border-dark-outline-variant'
                }`}
              />
              {errors.answer && (
                <p className="font-body text-body-sm text-light-error">{errors.answer}</p>
              )}
            </div>
          </section>

          {/* Organization Card */}
          <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-4 md:gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Organization
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-gutter-md">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="card-subject"
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Subject <span className="text-light-error">*</span>
                </label>
                <select
                  id="card-subject"
                  value={subjectId}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full rounded-lg md:rounded border border-light-outline-variant/70 dark:border-dark-outline-variant/70 md:border-light-outline-variant md:dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 md:px-3 py-3 md:py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none"
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {subj.name}
                    </option>
                  ))}
                </select>
                {errors.subjectId && (
                  <p className="font-body text-body-sm text-light-error">{errors.subjectId}</p>
                )}
                {subjects.length === 0 && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No subjects available. Create a subject first from Subjects &amp; Categories.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="card-category"
                    className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    Category <span className="text-light-error">*</span>
                  </label>
                  {subjectId && (
                    <button
                      type="button"
                      onClick={() => setAddingCategory((p) => !p)}
                      className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer"
                    >
                      {addingCategory ? 'Cancel' : '+ New Category'}
                    </button>
                  )}
                </div>

                {addingCategory ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleQuickCategorySubmit();
                        }
                      }}
                      placeholder="Enter category name..."
                      className="flex-1 min-w-0 rounded-lg md:rounded border border-light-outline-variant/70 dark:border-dark-outline-variant/70 md:border-light-outline-variant md:dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 md:px-3 py-2.5 md:py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleQuickCategorySubmit}
                      className="min-h-[44px] md:min-h-0 px-4 md:px-3.5 py-2 rounded-lg md:rounded bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  </div>
                ) : (
                  <select
                    id="card-category"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      if (errors.category) setErrors((p) => ({ ...p, category: '' }));
                    }}
                    className="w-full rounded-lg md:rounded border border-light-outline-variant/70 dark:border-dark-outline-variant/70 md:border-light-outline-variant md:dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 md:px-3 py-3 md:py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    {category && !categories.includes(category) && (
                      <option value={category}>{category}</option>
                    )}
                  </select>
                )}
                {errors.category && (
                  <p className="font-body text-body-sm text-light-error">{errors.category}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="card-notes"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Optional Notes
              </label>
              <textarea
                id="card-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add memory cues, examples, or references..."
                className="w-full rounded-lg md:rounded border border-light-outline-variant/70 dark:border-dark-outline-variant/70 md:border-light-outline-variant md:dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 md:px-3 py-3 md:py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none"
              />
            </div>
          </section>

          {/* Validation Banner */}
          {mode === 'add' || hasErrors ? (
            <div
              className={`rounded-md border p-3 flex items-start gap-2.5 ${
                hasErrors
                  ? 'bg-light-error-container border-light-error text-light-on-error-container'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Icon
                name={hasErrors ? 'error' : 'info'}
                className={`text-[18px] mt-0.5 shrink-0 ${
                  hasErrors ? 'text-light-error' : 'text-light-secondary dark:text-dark-secondary'
                }`}
              />
              <p className="font-body text-body-sm text-balance">
                {hasErrors
                  ? 'Please complete the highlighted required fields before saving.'
                  : 'Required fields (*) are validated before saving to your deck.'}
              </p>
            </div>
          ) : null}
        </form>
      </main>

      {/* Sticky Action Bar */}
      <footer className="fixed bottom-0 inset-x-0 md:left-20 lg:left-64 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="max-w-3xl mx-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[48px] inline-flex items-center justify-center px-4 py-3 rounded-xl md:rounded bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/70 dark:border-dark-outline-variant/70 md:border-light-outline-variant md:dark:border-dark-outline-variant font-label text-label-lg cursor-pointer hover:bg-light-surface-container"
          >
            <span>Cancel</span>
          </button>
          <button
            type="button"
            onClick={() => handleSubmit()}
            className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl md:rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer hover:bg-light-primary-container transition-colors"
          >
            <Icon name={mode === 'add' ? 'check' : 'save'} className="text-[18px]" />
            <span>{mode === 'add' ? 'Save Flashcard' : 'Save Changes'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
