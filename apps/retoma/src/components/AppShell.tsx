import React from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Library,
  MessageSquare,
  Moon,
  Sun,
  WifiOff,
} from 'lucide-react';
import { useRetoma, type NavTab } from '../context/RetomaContext';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'today', label: 'Today', icon: Compass },
  { id: 'practice', label: 'Practice', icon: BookOpen },
  { id: 'conversation', label: 'Conversation', icon: MessageSquare },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    practiceSubmode,
    setPracticeSubmode,
    activeDailySession,
    profile,
    updateProfile,
    isOffline,
  } = useRetoma();

  const showResumeSessionBar =
    Boolean(activeDailySession) &&
    !(activeTab === 'practice' && practiceSubmode === 'daily_session');

  const isDark =
    profile?.theme === 'dark' ||
    (profile?.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  const toggleTheme = () => {
    void updateProfile({ theme: isDark ? 'light' : 'dark' });
  };

  const handleNavClick = (id: NavTab) => {
    setActiveTab(id);
    if (id === 'practice') {
      setPracticeSubmode('hub');
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--accent)] focus:text-white"
      >
        Skip to content
      </a>

      {/* Sticky Editorial Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleNavClick('today')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
              aria-label="Retoma home"
            >
              <span className="w-8 h-8 rounded-lg bg-[#132238] text-[#F7F5F0] flex items-center justify-center font-editorial font-semibold text-lg tracking-tight border border-[#0F766E]/40">
                R
              </span>
              <div>
                <span className="font-editorial text-xl font-semibold tracking-tight leading-none block">
                  Retoma
                </span>
                <span className="text-[11px] text-[var(--ink-muted)] tracking-wide uppercase">
                  Spanish B1 → C1
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  id={`nav-desktop-${id}`}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer min-h-[40px] ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2">
            {isOffline && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--warn-soft)] text-[var(--warn)]"
                title="Running offline from local storage and service worker cache"
              >
                <WifiOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Offline ready</span>
              </span>
            )}
            <span className="hidden sm:inline-block font-stat text-xs px-2.5 py-1 rounded-md bg-[var(--surface-subtle)] text-[var(--ink-muted)] border border-[var(--border)]">
              {profile?.dialect ?? 'es-419'}
            </span>
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={Boolean(isDark)}
              className="w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        id="main-content"
        className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-12"
      >
        {showResumeSessionBar && activeDailySession && (
          <div
            id="resume-daily-session-banner"
            className="mb-4 px-4 py-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/35 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
          >
            <span>
              <strong>Daily session paused in background:</strong> Step{' '}
              {activeDailySession.stepIndex + 1} of {activeDailySession.plan.items.length} (
              {activeDailySession.completedCount} completed)
            </span>
            <button
              id="return-to-daily-session-btn"
              type="button"
              onClick={() => {
                setActiveTab('practice');
                setPracticeSubmode('daily_session');
              }}
              className="retoma-btn-primary px-3.5 py-1.5 text-xs min-h-[36px]"
            >
              Return to Daily Session →
            </button>
          </div>
        )}
        {children}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_96%,transparent)] backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                id={`nav-mobile-${id}`}
                type="button"
                onClick={() => handleNavClick(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-2.5 min-h-[56px] text-[11px] font-medium gap-1 cursor-pointer ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
