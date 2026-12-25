export type CardStatus = 'known' | 'practice' | 'new';

export type SubjectAccent = 'primary' | 'secondary' | 'success' | 'warning' | 'tertiary';

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  accent: SubjectAccent;
  categories: string[];
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  subjectId: string;
  category: string;
  notes?: string;
  status: CardStatus;
  lastStudiedAt?: string;
  createdAt: string;
  reviewCount: number;
}

export interface StudyActivityDay {
  key: string;
  label: string;
  fullLabel: string;
  count: number;
}

export interface UserProfile {
  name: string;
  email: string;
  initials: string;
}

export interface UserSettings {
  dailyReminder: boolean;
  reminderTime: string;
  shuffleByDefault: boolean;
  showNotesOnFlip: boolean;
  defaultStudyMode: StudyMode;
  dailyGoal: number;
  darkMode: boolean;
}

export interface StudySessionRecord {
  id: string;
  completedAt: string;
  mode: StudyMode | 'quiz';
  subjectLabel: string;
  cardsReviewed: number;
  knownCount: number;
  practiceCount: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetRoute?: AppRoute;
}

export interface StudyStats {
  streakDays: number;
  bestStreak: number;
  studiedToday: number;
  dailyActivity: Record<string, number>;
  weeklyActivity: StudyActivityDay[];
}

export type AppRoute =
  | 'home'
  | 'study'
  | 'quiz'
  | 'flashcards'
  | 'add-card'
  | 'edit-card'
  | 'subjects'
  | 'progress'
  | 'settings'
  | 'states';

export type StudyMode = 'normal' | 'shuffle' | 'quick';

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'alpha-asc'
  | 'subject'
  | 'practice-first'
  | 'known-first';

export interface FlashLearnState {
  version: number;
  subjects: Subject[];
  cards: Flashcard[];
  studySessions: StudySessionRecord[];
  profile: UserProfile;
  settings: UserSettings;
  stats: StudyStats;
  notifications: AppNotification[];
}
