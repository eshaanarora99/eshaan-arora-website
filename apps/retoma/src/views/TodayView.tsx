import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  Info,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { EnergyMode, SessionDurationOption } from '../types/domain';
import { buildAdaptiveSessionPlan } from '../engine/sessionPlanner';
import { summarizeReceptiveVsProductive } from '../engine/learnerModel';

const DURATIONS: Array<{ value: SessionDurationOption; label: string }> = [
  { value: 3, label: '3m' },
  { value: 5, label: '5m' },
  { value: 10, label: '10m' },
  { value: 15, label: '15m' },
  { value: 20, label: '20m' },
  { value: 30, label: '30m' },
  { value: 0, label: 'Open' },
];

const ENERGIES: Array<{ value: EnergyMode; label: string; desc: string }> = [
  { value: 'low', label: 'Low energy', desc: 'Lighter retrieval, gentle reading & listening' },
  { value: 'normal', label: 'Normal', desc: 'Balanced maintenance, grammar & input' },
  { value: 'intensive', label: 'Intensive', desc: 'Unaided recall, interleaved drills & output' },
];

export const TodayView: React.FC = () => {
  const {
    profile,
    curriculum,
    events,
    allLexemes,
    vocabCards,
    grammarMastery,
    errors,
    skillEstimates,
    diagnosticRuns,
    inactivityStatus,
    activeDailySession,
    startDailySession,
    updateProfile,
    setActiveTab,
    setPracticeSubmode,
    setSelectedConceptId,
    setSelectedPassageId,
    setSelectedListeningId,
    setSelectedScenarioId,
  } = useRetoma();

  const [duration, setDuration] = useState<SessionDurationOption>(
    profile?.defaultDurationMinutes ?? 10,
  );
  const [energy, setEnergy] = useState<EnergyMode>(profile?.defaultEnergy ?? 'normal');
  const [onboardingDismissed, setOnboardingDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('retoma_onboarding_dismissed_v1') === '1';
    } catch {
      return false;
    }
  });

  const pausedDiagnostic = useMemo(
    () => diagnosticRuns.find((r) => r.status === 'paused' || r.status === 'in_progress'),
    [diagnosticRuns],
  );
  const hasCompletedDiagnostic = useMemo(
    () => diagnosticRuns.some((r) => r.status === 'completed'),
    [diagnosticRuns],
  );

  const recVsProd = useMemo(
    () => summarizeReceptiveVsProductive(skillEstimates),
    [skillEstimates],
  );

  const sessionPlan = useMemo(() => {
    if (!profile || !curriculum) return null;
    return buildAdaptiveSessionPlan({
      profile,
      curriculum,
      allLexemes,
      vocabCards,
      grammarMastery,
      recentErrors: errors,
      skillEstimates,
      daysInactive: inactivityStatus.daysInactive,
      learningEvents: events,
      durationMinutes: duration,
      energy,
    });
  }, [
    profile,
    curriculum,
    allLexemes,
    vocabCards,
    grammarMastery,
    errors,
    skillEstimates,
    inactivityStatus.daysInactive,
    events,
    duration,
    energy,
  ]);

  const handleDurationChange = (val: SessionDurationOption) => {
    setDuration(val);
    void updateProfile({ defaultDurationMinutes: val });
  };

  const handleEnergyChange = (val: EnergyMode) => {
    setEnergy(val);
    void updateProfile({ defaultEnergy: val });
  };

  const launchDailySession = () => {
    if (!activeDailySession && sessionPlan) {
      startDailySession(sessionPlan);
    }
    setActiveTab('practice');
    setPracticeSubmode('daily_session');
  };

  const dismissOnboarding = () => {
    setOnboardingDismissed(true);
    try {
      window.localStorage.setItem('retoma_onboarding_dismissed_v1', '1');
    } catch {
      // ignore
    }
  };

  const launchDiagnostic = () => {
    setActiveTab('practice');
    setPracticeSubmode('diagnostic');
  };

  const launchRecovery = () => {
    setActiveTab('practice');
    setPracticeSubmode('recovery');
  };

  if (!profile || !curriculum || !sessionPlan) return null;

  return (
    <div className="space-y-6">
      {/* Editorial Header — Clean, Mobile-First, Low Friction */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-[var(--border)]">
        <div>
          <p className="text-xs font-stat uppercase tracking-wider text-[var(--accent)] mb-1">
            Retoma · Local-First Spanish Workbench
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold leading-tight">
            Pick up where your fluency left off.
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          className="text-xs font-stat text-[var(--ink-muted)] hover:text-[var(--accent)] self-start sm:self-end cursor-pointer"
        >
          {recVsProd.receptiveN + recVsProd.productiveN > 0
            ? `Detailed estimates (${recVsProd.receptiveCefr} / ${recVsProd.productiveCefr}) in Progress →`
            : 'Detailed analytics in Progress →'}
        </button>
      </section>

      {/* Rust Recovery Banner (shown automatically on inactivity >= threshold) */}
      {inactivityStatus.isRusty && (
        <section
          id="rust-recovery-banner"
          className="retoma-card p-4 sm:p-5 border-l-4 border-l-[var(--warn)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[var(--warn)] font-semibold text-sm">
              <RefreshCw className="w-4 h-4" />
              <span>Rust Recovery Mode · {inactivityStatus.headline}</span>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-2xl">
              {inactivityStatus.guidance}
            </p>
          </div>
          <button
            id="launch-recovery-btn"
            type="button"
            onClick={launchRecovery}
            className="retoma-btn-primary px-4 py-2.5 text-sm shrink-0 inline-flex items-center justify-center gap-2"
          >
            <span>Start 3-min Recalibration</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Adaptive Daily Session Composer — Above-the-Fold 1–2 Interaction Start */}
      <section className="retoma-card p-4 sm:p-6 space-y-4 sm:space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold">Today’s Adaptive Session</h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
              Start immediately with your saved rhythm, or adjust time &amp; energy in one tap.
            </p>
          </div>
          <button
            id="start-daily-session-btn"
            type="button"
            onClick={launchDailySession}
            className="retoma-btn-primary px-5 py-3 text-sm inline-flex items-center justify-center gap-2 min-h-[46px] w-full sm:w-auto"
          >
            <Play className="w-4 h-4" />
            <span>
              {activeDailySession
                ? `Resume Session (Step ${activeDailySession.stepIndex + 1}/${activeDailySession.plan.items.length})`
                : `Begin Session (~${Math.max(1, Math.round(sessionPlan.totalEstimatedMinutes))} min)`}
            </span>
          </button>
        </div>

        {/* One-Tap Quick Modes for Returning Learners */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('practice');
              setPracticeSubmode('vocab_review');
            }}
            className="retoma-btn-secondary px-3 py-1.5 text-xs min-h-[38px]"
          >
            Vocab SRS ({sessionPlan.totalDueVocab} due)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('practice');
              setPracticeSubmode('listening_studio');
            }}
            className="retoma-btn-secondary px-3 py-1.5 text-xs min-h-[38px]"
          >
            Listening &amp; Dictation
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('practice');
              setPracticeSubmode('fluency_studio');
            }}
            className="retoma-btn-secondary px-3 py-1.5 text-xs min-h-[38px]"
          >
            Timed Speaking &amp; Fluency
          </button>
        </div>

        {/* Duration & Energy Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Available Time</span>
            </label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Session duration">
              {DURATIONS.map((d) => {
                const active = duration === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => handleDurationChange(d.value)}
                    aria-pressed={active}
                    className={`px-3 min-h-[40px] rounded-lg text-sm font-stat cursor-pointer border ${
                      active
                        ? 'bg-[var(--accent)] text-white dark:text-[#082026] border-[var(--accent)] font-semibold'
                        : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--border)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Energy Mode</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Energy mode">
              {ENERGIES.map((e) => {
                const active = energy === e.value;
                return (
                  <button
                    key={e.value}
                    type="button"
                    onClick={() => handleEnergyChange(e.value)}
                    aria-pressed={active}
                    className={`px-3 py-2 min-h-[44px] rounded-lg text-xs sm:text-sm font-medium cursor-pointer border text-left ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)] font-semibold'
                        : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--border)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    {e.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Transparent Planner Rationale */}
        <div className="retoma-subtle p-3.5 text-sm text-[var(--ink-muted)] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div>
            <span className="font-medium text-[var(--ink)]">Why this plan: </span>
            {sessionPlan.summaryRationale}
          </div>
        </div>

        {/* Planned Exercise Queue with Per-Item Rationales */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)]">
            <span>Selected Queue ({sessionPlan.items.length} items)</span>
            <span>
              Due SRS: {sessionPlan.totalDueVocab}
              {sessionPlan.deferredDueVocab > 0 && ` (${sessionPlan.deferredDueVocab} deferred)`}
            </span>
          </div>
          <ul className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--surface)]">
            {sessionPlan.items.map((item, idx) => (
              <li
                key={item.id}
                className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-stat text-xs text-[var(--ink-muted)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold">{item.title}</span>
                    <span className="font-stat text-[11px] px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                      {item.cefr}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                      {item.categoryBucket.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">{item.selectionReason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (item.kind === 'vocab_review') {
                      setActiveTab('practice');
                      setPracticeSubmode('vocab_review');
                    } else if (item.kind === 'grammar_drill') {
                      setSelectedConceptId(item.conceptId ?? null);
                      setActiveTab('practice');
                      setPracticeSubmode('grammar_lab');
                    } else if (item.kind === 'reading_listening') {
                      setSelectedPassageId(item.passageId ?? null);
                      setActiveTab('practice');
                      setPracticeSubmode('reading_studio');
                    } else if (item.kind === 'listening_activity') {
                      setSelectedListeningId(item.listeningActivityId ?? null);
                      setActiveTab('practice');
                      setPracticeSubmode('listening_studio');
                    } else if (item.kind === 'conversation_prompt') {
                      setSelectedScenarioId(item.scenarioId ?? null);
                      setActiveTab('conversation');
                    }
                  }}
                  className="text-xs font-medium text-[var(--accent)] hover:underline self-start sm:self-center shrink-0 min-h-[36px] px-2 cursor-pointer"
                >
                  Open directly →
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Returning Intermediate Orientation (dismissible, non-blocking, shown before first event) */}
      {events.length === 0 && !onboardingDismissed && (
        <section
          id="returning-onboarding-card"
          className="retoma-card p-5 space-y-3 border-l-4 border-l-[var(--accent)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
                Built for Returning Intermediate Learners (B1 → B2/C1)
              </p>
              <h2 className="text-lg font-semibold mt-0.5">How Retoma works without streaks or reset gates</h2>
            </div>
            <button
              type="button"
              onClick={dismissOnboarding}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] px-2 py-1 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[var(--ink-muted)]">
            <li className="p-3 rounded-lg bg-[var(--surface-subtle)] space-y-1">
              <strong className="text-[var(--ink)] block">1. Start immediately or map baseline</strong>
              Tap <em>Begin Session</em> above right away, or run the Quick (12-item) / Comprehensive (49-item) adaptive diagnostic below.
            </li>
            <li className="p-3 rounded-lg bg-[var(--surface-subtle)] space-y-1">
              <strong className="text-[var(--ink)] block">2. Exposure-aware variety</strong>
              Your daily queue rotates across 500 lemmas, 300 grammar drills, 50 passages, 50 listening clips, and 30 dialogues with zero streak penalties.
            </li>
            <li className="p-3 rounded-lg bg-[var(--surface-subtle)] space-y-1">
              <strong className="text-[var(--ink)] block">3. Offline &amp; private by default</strong>
              All progress lives in local IndexedDB with full JSON backup/restore in Progress. Optional AI remains off unless you enable it.
            </li>
          </ul>
        </section>
      )}

      {/* Diagnostic Prompt Card (below primary session CTA so returning learners start in 1–2 taps) */}
      {(!hasCompletedDiagnostic || pausedDiagnostic) && (
        <section
          id="diagnostic-cta-card"
          className="retoma-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
              <Compass className="w-4 h-4" />
              <span>
                {pausedDiagnostic
                  ? `Paused Diagnostic (${pausedDiagnostic.responses.length} items answered)`
                  : 'Optional Adaptive Diagnostic'}
              </span>
            </div>
            <h2 className="text-lg font-semibold">
              {pausedDiagnostic
                ? 'Resume your B1–C1 skill baseline'
                : 'Map your receptive vs. productive baseline'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl">
              Choose Quick (~5 min, 12 items) or Comprehensive (~20 min, 49 items for tighter
              uncertainty intervals). Pause and resume anytime.
            </p>
          </div>
          <button
            id="start-diagnostic-btn"
            type="button"
            onClick={launchDiagnostic}
            className="retoma-btn-secondary px-4 py-2.5 text-sm shrink-0 inline-flex items-center justify-center gap-2"
          >
            <span>{pausedDiagnostic ? 'Resume Diagnostic' : 'Run Diagnostic'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Honest Methodology Footer Note */}
      <section className="flex items-start gap-2.5 text-xs text-[var(--ink-muted)] px-1">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[var(--ink-muted)]" />
        <p>
          All learner data stays in your browser’s IndexedDB. CEFR labels are informal diagnostic
          estimates—never formal certification. Optional AI providers remain disabled unless you
          configure one under Progress → Settings.
        </p>
      </section>
    </div>
  );
};
