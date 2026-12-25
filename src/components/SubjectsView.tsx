import React, { useEffect, useMemo, useState } from 'react';
import { Flashcard, Subject, SubjectAccent } from '../types';
import { getAccentClasses } from '../utils/storage';
import { Icon } from './Icon';

interface SubjectsViewProps {
  subjects: Subject[];
  cards: Flashcard[];
  onBack: () => void;
  onBrowseSubject: (subjectId: string, category?: string) => void;
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onUpdateSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onAddCategory: (subjectId: string, category: string) => void;
  onRemoveCategory: (subjectId: string, category: string) => void;
}

const ICON_OPTIONS = [
  'computer',
  'code',
  'psychology',
  'functions',
  'public',
  'science',
  'menu_book',
  'calculate',
  'translate',
  'history_edu',
];

const ACCENT_OPTIONS: { value: SubjectAccent; label: string }[] = [
  { value: 'primary', label: 'Navy' },
  { value: 'secondary', label: 'Indigo' },
  { value: 'success', label: 'Green' },
  { value: 'warning', label: 'Amber' },
  { value: 'tertiary', label: 'Copper' },
];

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  cards,
  onBack,
  onBrowseSubject,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onAddCategory,
  onRemoveCategory,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [subjectModal, setSubjectModal] = useState<{
    mode: 'add' | 'edit';
    subject?: Subject;
  } | null>(null);
  const [subjName, setSubjName] = useState('');
  const [subjIcon, setSubjIcon] = useState('menu_book');
  const [subjAccent, setSubjAccent] = useState<SubjectAccent>('primary');
  const [subjCategories, setSubjCategories] = useState('');
  const [subjError, setSubjError] = useState('');

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catTargetSubjectId, setCatTargetSubjectId] = useState(subjects[0]?.id ?? '');
  const [catName, setCatName] = useState('');
  const [catError, setCatError] = useState('');

  const allCategories = useMemo(() => {
    const set = new Set<string>();
    subjects.forEach((s) => s.categories.forEach((c) => set.add(c)));
    return Array.from(set);
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    if (selectedCategory === 'all') return subjects;
    return subjects.filter((s) => s.categories.includes(selectedCategory));
  }, [subjects, selectedCategory]);

  const openAddSubject = () => {
    setSubjName('');
    setSubjIcon('menu_book');
    setSubjAccent('primary');
    setSubjCategories('');
    setSubjError('');
    setSubjectModal({ mode: 'add' });
  };

  const openEditSubject = (subject: Subject) => {
    setSubjName(subject.name);
    setSubjIcon(subject.icon);
    setSubjAccent(subject.accent);
    setSubjCategories(subject.categories.join(', '));
    setSubjError('');
    setSubjectModal({ mode: 'edit', subject });
  };

  useEffect(() => {
    if (!subjectModal && !catModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSubjectModal(null);
        setCatModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [subjectModal, catModalOpen]);

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = subjName.trim();
    if (!trimmed) {
      setSubjError('Subject name is required.');
      return;
    }
    const duplicate = subjects.some(
      (s) =>
        s.name.toLowerCase() === trimmed.toLowerCase() &&
        (subjectModal?.mode !== 'edit' || s.id !== subjectModal.subject?.id)
    );
    if (duplicate) {
      setSubjError('A subject with this name already exists.');
      return;
    }

    const cats = subjCategories
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const computedShortName = trimmed.length > 14 ? trimmed.split(/\s+/)[0] : trimmed;

    if (subjectModal?.mode === 'edit' && subjectModal.subject) {
      const nameUnchanged =
        subjectModal.subject.name.toLowerCase() === trimmed.toLowerCase();
      onUpdateSubject({
        ...subjectModal.subject,
        name: trimmed,
        shortName: nameUnchanged ? subjectModal.subject.shortName : computedShortName,
        icon: subjIcon,
        accent: subjAccent,
        categories: cats.length > 0 ? Array.from(new Set(cats)) : ['General'],
      });
    } else {
      onAddSubject({
        name: trimmed,
        shortName: computedShortName,
        icon: subjIcon,
        accent: subjAccent,
        categories: cats.length > 0 ? Array.from(new Set(cats)) : ['General'],
      });
    }
    setSubjectModal(null);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = catName.trim();
    if (!trimmed) {
      setCatError('Please enter a category name.');
      return;
    }
    if (!catTargetSubjectId) {
      setCatError('Please choose a subject.');
      return;
    }
    onAddCategory(catTargetSubjectId, trimmed);
    setCatName('');
    setCatError('');
    setCatModalOpen(false);
  };

  return (
    <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
      {/* Top App Bar */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-2 sticky top-0 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label="Back"
            onClick={onBack}
            className="inline-flex items-center justify-center w-10 h-10 -ml-2 shrink-0 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <Icon name="arrow_back" className="text-[22px]" />
          </button>
          <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
            Subjects &amp; Categories
          </h1>
        </div>
        <button
          type="button"
          aria-label="Add Subject"
          onClick={openAddSubject}
          className="inline-flex items-center gap-1 min-h-[38px] md:min-h-0 px-3.5 md:px-3 py-1.5 rounded-xl md:rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer hover:bg-light-primary-container transition-colors shrink-0"
        >
          <Icon name="add" className="text-[16px]" />
          <span>New</span>
        </button>
      </header>

      <main className="flex-1 p-4 md:p-gutter-lg pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10 max-w-6xl w-full mx-auto flex flex-col gap-4 md:gap-gutter-md">
        {/* Category Quick Filter */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Filter by Category
            </h2>
            <button
              type="button"
              disabled={subjects.length === 0}
              onClick={() => {
                setCatTargetSubjectId(subjects[0]?.id ?? '');
                setCatName('');
                setCatError('');
                setCatModalOpen(true);
              }}
              className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer disabled:opacity-40"
            >
              + Add Category
            </button>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 px-3 py-1.5 rounded-full font-label text-label-md cursor-pointer transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              All Categories
            </button>
            {allCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-full font-label text-label-md cursor-pointer transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Subject Cards */}
        {filteredSubjects.length === 0 ? (
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No subjects match this category filter.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-md cursor-pointer"
            >
              Show All Subjects
            </button>
          </section>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-gutter-md">
            {filteredSubjects.map((subj) => {
              const cardCount = cards.filter((c) => c.subjectId === subj.id).length;
              const accent = getAccentClasses(subj.accent);
              return (
                <article
                  key={subj.id}
                  className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onBrowseSubject(subj.id)}
                      className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
                    >
                      <div
                        className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${accent.iconBg}`}
                      >
                        <Icon name={subj.icon} className="text-[20px]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors">
                          {subj.name}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {cardCount} {cardCount === 1 ? 'flashcard' : 'flashcards'} ·{' '}
                          {subj.categories.length}{' '}
                          {subj.categories.length === 1 ? 'category' : 'categories'}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Edit ${subj.name}`}
                        onClick={() => openEditSubject(subj)}
                        className="w-10 h-10 md:w-9 md:h-9 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
                      >
                        <Icon name="edit" className="text-[18px]" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${subj.name}`}
                        onClick={() => onDeleteSubject(subj)}
                        className="w-10 h-10 md:w-9 md:h-9 rounded-full flex items-center justify-center text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container/40 cursor-pointer"
                      >
                        <Icon name="delete" className="text-[18px]" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {subj.categories.map((cat) => (
                      <div
                        key={cat}
                        className="inline-flex items-center gap-1 max-w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant pl-2.5 pr-1.5 py-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => onBrowseSubject(subj.id, cat)}
                          className="font-label text-label-sm hover:text-light-primary dark:hover:text-dark-primary transition-colors cursor-pointer truncate min-w-0"
                        >
                          {cat}
                        </button>
                        {subj.categories.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove ${cat} from ${subj.name}`}
                            onClick={() => onRemoveCategory(subj.id, cat)}
                            className="w-5 h-5 shrink-0 rounded-full flex items-center justify-center hover:bg-light-error-container hover:text-light-error cursor-pointer"
                          >
                            <Icon name="close" className="text-[12px]" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Add / Edit Subject Modal */}
      {subjectModal && (
        <div
          className="fixed inset-0 bg-light-on-surface/50 dark:bg-black/65 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md"
          onClick={() => setSubjectModal(null)}
        >
          <form
            onSubmit={handleSaveSubject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl sm:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-t sm:border border-light-outline-variant/70 dark:border-dark-outline-variant p-5 sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-gutter-lg shadow-xl flex flex-col gap-4 animate-surface-enter max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                {subjectModal.mode === 'add' ? 'New Subject' : 'Edit Subject'}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSubjectModal(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Subject Name <span className="text-light-error">*</span>
              </label>
              <input
                type="text"
                value={subjName}
                onChange={(e) => {
                  setSubjName(e.target.value);
                  if (subjError) setSubjError('');
                }}
                placeholder="e.g., Physics"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              />
              {subjError && <p className="font-body text-body-sm text-light-error">{subjError}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Categories (comma separated)
              </label>
              <input
                type="text"
                value={subjCategories}
                onChange={(e) => setSubjCategories(e.target.value)}
                placeholder="e.g., Mechanics, Optics"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Icon
              </span>
              <div className="flex flex-wrap gap-2">
                {ICON_OPTIONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    aria-label={icon}
                    onClick={() => setSubjIcon(icon)}
                    className={`w-10 h-10 rounded flex items-center justify-center border cursor-pointer transition-colors ${
                      subjIcon === icon
                        ? 'border-light-primary bg-light-primary/10 text-light-primary dark:border-dark-primary dark:text-dark-primary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant'
                    }`}
                  >
                    <Icon name={icon} className="text-[20px]" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Accent
              </span>
              <div className="flex flex-wrap gap-2">
                {ACCENT_OPTIONS.map((acc) => (
                  <button
                    key={acc.value}
                    type="button"
                    onClick={() => setSubjAccent(acc.value)}
                    className={`px-3 py-1.5 rounded-full font-label text-label-sm border cursor-pointer transition-colors ${
                      subjAccent === acc.value
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSubjectModal(null)}
                className="px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                {subjectModal.mode === 'add' ? 'Create Subject' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Category Modal */}
      {catModalOpen && (
        <div
          className="fixed inset-0 bg-light-on-surface/50 dark:bg-black/65 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md"
          onClick={() => setCatModalOpen(false)}
        >
          <form
            onSubmit={handleSaveCategory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl sm:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-t sm:border border-light-outline-variant/70 dark:border-dark-outline-variant p-5 sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-gutter-lg shadow-xl flex flex-col gap-4 animate-surface-enter"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Add Category
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setCatModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Subject
              </label>
              <select
                value={catTargetSubjectId}
                onChange={(e) => setCatTargetSubjectId(e.target.value)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              >
                {subjects.map((subj) => (
                  <option key={subj.id} value={subj.id}>
                    {subj.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Category Name <span className="text-light-error">*</span>
              </label>
              <input
                type="text"
                value={catName}
                onChange={(e) => {
                  setCatName(e.target.value);
                  if (catError) setCatError('');
                }}
                placeholder="e.g., Graph Theory"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              />
              {catError && <p className="font-body text-body-sm text-light-error">{catError}</p>}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                Add Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
