import {
  FlashLearnState,
  StudyActivityDay,
  SubjectAccent,
} from '../types';
import { createInitialState } from '../data/seedData';

const STORAGE_KEY = 'flashlearn_state_v2';
const LEGACY_STORAGE_KEY = 'flashlearn_state_v1';

export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildWeeklyActivityFromMap(
  dailyActivity: Record<string, number>
): StudyActivityDay[] {
  const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const fullNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const result: StudyActivityDay[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = toDateKey(d);
    const dow = d.getDay();
    result.push({
      key,
      label: dayLetters[dow],
      fullLabel: offset === 0 ? 'Today' : fullNames[dow],
      count: Math.max(0, Number(dailyActivity[key] ?? 0)),
    });
  }
  return result;
}

export function computeStreakDays(dailyActivity: Record<string, number>): number {
  const today = new Date();
  let streak = 0;
  for (let offset = 0; offset < 365; offset += 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const count = Number(dailyActivity[toDateKey(d)] ?? 0);
    if (count > 0) {
      streak += 1;
    } else if (offset === 0) {
      // Allow streak to stay alive if user hasn't studied yet today
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function syncDerivedStats(state: FlashLearnState): FlashLearnState {
  const dailyActivity = state.stats.dailyActivity ?? {};
  const todayKey = toDateKey(new Date());
  const studiedToday = Math.max(0, Number(dailyActivity[todayKey] ?? 0));
  const streakDays = computeStreakDays(dailyActivity);
  const bestStreak = Math.max(state.stats.bestStreak ?? 0, streakDays);
  const weeklyActivity = buildWeeklyActivityFromMap(dailyActivity);

  return {
    ...state,
    stats: {
      dailyActivity,
      studiedToday,
      streakDays,
      bestStreak,
      weeklyActivity,
    },
  };
}

export function loadState(): FlashLearnState {
  const fallback = createInitialState();
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return syncDerivedStats(fallback);

    const parsed = JSON.parse(raw) as Partial<FlashLearnState>;
    if (!parsed || typeof parsed !== 'object') return syncDerivedStats(fallback);

    const subjects = Array.isArray(parsed.subjects)
      ? parsed.subjects.filter((s) => s && typeof s.id === 'string' && typeof s.name === 'string')
      : fallback.subjects;

    const cards = Array.isArray(parsed.cards)
      ? parsed.cards.filter(
          (c) => c && typeof c.id === 'string' && typeof c.question === 'string'
        )
      : fallback.cards;

    const studySessions = Array.isArray(parsed.studySessions)
      ? parsed.studySessions
      : fallback.studySessions;

    let dailyActivity: Record<string, number> = fallback.stats.dailyActivity;
    if (parsed.stats?.dailyActivity && typeof parsed.stats.dailyActivity === 'object') {
      dailyActivity = parsed.stats.dailyActivity;
    } else if (Array.isArray(parsed.stats?.weeklyActivity) && parsed.stats.weeklyActivity.length > 0) {
      const migrated: Record<string, number> = {};
      const today = new Date();
      const recent = parsed.stats.weeklyActivity.slice(-7);
      recent.forEach((day, idx) => {
        const offset = recent.length - 1 - idx;
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
        const count = Math.max(0, Number(day?.count ?? 0));
        if (count > 0) migrated[toDateKey(d)] = count;
      });
      dailyActivity = migrated;
    }

    const merged: FlashLearnState = {
      version: 2,
      subjects,
      cards,
      studySessions,
      profile: parsed.profile?.name ? parsed.profile : fallback.profile,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
        defaultStudyMode:
          parsed.settings?.defaultStudyMode ??
          (parsed.settings?.shuffleByDefault ? 'shuffle' : fallback.settings.defaultStudyMode),
      },
      stats: {
        ...fallback.stats,
        ...(parsed.stats ?? {}),
        dailyActivity,
      },
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
    };

    return syncDerivedStats(merged);
  } catch {
    return syncDerivedStats(fallback);
  }
}

export function saveState(state: FlashLearnState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAccentClasses(accent: SubjectAccent): {
  iconBg: string;
  barBg: string;
} {
  switch (accent) {
    case 'primary':
      return {
        iconBg:
          'bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary',
        barBg: 'bg-light-primary dark:bg-dark-primary',
      };
    case 'secondary':
      return {
        iconBg:
          'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container',
        barBg: 'bg-light-secondary dark:bg-dark-secondary',
      };
    case 'success':
      return {
        iconBg:
          'bg-success-container text-on-success-container dark:bg-success/25 dark:text-success-container',
        barBg: 'bg-light-primary dark:bg-dark-primary',
      };
    case 'warning':
      return {
        iconBg:
          'bg-warning-container text-on-warning-container dark:bg-warning/25 dark:text-warning-container',
        barBg: 'bg-light-secondary dark:bg-dark-secondary',
      };
    case 'tertiary':
      return {
        iconBg:
          'bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container',
        barBg: 'bg-light-primary dark:bg-dark-primary',
      };
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatReminderTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '7:00 PM';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
