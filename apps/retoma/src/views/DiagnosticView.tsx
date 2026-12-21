import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Mic,
  Pause,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { DiagnosticRunRecord } from '../types/domain';
import {
  applyDiagnosticResponse,
  createDiagnosticRun,
  finalizeDiagnosticRun,
  selectNextDiagnosticItem,
} from '../engine/diagnostic';
import { summarizeReceptiveVsProductive } from '../engine/learnerModel';
import {
  isSpeechRecognitionSupported,
  speakSpanish,
  startSpanishDictation,
  type RecognitionHandle,
} from '../speech/speechService';

const SELF_ASSESSMENT_OPTIONS: Array<{ value: 1 | 2 | 3 | 4; label: string }> = [
  { value: 1, label: '1 · Struggled to express the idea' },
  { value: 2, label: '2 · Basic idea with noticeable gaps' },
  { value: 3, label: '3 · Clear response with minor slips' },
  { value: 4, label: '4 · Fluent, accurate, and natural' },
];

export const DiagnosticView: React.FC = () => {
  const {
    repo,
    curriculum,
    profile,
    diagnosticRuns,
    events,
    refreshAll,
    setPracticeSubmode,
    setActiveTab,
  } = useRetoma();

  const existingOpenRun = useMemo(
    () => diagnosticRuns.find((r) => r.status === 'in_progress' || r.status === 'paused') ?? null,
    [diagnosticRuns],
  );
  const lastCompletedRun = useMemo(
    () => diagnosticRuns.find((r) => r.status === 'completed') ?? null,
    [diagnosticRuns],
  );

  const [activeRun, setActiveRun] = useState<DiagnosticRunRecord | null>(existingOpenRun);
  const [includeSpeaking, setIncludeSpeaking] = useState(true);
  const [answer, setAnswer] = useState('');
  const [selfAssessment, setSelfAssessment] = useState<1 | 2 | 3 | 4 | undefined>(undefined);
  const [audioPlayedCount, setAudioPlayedCount] = useState(0);
  const [showTranscriptFallback, setShowTranscriptFallback] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const itemStartRef = useRef<number>(Date.now());
  const micHandleRef = useRef<RecognitionHandle | null>(null);

  if (!curriculum || !profile) return null;

  const currentItem =
    activeRun && activeRun.status === 'in_progress'
      ? selectNextDiagnosticItem(activeRun, curriculum.diagnosticItems, includeSpeaking)
      : null;

  const totalTargetItems = includeSpeaking ? 12 : 11;
  const isListeningItem = Boolean(currentItem?.audioTextEs);
  const listeningUnlocked = !isListeningItem || audioPlayedCount > 0 || showTranscriptFallback;

  const resetItemUi = () => {
    setAnswer('');
    setSelfAssessment(undefined);
    setAudioPlayedCount(0);
    setShowTranscriptFallback(false);
    setSpeechNotice(null);
    itemStartRef.current = Date.now();
  };

  const handleStartOrResume = async () => {
    if (existingOpenRun) {
      const resumed: DiagnosticRunRecord = {
        ...existingOpenRun,
        status: 'in_progress',
        updatedAt: new Date().toISOString(),
      };
      await repo.putDiagnosticRun(resumed);
      setActiveRun(resumed);
      setLastFeedback(null);
      resetItemUi();
      await refreshAll();
      return;
    }

    const fresh = createDiagnosticRun(repo.ownerId, 'initial_diagnostic');
    await repo.putDiagnosticRun(fresh);
    setActiveRun(fresh);
    setLastFeedback(null);
    resetItemUi();
    await refreshAll();
  };

  const handleStartFresh = async () => {
    const fresh = createDiagnosticRun(repo.ownerId, 'initial_diagnostic');
    await repo.putDiagnosticRun(fresh);
    setActiveRun(fresh);
    setLastFeedback(null);
    resetItemUi();
    await refreshAll();
  };

  const handlePause = async () => {
    if (!activeRun) return;
    const paused: DiagnosticRunRecord = {
      ...activeRun,
      status: 'paused',
      updatedAt: new Date().toISOString(),
    };
    await repo.putDiagnosticRun(paused);
    setActiveRun(paused);
    await refreshAll();
  };

  const handlePlayAudio = (rate: number) => {
    if (!currentItem?.audioTextEs) return;
    const started = speakSpanish(currentItem.audioTextEs, {
      dialect: profile.dialect,
      rate,
      onError: (msg) => setSpeechNotice(msg),
    });
    if (started) {
      setAudioPlayedCount((c) => c + 1);
    } else {
      setSpeechNotice('Browser speech synthesis unavailable — use transcript fallback below.');
    }
  };

  const handleSubmitAnswer = async (overrideAnswer?: string) => {
    if (!activeRun || !currentItem) return;
    if (isListeningItem && !listeningUnlocked) return;
    const finalAnswer = (overrideAnswer ?? answer).trim();
    if (!finalAnswer) return;

    const latencyMs = Math.max(200, Date.now() - itemStartRef.current);
    const { updatedRun, event, feedbackEn } = applyDiagnosticResponse(
      activeRun,
      currentItem,
      finalAnswer,
      latencyMs,
      new Date(),
      {
        transcriptUsed: isListeningItem && showTranscriptFallback,
        selfAssessment,
      },
    );

    await repo.appendEvent(event);
    await repo.touchActivity();

    const nextCandidate = selectNextDiagnosticItem(
      updatedRun,
      curriculum.diagnosticItems,
      includeSpeaking,
    );

    if (!nextCandidate) {
      const allEvents = await repo.listEvents();
      const finished = finalizeDiagnosticRun(updatedRun, allEvents);
      await repo.putDiagnosticRun(finished);
      await repo.saveProfile({
        ...(await repo.getOrCreateProfile()),
        diagnosticCompletedAt: finished.completedAt,
      });
      setActiveRun(finished);
    } else {
      await repo.putDiagnosticRun(updatedRun);
      setActiveRun(updatedRun);
    }

    setLastFeedback({ correct: event.correct, text: feedbackEn });
    resetItemUi();
    await refreshAll();
  };

  const toggleDictation = () => {
    if (isListeningMic) {
      micHandleRef.current?.stop();
      setIsListeningMic(false);
      return;
    }
    setSpeechNotice(null);
    const handle = startSpanishDictation({
      dialect: profile.dialect,
      onTranscript: (text) => setAnswer(text),
      onEnd: () => setIsListeningMic(false),
      onError: (reason) => {
        setIsListeningMic(false);
        setSpeechNotice(reason);
      },
    });
    if (handle) {
      micHandleRef.current = handle;
      setIsListeningMic(true);
    }
  };

  const displayCompleted =
    activeRun?.status === 'completed' ? activeRun : !activeRun ? lastCompletedRun : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setPracticeSubmode('hub')}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Practice</span>
        </button>
        {activeRun?.status === 'in_progress' && (
          <button
            id="diagnostic-pause-btn"
            type="button"
            onClick={handlePause}
            className="retoma-btn-secondary px-3.5 py-2 text-sm inline-flex items-center gap-1.5"
          >
            <Pause className="w-4 h-4" />
            <span>Pause & Save</span>
          </button>
        )}
      </div>

      {/* Intro / Paused State */}
      {(!activeRun || activeRun.status === 'paused') && (
        <section className="retoma-card p-6 space-y-5">
          <div>
            <p className="text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
              Bayesian Rasch Adaptive Assessment · Disjoint Item Bank
            </p>
            <h1 className="text-3xl font-semibold mt-1">
              {activeRun?.status === 'paused'
                ? 'Diagnostic Paused'
                : 'Adaptive Spanish Diagnostic'}
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-2 max-w-2xl">
              Starts centered at B1 (prior θ=0, SD=1.15) and selects items maximizing Fisher
              information across reading, audio-required listening, vocabulary recognition, unaided
              recall, grammar, writing, and optional speech. Uses provisional, uncalibrated CEFR
              thresholds and reports posterior uncertainty.
            </p>
          </div>

          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={includeSpeaking}
              onChange={(e) => setIncludeSpeaking(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            <span>
              Include optional spoken production prompt (uses Web Speech dictation when supported,
              or typed spoken-style fallback; raw audio is never saved)
            </span>
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              id="diagnostic-begin-btn"
              type="button"
              onClick={handleStartOrResume}
              className="retoma-btn-primary px-5 py-2.5 text-sm"
            >
              {activeRun?.status === 'paused'
                ? `Resume Diagnostic (${activeRun.responses.length}/${totalTargetItems} answered)`
                : 'Begin Adaptive Diagnostic'}
            </button>
            {lastCompletedRun && (
              <button
                type="button"
                onClick={handleStartFresh}
                className="retoma-btn-secondary px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Start Fresh Reassessment</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Active Diagnostic Item */}
      {activeRun?.status === 'in_progress' && currentItem && (
        <section className="retoma-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-stat text-[var(--ink-muted)]">
            <span>
              Item {activeRun.responses.length + 1} of {totalTargetItems} ·{' '}
              {currentItem.skill.replace('_', ' ').toUpperCase()} ({currentItem.receptiveOrProductive})
            </span>
            <span>
              Provisional {currentItem.cefr} (b={currentItem.difficulty.toFixed(1)}) · Posterior θ=
              {activeRun.currentTheta.toFixed(2)} ±{(activeRun.currentPosteriorSd ?? 1.15).toFixed(2)}
            </span>
          </div>

          <div className="w-full h-1.5 bg-[var(--surface-subtle)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all"
              style={{
                width: `${Math.min(100, (activeRun.responses.length / totalTargetItems) * 100)}%`,
              }}
            />
          </div>

          <div className="space-y-3">
            <p className="text-sm text-[var(--ink-muted)]">{currentItem.instructionEn}</p>

            {currentItem.audioTextEs && (
              <div className="retoma-subtle p-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    id="diag-play-audio-btn"
                    type="button"
                    onClick={() => handlePlayAudio(0.95)}
                    className="retoma-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>
                      {audioPlayedCount > 0 ? `Replay Audio (${audioPlayedCount}×)` : 'Play Audio (Required)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayAudio(0.78)}
                    className="retoma-btn-secondary px-3.5 py-2 text-sm"
                  >
                    Play Slower (0.78×)
                  </button>
                  <button
                    id="diag-transcript-fallback-btn"
                    type="button"
                    onClick={() => setShowTranscriptFallback((v) => !v)}
                    className="text-xs text-[var(--accent)] hover:underline px-2 min-h-[36px] cursor-pointer"
                  >
                    {showTranscriptFallback
                      ? 'Hide transcript'
                      : 'Audio unavailable? Show transcript (limited weight)'}
                  </button>
                </div>
                {!listeningUnlocked && (
                  <p className="text-xs text-[var(--ink-muted)]">
                    Play the Spanish audio above to unlock the listening answer choices.
                  </p>
                )}
                {showTranscriptFallback && (
                  <p className="font-editorial text-base italic border-t border-[var(--border)] pt-2">
                    «{currentItem.audioTextEs}»{' '}
                    <span className="not-italic text-xs text-[var(--warn)] block mt-1">
                      Transcript fallback active: response will be recorded with reduced listening weight.
                    </span>
                  </p>
                )}
              </div>
            )}

            <p className="font-editorial text-xl sm:text-2xl leading-relaxed">
              {currentItem.promptEs}
            </p>
          </div>

          {currentItem.options && currentItem.options.length > 0 ? (
            <div className="space-y-2">
              {currentItem.options.map((opt, i) => (
                <button
                  key={opt}
                  id={`diag-option-${i}`}
                  type="button"
                  disabled={!listeningUnlocked}
                  onClick={() => void handleSubmitAnswer(opt)}
                  className="w-full text-left p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50 text-sm sm:text-base cursor-pointer min-h-[48px] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSubmitAnswer();
              }}
              className="space-y-3"
            >
              {currentItem.skill === 'writing' || currentItem.skill === 'speaking' ? (
                <>
                  <textarea
                    id="diagnostic-text-input"
                    rows={3}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Escribe 2–3 oraciones completas y variadas en español..."
                    className="retoma-input w-full text-base"
                  />
                  <div className="retoma-subtle p-3.5 space-y-2">
                    <div className="text-xs text-[var(--ink-muted)]">
                      <strong>Offline self-assessment (optional):</strong> Because offline rules
                      cannot fully judge semantic adequacy, rate how naturally you expressed your
                      meaning:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {SELF_ASSESSMENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSelfAssessment(opt.value)}
                          aria-pressed={selfAssessment === opt.value}
                          className={`text-left px-3 py-2 rounded-lg text-xs border cursor-pointer min-h-[38px] ${
                            selfAssessment === opt.value
                              ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                              : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <input
                  id="diagnostic-short-input"
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your Spanish answer (ñ is distinct from n)..."
                  className="retoma-input w-full text-base"
                  autoComplete="off"
                />
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  id="diagnostic-submit-btn"
                  type="submit"
                  disabled={!answer.trim()}
                  className="retoma-btn-primary px-5 py-2.5 text-sm"
                >
                  Submit Answer
                </button>
                {currentItem.skill === 'speaking' && (
                  <button
                    type="button"
                    onClick={toggleDictation}
                    className="retoma-btn-secondary px-4 py-2.5 text-sm inline-flex items-center gap-2"
                  >
                    <Mic className="w-4 h-4" />
                    <span>
                      {isListeningMic
                        ? 'Stop Dictation'
                        : isSpeechRecognitionSupported()
                          ? 'Dictate in Spanish'
                          : 'Dictation unavailable (type instead)'}
                    </span>
                  </button>
                )}
              </div>
              {speechNotice && <p className="text-xs text-[var(--warn)]">{speechNotice}</p>}
            </form>
          )}

          {lastFeedback && (
            <div
              className={`p-3.5 rounded-xl text-sm border ${
                lastFeedback.correct
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)]/30 text-[var(--ink)]'
                  : 'bg-[var(--warn-soft)] border-[var(--warn)]/30 text-[var(--ink)]'
              }`}
            >
              <strong>Previous item:</strong> {lastFeedback.text}
            </div>
          )}
        </section>
      )}

      {/* Completed Diagnostic Results */}
      {displayCompleted && displayCompleted.skillEstimates && (
        <section id="diagnostic-results-card" className="retoma-card p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Diagnostic Summary · {displayCompleted.responses.length} Assessment Items</span>
              </div>
              <h2 className="text-2xl font-semibold mt-1">Skill-Specific Baseline Estimates</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                Bayesian Rasch EAP estimates using provisional, uncalibrated CEFR thresholds (total
                learner events: {events.length}). Retoma does not grant formal CEFR certification.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className="retoma-btn-primary px-4 py-2 text-sm shrink-0"
            >
              Go to Today’s Plan
            </button>
          </div>

          {(() => {
            const summary = summarizeReceptiveVsProductive(displayCompleted.skillEstimates);
            return (
              <div className="retoma-subtle p-4 text-sm space-y-1">
                <div className="font-semibold">
                  Receptive ({summary.receptiveN > 0 ? summary.receptiveCefr : '—'}, n=
                  {summary.receptiveN}) vs. Productive (
                  {summary.productiveN > 0 ? summary.productiveCefr : '—'}, n={summary.productiveN})
                </div>
                <p className="text-[var(--ink-muted)]">{summary.gapNote}</p>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayCompleted.skillEstimates.map((est) => (
              <div key={est.skill} className="border border-[var(--border)] rounded-xl p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold capitalize">
                    {est.skill.replace('_', ' ')}
                  </span>
                  <span className="font-stat text-xs px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                    {est.sampleSize > 0 ? est.cefrBand : 'No data'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-stat text-[var(--ink-muted)]">
                  <span>
                    θ={est.theta.toFixed(2)} (95% CI [{est.ciLow}, {est.ciHigh}])
                  </span>
                  <span>
                    v={est.verifiedSampleSize} · lim={est.limitedSampleSize} · {est.confidence}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {est.evidenceSummary}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
