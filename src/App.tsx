import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppNotification,
  AppRoute,
  CardStatus,
  FlashLearnState,
  Flashcard,
  StudyMode,
  StudySessionRecord,
  Subject,
  UserProfile,
  UserSettings,
} from './types';
import { createEmptyState, createInitialState } from './data/seedData';
import {
  clearStoredState,
  formatReminderTime,
  generateId,
  loadState,
  saveState,
  syncDerivedStats,
  toDateKey,
} from './utils/storage';
import { DesktopSidebar, MobileBottomNav, TabletNavRail } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { StudyView } from './components/StudyView';
import { PracticeQuizView } from './components/PracticeQuizView';
import { FlashcardsView } from './components/FlashcardsView';
import { FlashcardFormView } from './components/FlashcardFormView';
import { SubjectsView } from './components/SubjectsView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { StatesView } from './components/StatesView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Toast } from './components/Toast';

type PendingConfirm =
  | { kind: 'delete-card'; card: Flashcard }
  | { kind: 'delete-subject'; subject: Subject; cardCount: number }
  | { kind: 'reset-progress' }
  | { kind: 'reset-app-data' }
  | null;

const ROUTES_WITH_BOTTOM_NAV: AppRoute[] = [
  'home',
  'study',
  'flashcards',
  'subjects',
  'progress',
  'settings',
  'states',
];

const MAX_SESSION_HISTORY = 30;

export default function App() {
  const [state, setState] = useState<FlashLearnState>(() => loadState());
  const [route, setRoute] = useState<AppRoute>('home');
  const [previousRoute, setPreviousRoute] = useState<AppRoute>('flashcards');

  // Filter / navigation context
  const [studySubjectFilter, setStudySubjectFilter] = useState<string>('all');
  const [studyFocusCardId, setStudyFocusCardId] = useState<string | undefined>(undefined);
  const [listSubjectFilter, setListSubjectFilter] = useState<string>('all');
  const [listCategoryFilter, setListCategoryFilter] = useState<string>('all');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);

  // Safe subject deletion reassignment target ('__delete__' means delete cards too)
  const [subjectDeleteTarget, setSubjectDeleteTarget] = useState<string>('__delete__');

  // Dialog & toast state
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'info' | 'success' | 'error';
  } | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'success') => {
      setToast({ message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist state to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(state.settings.darkMode));
  }, [state.settings.darkMode]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute((curr) => {
      if (curr !== next) setPreviousRoute(curr);
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleStartStudying = (subjectId?: string, focusCardId?: string) => {
    setStudySubjectFilter(subjectId ?? 'all');
    setStudyFocusCardId(focusCardId);
    navigate('study');
  };

  const handleStartQuiz = (subjectFilter?: string) => {
    if (subjectFilter) setStudySubjectFilter(subjectFilter);
    navigate('quiz');
  };

  const handleRateCard = (cardId: string, status: CardStatus) => {
    const todayKey = toDateKey(new Date());
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const nextDaily = {
        ...(prev.stats.dailyActivity ?? {}),
        [todayKey]: (prev.stats.dailyActivity?.[todayKey] ?? 0) + 1,
      };
      return syncDerivedStats({
        ...prev,
        cards: prev.cards.map((c) =>
          c.id === cardId
            ? { ...c, status, lastStudiedAt: nowIso, reviewCount: c.reviewCount + 1 }
            : c
        ),
        stats: {
          ...prev.stats,
          dailyActivity: nextDaily,
        },
      });
    });
  };

  const appendSessionRecord = useCallback(
    (entry: Omit<StudySessionRecord, 'id' | 'completedAt'>) => {
      if (entry.cardsReviewed <= 0) return;
      const record: StudySessionRecord = {
        ...entry,
        id: generateId('sess'),
        completedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        studySessions: [record, ...prev.studySessions].slice(0, MAX_SESSION_HISTORY),
      }));
    },
    []
  );

  const handleCompleteSession = useCallback(
    (summary: {
      mode: StudyMode;
      subjectLabel: string;
      cardsReviewed: number;
      knownCount: number;
      practiceCount: number;
    }) => {
      appendSessionRecord(summary);
    },
    [appendSessionRecord]
  );

  const handleCompleteQuiz = useCallback(
    (summary: {
      subjectLabel: string;
      cardsReviewed: number;
      knownCount: number;
      practiceCount: number;
    }) => {
      appendSessionRecord({ ...summary, mode: 'quiz' });
    },
    [appendSessionRecord]
  );

  const handleSaveCard = (payload: {
    question: string;
    answer: string;
    subjectId: string;
    category: string;
    notes: string;
    status: CardStatus;
  }) => {
    if (route === 'edit-card' && editingCardId) {
      setState((prev) => ({
        ...prev,
        cards: prev.cards.map((c) =>
          c.id === editingCardId
            ? {
                ...c,
                question: payload.question,
                answer: payload.answer,
                subjectId: payload.subjectId,
                category: payload.category,
                notes: payload.notes || undefined,
                status: payload.status,
              }
            : c
        ),
      }));
      showToast('Flashcard updated');
      setEditingCardId(null);
      navigate('flashcards');
    } else {
      const newCard: Flashcard = {
        id: generateId('card'),
        question: payload.question,
        answer: payload.answer,
        subjectId: payload.subjectId,
        category: payload.category,
        notes: payload.notes || undefined,
        status: 'new',
        createdAt: new Date().toISOString(),
        reviewCount: 0,
      };
      setState((prev) => ({ ...prev, cards: [newCard, ...prev.cards] }));
      showToast('Flashcard added to deck');
      navigate('flashcards');
    }
  };

  const handleQuickAddCategory = (subjectId: string, categoryName: string) => {
    const trimmed = categoryName.trim();
    if (!trimmed) return;
    const targetSubject = state.subjects.find((s) => s.id === subjectId);
    if (targetSubject?.categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`Category "${trimmed}" already exists`, 'info');
      return;
    }
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId && !s.categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())
          ? { ...s, categories: [...s.categories, trimmed] }
          : s
      ),
    }));
    showToast(`Added category "${trimmed}"`);
  };

  const handleRemoveCategory = (subjectId: string, categoryName: string) => {
    setState((prev) => {
      const targetSubject = prev.subjects.find((s) => s.id === subjectId);
      if (!targetSubject || targetSubject.categories.length <= 1) return prev;
      const remaining = targetSubject.categories.filter((cat) => cat !== categoryName);
      const fallbackCategory = remaining[0] ?? 'General';
      return {
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === subjectId ? { ...s, categories: remaining } : s
        ),
        cards: prev.cards.map((c) =>
          c.subjectId === subjectId && c.category === categoryName
            ? { ...c, category: fallbackCategory }
            : c
        ),
      };
    });
    if (listSubjectFilter === subjectId && listCategoryFilter === categoryName) {
      setListCategoryFilter('all');
    }
    showToast(`Removed category "${categoryName}"`);
  };

  const handleAddSubject = (subject: Omit<Subject, 'id'>) => {
    const newSubject: Subject = {
      ...subject,
      id: generateId('subj'),
    };
    setState((prev) => ({ ...prev, subjects: [...prev.subjects, newSubject] }));
    showToast(`Created subject "${subject.name}"`);
  };

  const handleUpdateSubject = (subject: Subject) => {
    const fallbackCategory = subject.categories[0] ?? 'General';
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === subject.id ? subject : s)),
      cards: prev.cards.map((c) =>
        c.subjectId === subject.id && !subject.categories.includes(c.category)
          ? { ...c, category: fallbackCategory }
          : c
      ),
    }));
    showToast(`Updated "${subject.name}"`);
  };

  const handleRequestDeleteSubject = (subject: Subject) => {
    const cardCount = state.cards.filter((c) => c.subjectId === subject.id).length;
    const alternative = state.subjects.find((s) => s.id !== subject.id);
    setSubjectDeleteTarget(cardCount > 0 && alternative ? alternative.id : '__delete__');
    setPendingConfirm({ kind: 'delete-subject', subject, cardCount });
  };

  const handleConfirmAction = () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === 'delete-card') {
      const targetId = pendingConfirm.card.id;
      setState((prev) => ({
        ...prev,
        cards: prev.cards.filter((c) => c.id !== targetId),
      }));
      showToast('Flashcard deleted');
      if (route === 'edit-card') {
        setEditingCardId(null);
        navigate('flashcards');
      }
    } else if (pendingConfirm.kind === 'delete-subject') {
      const targetId = pendingConfirm.subject.id;
      const shouldReassign =
        subjectDeleteTarget !== '__delete__' &&
        state.subjects.some((s) => s.id === subjectDeleteTarget && s.id !== targetId);

      setState((prev) => {
        const destSubject = shouldReassign
          ? prev.subjects.find((s) => s.id === subjectDeleteTarget)
          : undefined;
        const nextCards = destSubject
          ? prev.cards.map((c) =>
              c.subjectId === targetId
                ? {
                    ...c,
                    subjectId: destSubject.id,
                    category: destSubject.categories.includes(c.category)
                      ? c.category
                      : destSubject.categories[0] ?? 'General',
                  }
                : c
            )
          : prev.cards.filter((c) => c.subjectId !== targetId);
        return {
          ...prev,
          subjects: prev.subjects.filter((s) => s.id !== targetId),
          cards: nextCards,
        };
      });

      if (listSubjectFilter === targetId) setListSubjectFilter('all');
      if (studySubjectFilter === targetId) setStudySubjectFilter('all');
      showToast(
        shouldReassign
          ? `Deleted "${pendingConfirm.subject.name}" and reassigned cards`
          : `Deleted "${pendingConfirm.subject.name}"`
      );
    } else if (pendingConfirm.kind === 'reset-progress') {
      setState((prev) =>
        syncDerivedStats({
          ...prev,
          cards: prev.cards.map((c) => ({
            ...c,
            status: 'new',
            lastStudiedAt: undefined,
            reviewCount: 0,
          })),
          studySessions: [],
          stats: {
            streakDays: 0,
            bestStreak: prev.stats.bestStreak,
            studiedToday: 0,
            dailyActivity: {},
            weeklyActivity: [],
          },
        })
      );
      showToast('Study progress reset');
    } else if (pendingConfirm.kind === 'reset-app-data') {
      clearStoredState();
      const empty = syncDerivedStats(createEmptyState());
      setState(empty);
      setListSubjectFilter('all');
      setListCategoryFilter('all');
      setStudySubjectFilter('all');
      setStudyFocusCardId(undefined);
      setEditingCardId(null);
      showToast('Application data cleared');
      navigate('home');
    }
    setPendingConfirm(null);
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    showToast('Profile updated');
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const liveNotifications = useMemo<AppNotification[]>(() => {
    const readMap = new Map(state.notifications.map((n) => [n.id, n.read]));
    const items: AppNotification[] = [];

    const practiceCards = state.cards.filter((c) => c.status === 'practice');
    if (practiceCards.length > 0) {
      const sampleNames = practiceCards
        .slice(0, 2)
        .map((c) => c.category)
        .filter((v, i, arr) => arr.indexOf(v) === i)
        .join(' and ');
      items.push({
        id: 'notif-practice',
        title: `${practiceCards.length} ${practiceCards.length === 1 ? 'card needs' : 'cards need'} practice`,
        message: `Focus on ${sampleNames || 'your review deck'} to reinforce tricky concepts.`,
        time: 'Active',
        read: readMap.get('notif-practice') ?? readMap.get('notif-1') ?? false,
        targetRoute: 'study',
      });
    }

    if (state.stats.streakDays > 0) {
      const diff = state.stats.bestStreak - state.stats.streakDays;
      items.push({
        id: 'notif-streak',
        title: `${state.stats.streakDays}-day study streak`,
        message:
          diff > 0
            ? `${diff} ${diff === 1 ? 'day' : 'days'} away from matching your personal best of ${state.stats.bestStreak} ${state.stats.bestStreak === 1 ? 'day' : 'days'}.`
            : `Personal best streak of ${state.stats.bestStreak} ${state.stats.bestStreak === 1 ? 'day' : 'days'} reached!`,
        time: 'Today',
        read: readMap.get('notif-streak') ?? readMap.get('notif-2') ?? false,
        targetRoute: 'progress',
      });
    }

    items.push({
      id: 'notif-reminder',
      title: state.settings.dailyReminder ? 'Daily reminder enabled' : 'Daily reminder paused',
      message: state.settings.dailyReminder
        ? `Scheduled for ${formatReminderTime(state.settings.reminderTime)} with a goal of ${state.settings.dailyGoal} cards/day.`
        : 'Enable daily study reminders in Settings to keep your streak on track.',
      time: 'Settings',
      read: readMap.get('notif-reminder') ?? readMap.get('notif-3') ?? true,
      targetRoute: 'settings',
    });

    return items;
  }, [state.cards, state.stats.streakDays, state.stats.bestStreak, state.settings, state.notifications]);

  const handleMarkNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: liveNotifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleOpenNotification = (notification: AppNotification) => {
    setState((prev) => ({
      ...prev,
      notifications: liveNotifications.map((n) =>
        n.id === notification.id ? { ...n, read: true } : n
      ),
    }));
    if (notification.targetRoute === 'study') {
      handleStartStudying('practice');
    } else if (notification.targetRoute) {
      navigate(notification.targetRoute);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flashlearn-deck.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Deck exported as JSON');
  };

  const handleRestoreSampleDeck = () => {
    const initial = syncDerivedStats(createInitialState());
    setState((prev) => ({
      ...initial,
      profile: prev.profile,
      settings: prev.settings,
    }));
    setListSubjectFilter('all');
    setListCategoryFilter('all');
    setStudySubjectFilter('all');
    showToast('Sample deck restored');
  };

  const editingCard = editingCardId
    ? state.cards.find((c) => c.id === editingCardId)
    : undefined;

  const subjectById = new Map(state.subjects.map((s) => [s.id, s]));
  const showMobileBottomNav = ROUTES_WITH_BOTTOM_NAV.includes(route);
  const alternativeSubjects =
    pendingConfirm?.kind === 'delete-subject'
      ? state.subjects.filter((s) => s.id !== pendingConfirm.subject.id)
      : [];

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex">
      <TabletNavRail
        currentRoute={route}
        profile={state.profile}
        cardCount={state.cards.length}
        subjectCount={state.subjects.length}
        onNavigate={(target) => {
          if (target === 'study') setStudyFocusCardId(undefined);
          navigate(target);
        }}
        onAddCard={() => {
          setEditingCardId(null);
          navigate('add-card');
        }}
        onStartQuiz={() => handleStartQuiz('all')}
      />

      <DesktopSidebar
        currentRoute={route}
        profile={state.profile}
        cardCount={state.cards.length}
        subjectCount={state.subjects.length}
        onNavigate={(target) => {
          if (target === 'study') setStudyFocusCardId(undefined);
          navigate(target);
        }}
        onAddCard={() => {
          setEditingCardId(null);
          navigate('add-card');
        }}
        onStartQuiz={() => handleStartQuiz('all')}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {route === 'home' && (
          <DashboardView
            profile={state.profile}
            cards={state.cards}
            subjects={state.subjects}
            stats={state.stats}
            notifications={liveNotifications}
            onStartStudying={handleStartStudying}
            onAddCard={() => {
              setEditingCardId(null);
              navigate('add-card');
            }}
            onStartQuiz={() => handleStartQuiz('all')}
            onNavigate={navigate}
            onMarkNotificationsRead={handleMarkNotificationsRead}
            onOpenNotification={handleOpenNotification}
          />
        )}

        {route === 'study' && (
          <StudyView
            cards={state.cards}
            subjects={state.subjects}
            initialSubjectFilter={studySubjectFilter}
            initialFocusCardId={studyFocusCardId}
            defaultStudyMode={state.settings.defaultStudyMode}
            shuffleByDefault={state.settings.shuffleByDefault}
            showNotesOnFlip={state.settings.showNotesOnFlip}
            onChangeSubjectFilter={(next) => {
              setStudyFocusCardId(undefined);
              setStudySubjectFilter(next);
            }}
            onRateCard={handleRateCard}
            onCompleteSession={handleCompleteSession}
            onBack={() => navigate('home')}
            onStartQuiz={(filter) => handleStartQuiz(filter)}
            onAddCard={() => {
              setEditingCardId(null);
              navigate('add-card');
            }}
          />
        )}

        {route === 'quiz' && (
          <PracticeQuizView
            cards={state.cards}
            subjects={state.subjects}
            subjectFilter={studySubjectFilter}
            onChangeSubjectFilter={(next) => setStudySubjectFilter(next)}
            onExit={() => navigate('study')}
            onRecordResult={handleRateCard}
            onCompleteQuiz={handleCompleteQuiz}
          />
        )}

        {route === 'flashcards' && (
          <FlashcardsView
            cards={state.cards}
            subjects={state.subjects}
            selectedSubjectId={listSubjectFilter}
            selectedCategory={listCategoryFilter}
            onSelectSubject={(id) => {
              setListSubjectFilter(id);
              setListCategoryFilter('all');
            }}
            onSelectCategory={(category) => setListCategoryFilter(category)}
            onClearFilters={() => {
              setListSubjectFilter('all');
              setListCategoryFilter('all');
            }}
            onAddCard={() => {
              setEditingCardId(null);
              navigate('add-card');
            }}
            onEditCard={(card) => {
              setEditingCardId(card.id);
              navigate('edit-card');
            }}
            onDeleteCard={(card) => setPendingConfirm({ kind: 'delete-card', card })}
            onStudyCard={(card) => handleStartStudying(card.subjectId, card.id)}
            onOpenSubjects={() => navigate('subjects')}
          />
        )}

        {(route === 'add-card' || route === 'edit-card') && (
          <FlashcardFormView
            key={route === 'edit-card' ? editingCardId ?? 'edit' : 'add'}
            mode={route === 'edit-card' && editingCard ? 'edit' : 'add'}
            initialCard={route === 'edit-card' ? editingCard : undefined}
            subjects={state.subjects}
            defaultSubjectId={
              listSubjectFilter !== 'all' ? listSubjectFilter : state.subjects[0]?.id
            }
            onSave={handleSaveCard}
            onCancel={() => {
              setEditingCardId(null);
              navigate(
                previousRoute === 'add-card' || previousRoute === 'edit-card'
                  ? 'flashcards'
                  : previousRoute
              );
            }}
            onDelete={(card) => setPendingConfirm({ kind: 'delete-card', card })}
            onQuickAddCategory={handleQuickAddCategory}
          />
        )}

        {route === 'subjects' && (
          <SubjectsView
            subjects={state.subjects}
            cards={state.cards}
            onBack={() => navigate('flashcards')}
            onBrowseSubject={(subjectId, category) => {
              setListSubjectFilter(subjectId);
              setListCategoryFilter(category ?? 'all');
              navigate('flashcards');
            }}
            onAddSubject={handleAddSubject}
            onUpdateSubject={handleUpdateSubject}
            onDeleteSubject={handleRequestDeleteSubject}
            onAddCategory={handleQuickAddCategory}
            onRemoveCategory={handleRemoveCategory}
          />
        )}

        {route === 'progress' && (
          <ProgressView
            cards={state.cards}
            subjects={state.subjects}
            stats={state.stats}
            studySessions={state.studySessions}
            dailyGoal={state.settings.dailyGoal}
            onStudySubject={(subjectId) => handleStartStudying(subjectId)}
            onStudyPractice={() => handleStartStudying('practice')}
          />
        )}

        {route === 'settings' && (
          <SettingsView
            profile={state.profile}
            settings={state.settings}
            storageSummary={{
              cardCount: state.cards.length,
              subjectCount: state.subjects.length,
              sessionCount: state.studySessions.length,
            }}
            onUpdateProfile={handleUpdateProfile}
            onUpdateSettings={handleUpdateSettings}
            onRequestResetProgress={() => setPendingConfirm({ kind: 'reset-progress' })}
            onRequestResetAppData={() => setPendingConfirm({ kind: 'reset-app-data' })}
            onRestoreSampleDeck={handleRestoreSampleDeck}
            onExportJson={handleExportJson}
            onOpenStatesPreview={() => navigate('states')}
          />
        )}

        {route === 'states' && (
          <StatesView
            onBack={() => navigate('settings')}
            onCreateFirstCard={() => {
              setEditingCardId(null);
              navigate('add-card');
            }}
            onClearFilters={() => {
              setListSubjectFilter('all');
              setListCategoryFilter('all');
              navigate('flashcards');
            }}
            onRetrySync={() => {
              setState(loadState());
              showToast('Deck synced successfully');
            }}
          />
        )}
      </div>

      {showMobileBottomNav && (
        <MobileBottomNav
          currentRoute={route}
          onNavigate={(target) => {
            if (target === 'study') setStudyFocusCardId(undefined);
            navigate(target);
          }}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(pendingConfirm)}
        title={
          pendingConfirm?.kind === 'delete-card'
            ? 'Delete Flashcard?'
            : pendingConfirm?.kind === 'delete-subject'
            ? `Delete ${pendingConfirm.subject.name}?`
            : pendingConfirm?.kind === 'reset-app-data'
            ? 'Reset Application Data?'
            : 'Reset Study Progress?'
        }
        description={
          pendingConfirm?.kind === 'delete-card'
            ? 'This action cannot be undone. This flashcard and its study history will be permanently removed.'
            : pendingConfirm?.kind === 'delete-subject'
            ? pendingConfirm.cardCount > 0
              ? `This subject currently contains ${pendingConfirm.cardCount} flashcard${
                  pendingConfirm.cardCount === 1 ? '' : 's'
                }. Choose whether to reassign them or remove them permanently.`
              : 'This empty subject will be permanently removed.'
            : pendingConfirm?.kind === 'reset-app-data'
            ? 'All flashcards, study history, and saved progress will be cleared from local storage. You can restore the sample deck anytime from Settings.'
            : 'All cards will be reset to New and your current streak, session history, and weekly activity will be cleared.'
        }
        previewMeta={
          pendingConfirm?.kind === 'delete-card'
            ? `${subjectById.get(pendingConfirm.card.subjectId)?.name ?? 'Deck'} · ${
                pendingConfirm.card.category
              }`
            : undefined
        }
        previewText={
          pendingConfirm?.kind === 'delete-card' ? pendingConfirm.card.question : undefined
        }
        confirmLabel={
          pendingConfirm?.kind === 'delete-card'
            ? 'Delete Flashcard'
            : pendingConfirm?.kind === 'delete-subject'
            ? 'Delete Subject'
            : pendingConfirm?.kind === 'reset-app-data'
            ? 'Reset All Data'
            : 'Reset Progress'
        }
        confirmIcon={pendingConfirm?.kind === 'reset-progress' ? 'restart_alt' : 'delete'}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingConfirm(null)}
      >
        {pendingConfirm?.kind === 'delete-subject' &&
          pendingConfirm.cardCount > 0 &&
          alternativeSubjects.length > 0 && (
            <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-2">
              <label
                htmlFor="subject-delete-target"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                What should happen to its {pendingConfirm.cardCount}{' '}
                {pendingConfirm.cardCount === 1 ? 'card' : 'cards'}?
              </label>
              <select
                id="subject-delete-target"
                value={subjectDeleteTarget}
                onChange={(e) => setSubjectDeleteTarget(e.target.value)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              >
                {alternativeSubjects.map((alt) => (
                  <option key={alt.id} value={alt.id}>
                    Reassign cards to {alt.name}
                  </option>
                ))}
                <option value="__delete__">Permanently delete these cards too</option>
              </select>
            </div>
          )}
      </ConfirmDialog>

      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}
