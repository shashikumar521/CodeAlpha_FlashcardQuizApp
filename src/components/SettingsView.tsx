import React, { useEffect, useState } from 'react';
import { StudyMode, UserProfile, UserSettings } from '../types';
import { computeInitials, formatReminderTime } from '../utils/storage';
import { Icon } from './Icon';

interface SettingsViewProps {
  profile: UserProfile;
  settings: UserSettings;
  storageSummary: {
    cardCount: number;
    subjectCount: number;
    sessionCount: number;
  };
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onRequestResetProgress: () => void;
  onRequestResetAppData: () => void;
  onRestoreSampleDeck: () => void;
  onExportJson: () => void;
  onOpenStatesPreview: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  settings,
  storageSummary,
  onUpdateProfile,
  onUpdateSettings,
  onRequestResetProgress,
  onRequestResetAppData,
  onRestoreSampleDeck,
  onExportJson,
  onOpenStatesPreview,
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [emailDraft, setEmailDraft] = useState(profile.email);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (!editOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [editOpen]);

  const openEditProfile = () => {
    setNameDraft(profile.name);
    setEmailDraft(profile.email);
    setProfileError('');
    setEditOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameDraft.trim();
    const trimmedEmail = emailDraft.trim();
    if (!trimmedName) {
      setProfileError('Display name is required.');
      return;
    }
    onUpdateProfile({
      name: trimmedName,
      email: trimmedEmail || profile.email,
      initials: computeInitials(trimmedName),
    });
    setEditOpen(false);
  };

  return (
    <div className="min-h-[100dvh] md:min-h-screen flex flex-col">
      {/* Top App Bar */}
      <header className="h-14 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md md:bg-light-surface-container-lowest md:dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant px-4 md:px-gutter-md lg:px-gutter-lg flex items-center justify-between sticky top-0 z-20">
        <h1 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
          Settings
        </h1>
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          v1.0.0
        </span>
      </header>

      <main className="flex-1 p-4 md:p-gutter-lg pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10 max-w-3xl w-full mx-auto flex flex-col gap-4 md:gap-gutter-md">
        {/* Profile Card */}
        <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-headline-sm shrink-0">
              {profile.initials}
            </div>
            <div className="min-w-0">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
                {profile.name}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {profile.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openEditProfile}
            className="shrink-0 min-h-[40px] md:min-h-0 px-3.5 md:px-3 py-1.5 rounded-xl md:rounded bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant font-label text-label-md text-light-primary dark:text-dark-primary cursor-pointer hover:bg-light-surface-container"
          >
            Edit
          </button>
        </section>

        {/* Appearance */}
        <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Appearance
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Choose your preferred FlashLearn display theme
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Theme selection">
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: false })}
              aria-pressed={!settings.darkMode}
              className={`min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl md:rounded border font-label text-label-md transition-colors cursor-pointer ${
                !settings.darkMode
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/70 dark:border-dark-outline-variant hover:bg-light-surface-container'
              }`}
            >
              <Icon name="light_mode" className="text-[18px]" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: true })}
              aria-pressed={settings.darkMode}
              className={`min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl md:rounded border font-label text-label-md transition-colors cursor-pointer ${
                settings.darkMode
                  ? 'bg-dark-primary text-dark-on-primary border-dark-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border-light-outline-variant/70 dark:border-dark-outline-variant hover:bg-light-surface-container'
              }`}
            >
              <Icon name="dark_mode" className="text-[18px]" />
              <span>Dark</span>
            </button>
          </div>
        </section>

        {/* Study Preferences */}
        <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Study Preferences
          </h2>

          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            <div className="py-3 first:pt-0 last:pb-0 flex flex-col gap-2">
              <label
                htmlFor="default-study-mode"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Default Study Mode
              </label>
              <select
                id="default-study-mode"
                value={settings.defaultStudyMode}
                onChange={(e) => {
                  const nextMode = e.target.value as StudyMode;
                  onUpdateSettings({
                    defaultStudyMode: nextMode,
                    shuffleByDefault: nextMode === 'shuffle' ? true : settings.shuffleByDefault,
                  });
                }}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none"
              >
                <option value="normal">Normal Order</option>
                <option value="shuffle">Shuffle Mode</option>
                <option value="quick">Quick Review (Need Practice Only)</option>
              </select>
            </div>

            <div className="py-3 first:pt-0 last:pb-0 flex flex-col gap-2">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Daily Study Reminder
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Notify at {formatReminderTime(settings.reminderTime)} if streak is pending
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.dailyReminder}
                  onChange={(e) => onUpdateSettings({ dailyReminder: e.target.checked })}
                  className="w-5 h-5 rounded border-light-outline-variant text-light-primary focus:ring-light-secondary accent-light-primary cursor-pointer"
                />
              </label>
              {settings.dailyReminder && (
                <div className="flex items-center gap-2 pt-1">
                  <label
                    htmlFor="reminder-time"
                    className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    Reminder time
                  </label>
                  <input
                    id="reminder-time"
                    type="time"
                    value={settings.reminderTime}
                    onChange={(e) => onUpdateSettings({ reminderTime: e.target.value })}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-2 py-1 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
              )}
            </div>

            <label className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Shuffle Deck by Default
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Randomize card order on session start
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.shuffleByDefault}
                onChange={(e) => {
                  const nextShuffle = e.target.checked;
                  onUpdateSettings({
                    shuffleByDefault: nextShuffle,
                    defaultStudyMode:
                      !nextShuffle && settings.defaultStudyMode === 'shuffle'
                        ? 'normal'
                        : settings.defaultStudyMode,
                  });
                }}
                className="w-5 h-5 rounded border-light-outline-variant text-light-primary focus:ring-light-secondary accent-light-primary cursor-pointer"
              />
            </label>

            <label className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Show Card Notes on Flip
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Reveal optional study cues with answer
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showNotesOnFlip}
                onChange={(e) => onUpdateSettings({ showNotesOnFlip: e.target.checked })}
                className="w-5 h-5 rounded border-light-outline-variant text-light-primary focus:ring-light-secondary accent-light-primary cursor-pointer"
              />
            </label>
          </div>
        </section>

        {/* Daily Goal */}
        <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-2">
          <label
            htmlFor="daily-goal"
            className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
          >
            Daily Card Goal
          </label>
          <select
            id="daily-goal"
            value={settings.dailyGoal}
            onChange={(e) => onUpdateSettings({ dailyGoal: Number(e.target.value) })}
            className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary focus:outline-none"
          >
            <option value={10}>10 cards per day</option>
            <option value={15}>15 cards per day</option>
            <option value={25}>25 cards per day</option>
            <option value={40}>40 cards per day</option>
          </select>
        </section>

        {/* Data & Progress */}
        <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-2.5">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Data &amp; Progress
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onExportJson}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl md:rounded bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer hover:bg-light-surface-container"
            >
              <Icon name="download" className="text-[18px]" />
              <span>Export Deck (JSON)</span>
            </button>
            <button
              type="button"
              onClick={onRestoreSampleDeck}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl md:rounded bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer hover:bg-light-surface-container"
            >
              <Icon name="restore" className="text-[18px]" />
              <span>Restore Sample Deck</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRequestResetProgress}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl md:rounded bg-light-error-container text-light-on-error-container font-label text-label-lg cursor-pointer hover:opacity-90 transition-opacity"
            >
              <Icon name="restart_alt" className="text-[18px]" />
              <span>Reset Study Progress</span>
            </button>
            <button
              type="button"
              onClick={onRequestResetAppData}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl md:rounded border border-light-error/40 text-light-error dark:text-dark-error font-label text-label-lg cursor-pointer hover:bg-light-error-container/50 transition-colors"
            >
              <Icon name="delete_forever" className="text-[18px]" />
              <span>Reset Application Data</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenStatesPreview}
            className="w-full min-h-[40px] py-2 text-center font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer"
          >
            View Empty &amp; Error States
          </button>
        </section>

        {/* Application Information */}
        <section className="rounded-xl md:rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 md:border-light-outline-variant md:dark:border-dark-outline-variant p-4 md:p-gutter-md shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Icon name="style" className="text-[22px]" />
            </div>
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                FlashLearn
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Learn Smarter. Remember Better.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Version
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
                1.0.0
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Flashcards
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {storageSummary.cardCount}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Subjects
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {storageSummary.subjectCount}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Sessions
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {storageSummary.sessionCount}
              </dd>
            </div>
          </dl>

          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Built for the CodeAlpha App Development Internship. All decks, settings, and study history are stored locally in your browser using LocalStorage.
          </p>
        </section>
      </main>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 bg-light-on-surface/50 dark:bg-black/65 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md"
          onClick={() => setEditOpen(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl sm:rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border-t sm:border border-light-outline-variant/70 dark:border-dark-outline-variant p-5 sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-gutter-lg shadow-xl flex flex-col gap-4 animate-surface-enter"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Edit Profile
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setEditOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Name <span className="text-light-error">*</span>
              </label>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => {
                  setNameDraft(e.target.value);
                  if (profileError) setProfileError('');
                }}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              />
              {profileError && (
                <p className="font-body text-body-sm text-light-error">{profileError}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Email
              </label>
              <input
                type="email"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
