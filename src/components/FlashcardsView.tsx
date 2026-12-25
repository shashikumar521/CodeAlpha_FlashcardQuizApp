import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CardStatus, Flashcard, SortOption, Subject } from '../types';
import { Icon } from './Icon';
import { StatusBadge } from './StatusBadge';

interface FlashcardsViewProps {
  cards: Flashcard[];
  subjects: Subject[];
  selectedSubjectId: string;
  selectedCategory: string;
  onSelectSubject: (subjectId: string) => void;
  onSelectCategory: (category: string) => void;
  onClearFilters: () => void;
  onAddCard: () => void;
  onEditCard: (card: Flashcard) => void;
  onDeleteCard: (card: Flashcard) => void;
  onStudyCard: (card: Flashcard) => void;
  onOpenSubjects: () => void;
}

const SORT_LABELS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'alpha-asc', label: 'Alphabetical (A–Z)' },
  { value: 'subject', label: 'Subject (A–Z)' },
  { value: 'practice-first', label: 'Need Practice First' },
  { value: 'known-first', label: 'Known First' },
];

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  cards,
  subjects,
  selectedSubjectId,
  selectedCategory,
  onSelectSubject,
  onSelectCategory,
  onClearFilters,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onStudyCard,
  onOpenSubjects,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CardStatus>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen && !filterSheetOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (sortOpen && sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSortOpen(false);
        setFilterSheetOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sortOpen, filterSheetOpen]);

  const subjectById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const availableCategories = useMemo(() => {
    const source =
      selectedSubjectId === 'all'
        ? subjects
        : subjects.filter((s) => s.id === selectedSubjectId);
    const set = new Set<string>();
    source.forEach((s) => s.categories.forEach((c) => set.add(c)));
    cards.forEach((c) => {
      if (selectedSubjectId === 'all' || c.subjectId === selectedSubjectId) {
        set.add(c.category);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [subjects, cards, selectedSubjectId]);

  const visibleCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = cards.filter((c) => {
      if (selectedSubjectId !== 'all' && c.subjectId !== selectedSubjectId) return false;
      if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      const subjName = subjectById.get(c.subjectId)?.name ?? '';
      return (
        c.question.toLowerCase().includes(q) ||
        c.answer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        subjName.toLowerCase().includes(q) ||
        (c.notes ?? '').toLowerCase().includes(q)
      );
    });

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return a.createdAt.localeCompare(b.createdAt);
        case 'alpha-asc':
          return a.question.localeCompare(b.question);
        case 'subject': {
          const sa = subjectById.get(a.subjectId)?.name ?? '';
          const sb = subjectById.get(b.subjectId)?.name ?? '';
          return sa.localeCompare(sb) || a.category.localeCompare(b.category);
        }
        case 'practice-first': {
          const rank = (s: Flashcard['status']) => (s === 'practice' ? 0 : s === 'new' ? 1 : 2);
          return rank(a.status) - rank(b.status);
        }
        case 'known-first': {
          const rank = (s: Flashcard['status']) => (s === 'known' ? 0 : s === 'practice' ? 1 : 2);
          return rank(a.status) - rank(b.status);
        }
        case 'newest':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
    return list;
  }, [cards, selectedSubjectId, selectedCategory, statusFilter, searchQuery, sortBy, subjectById]);

  const activeFilterCount =
    (selectedSubjectId !== 'all' ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || activeFilterCount > 0;

  const selectedSubjectName =
    selectedSubjectId === 'all' ? null : subjectById.get(selectedSubjectId)?.shortName ?? 'Subject';

  const statusLabelMap: Record<'all' | CardStatus, string> = {
    all: 'All Status',
    known: 'Known',
    practice: 'Need Practice',
    new: 'Not Studied',
  };

  const handleResetAll = () => {
    setSearchQuery('');
    setStatusFilter('all');
    onClearFilters();
  };

  return (
    <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
      {/* Top App Bar */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between sticky top-0 z-20">
        <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
          My Flashcards
        </h1>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSubjects}
            className="inline-flex items-center gap-1 min-h-[36px] px-2 -mx-2 rounded-lg font-label text-label-md text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container-low md:hover:bg-transparent md:hover:underline cursor-pointer whitespace-nowrap"
          >
            <Icon name="folder_open" className="text-[16px]" />
            <span>Subjects</span>
          </button>
          <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
            {cards.length} {cards.length === 1 ? 'card' : 'cards'}
          </span>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-gutter-lg pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-10 max-w-6xl w-full mx-auto flex flex-col gap-3 lg:gap-4">
        {/* Search Input + Mobile Filter Button + Sort */}
        <div className="flex items-center gap-2">
          <label className="relative flex-1 min-w-0 flex items-center">
            <Icon
              name="search"
              className="text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cards..."
              className="w-full h-11 rounded-xl md:rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-10 pr-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none"
            />
          </label>

          {/* Mobile Filter Trigger */}
          <button
            type="button"
            aria-label="Filter flashcards"
            aria-expanded={filterSheetOpen}
            onClick={() => setFilterSheetOpen(true)}
            className={`md:hidden relative inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              activeFilterCount > 0
                ? 'border-light-secondary bg-light-secondary-container text-light-on-secondary-container dark:border-dark-secondary dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                : 'border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
            }`}
          >
            <Icon name="tune" className="text-[20px]" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="relative shrink-0" ref={sortRef}>
            <button
              type="button"
              aria-label="Sort flashcards"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl md:rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              <Icon name="sort" className="text-[20px]" />
            </button>

            {sortOpen && (
              <div className="absolute right-0 mt-1.5 w-52 max-w-[calc(100vw-2rem)] rounded-xl md:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant shadow-lg z-30 py-1 animate-surface-enter">
                {SORT_LABELS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.value);
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 md:py-2 font-label text-label-md flex items-center justify-between cursor-pointer ${
                      sortBy === opt.value
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low/70'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && <Icon name="check" className="text-[16px]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Active Filters Summary */}
        {hasActiveFilters && (
          <div className="flex md:hidden items-center justify-between gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
              {selectedSubjectName && (
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary font-label text-label-sm">
                  {selectedSubjectName}
                </span>
              )}
              {statusFilter !== 'all' && (
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm">
                  {statusLabelMap[statusFilter]}
                </span>
              )}
              {selectedCategory !== 'all' && (
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm">
                  {selectedCategory}
                </span>
              )}
              <span className="shrink-0 font-mono text-mono-md tabular-nums pl-0.5">
                {visibleCards.length} shown
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="shrink-0 px-2.5 py-1 rounded-lg font-label text-label-sm text-light-error dark:text-dark-error hover:bg-light-error-container/50 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* Subject Filter Chips (Tablet & Desktop inline) */}
        <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => onSelectSubject('all')}
            className={`shrink-0 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              selectedSubjectId === 'all'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            All ({cards.length})
          </button>

          {subjects.map((subj) => {
            const count = cards.filter((c) => c.subjectId === subj.id).length;
            const active = selectedSubjectId === subj.id;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => onSelectSubject(subj.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {subj.shortName} ({count})
              </button>
            );
          })}
        </div>

        {/* Status & Category Filter Row (Tablet & Desktop inline) */}
        <div className="hidden md:flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { value: 'all', label: 'All Status' },
                { value: 'known', label: 'Known' },
                { value: 'practice', label: 'Need Practice' },
                { value: 'new', label: 'Not Studied' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`shrink-0 px-3 py-1 rounded-full font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === opt.value
                    ? 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {availableCategories.length > 0 && (
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => onSelectCategory(e.target.value)}
                className="min-w-0 max-w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-2.5 py-1.5 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              >
                <option value="all">All Categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded font-label text-label-sm text-light-error dark:text-dark-error hover:bg-light-error-container/50 cursor-pointer whitespace-nowrap"
              >
                <Icon name="close" className="text-[14px]" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Empty States or Card Grid */}
        {cards.length === 0 ? (
          <section className="mt-4 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col items-center text-center gap-3 max-w-md mx-auto w-full">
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
              onClick={onAddCard}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
            >
              <Icon name="add" className="text-[18px]" />
              <span>Create First Flashcard</span>
            </button>
          </section>
        ) : visibleCards.length === 0 ? (
          <section className="mt-4 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col items-center text-center gap-3 max-w-md mx-auto w-full">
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
              onClick={handleResetAll}
              className="w-full inline-flex items-center justify-center px-4 py-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
            >
              <span>Clear Filters</span>
            </button>
          </section>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-gutter-md">
            {visibleCards.map((card) => {
              const subj = subjectById.get(card.subjectId);
              return (
                <article
                  key={card.id}
                  className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary truncate">
                      {subj?.name ?? 'Deck'} · {card.category}
                    </span>
                    <StatusBadge status={card.status} />
                  </div>

                  <button
                    type="button"
                    onClick={() => onStudyCard(card)}
                    className="text-left flex flex-col gap-1.5 cursor-pointer group flex-1 min-w-0"
                  >
                    <h2 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors break-words">
                      {card.question}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 break-words">
                      {card.answer}
                    </p>
                  </button>

                  <div className="flex items-center justify-end gap-1.5 md:gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant mt-auto">
                    <button
                      type="button"
                      onClick={() => onEditCard(card)}
                      className="inline-flex items-center gap-1 min-h-[38px] md:min-h-0 px-3 py-1.5 rounded-lg md:rounded text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-md cursor-pointer transition-colors"
                    >
                      <Icon name="edit" className="text-[16px]" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCard(card)}
                      className="inline-flex items-center gap-1 min-h-[38px] md:min-h-0 px-3 py-1.5 rounded-lg md:rounded text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container/40 font-label text-label-md cursor-pointer transition-colors"
                    >
                      <Icon name="delete" className="text-[16px]" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Mobile Bottom-Sheet Filter Panel */}
      {filterSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-light-on-surface/50 dark:bg-black/65 flex items-end justify-center"
          onClick={() => setFilterSheetOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter flashcards"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[82dvh] rounded-t-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-t border-light-outline-variant/60 dark:border-dark-outline-variant shadow-2xl flex flex-col animate-surface-enter"
          >
            {/* Sheet Handle */}
            <div className="pt-2.5 pb-1 flex justify-center">
              <div className="w-10 h-1 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant" />
            </div>

            <div className="px-5 py-3 flex items-center justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Filter Cards
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setFilterSheetOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex flex-col gap-5">
              {/* Subject */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Subject
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectSubject('all')}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer ${
                      selectedSubjectId === 'all'
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    All ({cards.length})
                  </button>
                  {subjects.map((subj) => {
                    const count = cards.filter((c) => c.subjectId === subj.id).length;
                    const active = selectedSubjectId === subj.id;
                    return (
                      <button
                        key={subj.id}
                        type="button"
                        onClick={() => onSelectSubject(subj.id)}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {subj.shortName} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Status
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { value: 'all', label: 'All Status' },
                      { value: 'known', label: 'Known' },
                      { value: 'practice', label: 'Need Practice' },
                      { value: 'new', label: 'Not Studied' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatusFilter(opt.value)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer ${
                        statusFilter === opt.value
                          ? 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              {availableCategories.length > 0 && (
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="mobile-category-filter"
                    className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    Category
                  </label>
                  <select
                    id="mobile-category-filter"
                    value={selectedCategory}
                    onChange={(e) => onSelectCategory(e.target.value)}
                    className="w-full h-11 rounded-xl border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleResetAll}
                className="min-h-[48px] px-4 rounded-xl border border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="min-h-[48px] px-4 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                Show {visibleCards.length} {visibleCards.length === 1 ? 'Card' : 'Cards'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Add Flashcard FAB (Mobile only; M3 rounded-2xl style) */}
      <button
        type="button"
        aria-label="Add Flashcard"
        onClick={onAddCard}
        className="md:hidden fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 w-14 h-14 rounded-2xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-lg flex items-center justify-center hover:bg-light-primary-container cursor-pointer transition-transform active:scale-95"
      >
        <Icon name="add" className="text-[24px]" />
      </button>
    </div>
  );
};
