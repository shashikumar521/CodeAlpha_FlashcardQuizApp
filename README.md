# FlashLearn — CodeAlpha_FlashcardQuizApp

**Learn Smarter. Remember Better.**

FlashLearn is a responsive mobile, tablet, and desktop flashcard quiz application developed for **Project 1** of the **CodeAlpha App Development Internship**. It helps students create, organize, study, revise, and track their learning progress with interactive flashcards stored locally in the browser.

## 1. Project Overview

FlashLearn runs entirely client-side with no backend server, authentication, or external API dependencies. All flashcards, subjects, categories, study preferences, streaks, weekly activity, and session history are stored in browser `localStorage` with schema validation, migration support, and safe recovery.

## 2. Project Objectives

- Implement a complete, reliable flashcard study workflow with **Question / Answer** flipping and **Previous / Next** navigation.
- Support full **CRUD** operations (Create, Read, Edit, Delete) for flashcards, subjects, and categories.
- Provide multiple study modes (**Normal**, **Shuffle**, **Quick Review**, and **Practice Quiz**).
- Track real-time study metrics, mastery status, streaks, weekly activity, and session history without hardcoded counters.
- Deliver a clean, accessible, responsive experience across mobile smartphones (`360px`–`412px`), tablets (`768px`–`1024px`), and desktop screens (`1440px+`).

## 3. Key Features

### Mandatory CodeAlpha Features
- Display questions on interactive flashcards
- **Show Answer / Show Question** flip toggle (with keyboard support)
- **Next** and **Previous** card navigation
- **Add**, **Edit**, and **Delete** flashcards with validation and confirmation dialogs
- Clean, minimal, distraction-free user interface

### Additional Implemented Features
- **Dynamic Dashboard**: Live totals, mastery breakdown, daily goal progress, weekly activity mini-chart, quick shortcuts (mobile), recently studied & recently created cards, and subject overview
- **Subjects & Categories Management**: Create, edit, and delete subjects with icons and accent colors; add/remove categories with safe reassignment; safe subject deletion dialog with card reassignment or permanent delete
- **Search, Filtering & Sorting**: Search across questions, answers, categories, subjects, and notes; filter by Subject, Category, and Status (`Known`, `Need Practice`, `Not Studied`); mobile bottom-sheet filter panel; 6 sort orders (`Newest`, `Oldest`, `Alphabetical A–Z`, `Subject A–Z`, `Need Practice First`, `Known First`)
- **Study Modes**: Normal order, Shuffle mode, Quick Review (cards marked `Need Practice`), deck picker, restart, and optional notes on flip
- **Practice Quiz**: Multiple-choice quiz with deduplicated distractors preferring the same category and subject, subject filter, instant feedback, live score, results summary, and **Retry Missed** mode
- **Progress Tracking**: Overall mastery bar, explicit `Known`, `Need Practice`, and `Not Studied` counts, daily goal progress, best streak, interactive 7-day weekly activity chart, subject-wise breakdown, and recent session history log
- **Light & Dark Themes**: Explicit Light / Dark theme toggle in Settings
- **LocalStorage Persistence**: Offline client-side persistence under `flashlearn_state_v2` with automatic migration from `v1` and safe corrupted-JSON recovery
- **Data Controls**: Export Deck as **JSON**, Restore Sample Deck, Reset Study Progress, and Reset Application Data *(note: JSON import is not yet implemented)*
- **Error Handling & Empty States**: Dedicated Empty & Error States gallery and React `ErrorBoundary` fallback screen

## 4. Screenshots

Genuine application captures should be added to a `screenshots/` folder before final GitHub submission:

| Screen | Capture Placeholder |
| --- | --- |
| 1. Dashboard (Desktop) | `<!-- Add screenshots/dashboard-desktop.png -->` *Pending capture* |
| 2. Study Flashcards | `<!-- Add screenshots/study-flashcards.png -->` *Pending capture* |
| 3. Flashcard Management | `<!-- Add screenshots/my-flashcards.png -->` *Pending capture* |
| 4. Add Flashcard | `<!-- Add screenshots/add-flashcard.png -->` *Pending capture* |
| 5. Study Progress | `<!-- Add screenshots/study-progress.png -->` *Pending capture* |
| 6. Practice Quiz | `<!-- Add screenshots/practice-quiz.png -->` *Pending capture* |
| 7. Mobile Dashboard | `<!-- Add screenshots/dashboard-mobile.png -->` *Pending capture* |

## 5. Technologies Used

- **React 19** with **TypeScript**
- **Vite** (development server and production bundler)
- **Tailwind CSS v4** with custom design tokens (`Red Hat Text`, `Instrument Sans`, `Red Hat Mono`)
- **Material Symbols Outlined** icons
- **Browser LocalStorage** for client-side persistence

## 6. Project Folder Structure

```text
CodeAlpha_FlashcardQuizApp/
├── .env.example                 # Template environment variables (none required locally)
├── .gitignore                   # Excludes node_modules, dist, build, logs, and .env files
├── index.html                   # App entry HTML, title, metadata, and Google Fonts
├── metadata.json                # App metadata
├── package.json                 # Scripts and dependencies
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite bundler configuration
├── README.md                    # Project documentation
├── design/                      # Imported Stitch mobile reference designs
└── src/
    ├── main.tsx                 # React entry point wrapped in ErrorBoundary
    ├── App.tsx                  # Central app state, navigation, handlers, and dialogs
    ├── index.css                # Tailwind v4 theme tokens & card-flip animation styles
    ├── types.ts                 # TypeScript interfaces and view route definitions
    ├── data/
    │   └── seedData.ts          # Initial sample deck (48 cards, 5 subjects) & empty state
    ├── utils/
    │   └── storage.ts           # LocalStorage v2 persistence, v1 migration, date-keyed stats
    └── components/
        ├── ConfirmDialog.tsx    # Accessible confirmation modal with optional content
        ├── DashboardView.tsx    # Dashboard metrics, shortcuts, weekly chart, recent cards
        ├── ErrorBoundary.tsx    # Runtime error boundary with reload/reset recovery
        ├── FlashcardFormView.tsx # Add & Edit flashcard form with inline validation
        ├── FlashcardsView.tsx   # Library with search, inline/bottom-sheet filters, sort
        ├── Icon.tsx             # Material Symbols icon wrapper
        ├── Navigation.tsx       # Responsive mobile bottom nav, tablet rail, desktop sidebar
        ├── PracticeQuizView.tsx # Multiple-choice quiz mode & results summary
        ├── ProgressView.tsx     # Mastery breakdown, daily goal, weekly chart, sessions
        ├── SettingsView.tsx     # Theme, preferences, JSON export, resets, app info
        ├── StatesView.tsx       # Empty, no-match, and error state previews
        ├── StatusBadge.tsx      # Known / Need Practice / Not Studied status badges
        ├── StudyView.tsx        # Flip flashcard study experience & keyboard shortcuts
        ├── SubjectsView.tsx     # Subject & category CRUD management
        └── Toast.tsx            # Non-blocking notification toast
```

## 7. Installation Instructions

1. **Clone the repository**
   ```bash
   git clone <your-github-repo-url>
   cd CodeAlpha_FlashcardQuizApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## 8. How to Run Locally

Start the development server:
```bash
npm run dev
```

Open the local URL printed by Vite in your browser (configured for port `3000`).

### Verification Commands

Type-check the codebase:
```bash
npm run lint
```

Build for production:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

## 9. Application Usage Instructions

- **First Launch**: FlashLearn seeds a sample deck of **48 flashcards** across **5 subjects** (Computer Science, Programming, AI & ML, Mathematics, and General Knowledge) so you can explore every screen immediately.
- **Dashboard**: View live card counts, streak, today's goal, weekly activity, recently studied/created cards, and quick shortcuts on mobile (**Subjects** and **Practice Quiz**).
- **Study**: Flip between Question and Answer, switch between **Study**, **Shuffle**, **Quick Review**, or **Quiz**, pick a specific deck, and rate cards as **Known** or **Need Practice**.
- **Cards (My Flashcards)**: Search, filter (inline on tablet/desktop; bottom sheet on mobile), sort, add, edit, or delete flashcards.
- **Subjects & Categories**: Add, edit, or remove subjects and categories. Deleting a subject lets you reassign its flashcards or delete them together.
- **Practice Quiz**: Answer multiple-choice questions generated from your deck, check instant feedback, review results, and retry missed cards.
- **Progress**: Inspect overall mastery, `Known` / `Need Practice` / `Not Studied` totals, best streak, daily goal, weekly activity bars, subject progress, and recent study sessions.
- **Settings**: Switch between **Light** and **Dark** themes, change default study mode and daily goal, toggle reminders and notes, export your deck as JSON, restore the sample deck, reset study progress, or clear all application data.

### Keyboard Shortcuts (Study Screen)
- `Space` or `Enter` — Flip between Question and Answer
- `←` / `→` — Navigate Previous / Next card
- `1` — Mark card as **Need Practice**
- `2` — Mark card as **Known**
- `Escape` — Close open modals, menus, filter sheets, and deck pickers

## 10. Data Storage Explanation

All user data is stored exclusively in the browser's `localStorage` under the key `flashlearn_state_v2`:

- Existing data is never overwritten on page reload. Sample data only loads on first launch or when you explicitly choose **Restore Sample Deck** in Settings.
- Legacy `flashlearn_state_v1` data (including `weeklyActivity` and `shuffleByDefault`) is migrated automatically on load.
- Invalid or corrupted JSON falls back safely to a valid state.
- **Reset Study Progress** resets card statuses, streaks, activity, and session history while keeping your decks; **Reset Application Data** clears saved storage and reloads a clean state.
- Clearing browser site data removes local storage, so use **Settings → Export Deck (JSON)** to save backups.

## 11. CodeAlpha Internship Information

- **Program**: CodeAlpha App Development Internship
- **Project**: Project 1 — Flashcard Quiz App (`CodeAlpha_FlashcardQuizApp`)
- **Application Name**: FlashLearn (*Learn Smarter. Remember Better.*)

## 12. Future Improvements

- **JSON Import** with schema validation to restore exported decks directly inside the app
- **Spaced Repetition Scheduling** (e.g., SM-2 intervals) for adaptive review timing
- **Offline PWA Support** (service worker + manifest) for installable mobile usage
- **CSV Import / Export** for spreadsheet-based flashcard creation
- **Automated End-to-End Tests** (Playwright) covering CRUD flows and responsive viewports (`360px`–`1440px`)

## 13. Author Information

- **Email**: shashisudarsi@gmail.com
- **Repository**: `CodeAlpha_FlashcardQuizApp`

## 14. License

This project was created for the CodeAlpha App Development Internship for educational and portfolio purposes. Add a `LICENSE` file (such as MIT) if you wish to distribute it under a specific open-source license.
