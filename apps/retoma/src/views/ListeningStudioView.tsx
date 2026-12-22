import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Headphones,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Timer,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { CefrLevel, ListeningActivity } from '../types/domain';
import { speakSpanish, stopSpeaking } from '../speech/speechService';
import { normalizeSpanish, tokenizeSpanish } from '../engine/spanishText';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import { SpanishAccentBar } from '../components/SpanishAccentBar';

type StudioTab = 'comprehension' | 'dictation' | 'shadowing' | 'oral_summary';

const FORMAT_LABELS: Record<ListeningActivity['format'], string> = {
  announcement: 'Announcement',
  voicemail: 'Voicemail',
  dialogue: 'Dialogue',
  podcast_brief: 'Podcast Brief',
  lecture_excerpt: 'Lecture',
  news_summary: 'News Brief',
  interview: 'Interview',
  monologue: 'Monologue',
};

const SPEEDS = [0.75, 0.9, 1.0, 1.15, 1.25];

function diffDictation(userInput: string, targetEs: string) {
  const userTokens = tokenizeSpanish(userInput);
  const targetTokens = tokenizeSpanish(targetEs);
  const matched = targetTokens.map((tok, i) => ({
    target: tok,
    user: userTokens[i] ?? '',
    exact: normalizeSpanish(userTokens[i] ?? '') === normalizeSpanish(tok),
  }));
  const hits = matched.filter((m) => m.exact).length;
  const accuracy = targetTokens.length > 0 ? hits / targetTokens.length : 0;
  const exactFull = normalizeSpanish(userInput) === normalizeSpanish(targetEs);
  return { matched, hits, total: targetTokens.length, accuracy, exactFull };
}

export const ListeningStudioView: React.FC = () => {
  const {
    curriculum,
    profile,
    selectedListeningId,
    setPracticeSubmode,
    recordLearningEvent,
    recordError,
  } = useRetoma();

  const activities = curriculum?.listeningActivities ?? [];
  const [cefrFilter, setCefrFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [formatFilter, setFormatFilter] = useState<'ALL' | ListeningActivity['format']>('ALL');
  const [selectedId, setSelectedId] = useState<string>(
    selectedListeningId ?? activities[0]?.id ?? '',
  );

  useEffect(() => {
    if (selectedListeningId) {
      setSelectedId(selectedListeningId);
    }
  }, [selectedListeningId]);
  const [tab, setTab] = useState<StudioTab>('comprehension');
  const [rate, setRate] = useState(0.95);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Audio-first comprehension state
  const [audioPlayed, setAudioPlayed] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [compAnswer, setCompAnswer] = useState<string | null>(null);
  const [compSubmitted, setCompSubmitted] = useState(false);

  // Dictation state
  const [dictationPlayed, setDictationPlayed] = useState(false);
  const [dictationInput, setDictationInput] = useState('');
  const [dictationResult, setDictationResult] = useState<ReturnType<typeof diffDictation> | null>(
    null,
  );

  // Shadowing state
  const [shadowIndex, setShadowIndex] = useState(0);
  const [shadowPauseSec, setShadowPauseSec] = useState(4);
  const [shadowCountdown, setShadowCountdown] = useState<number | null>(null);
  const [shadowCompletedSegments, setShadowCompletedSegments] = useState<Record<number, boolean>>(
    {},
  );
  const shadowTimerRef = useRef<number | null>(null);

  // Oral summary state (usable without STT/API)
  const [summaryTargetSec, setSummaryTargetSec] = useState(45);
  const [summaryElapsed, setSummaryElapsed] = useState(0);
  const [summaryRunning, setSummaryRunning] = useState(false);
  const [summaryNotes, setSummaryNotes] = useState('');
  const [summarySelfRating, setSummarySelfRating] = useState<1 | 2 | 3 | 4 | null>(null);
  const [summaryLogged, setSummaryLogged] = useState(false);
  const summaryTimerRef = useRef<number | null>(null);

  const filtered = useMemo(() => {
    return activities.filter((a) => {
      if (cefrFilter !== 'ALL' && a.cefr !== cefrFilter) return false;
      if (formatFilter !== 'ALL' && a.format !== formatFilter) return false;
      return true;
    });
  }, [activities, cefrFilter, formatFilter]);

  const activeActivity = useMemo(
    () =>
      filtered.find((a) => a.id === selectedId) ??
      activities.find((a) => a.id === selectedId) ??
      filtered[0] ??
      activities[0],
    [activities, filtered, selectedId],
  );

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (shadowTimerRef.current) window.clearInterval(shadowTimerRef.current);
      if (summaryTimerRef.current) window.clearInterval(summaryTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!summaryRunning) return;
    summaryTimerRef.current = window.setInterval(() => {
      setSummaryElapsed((s) => s + 1);
    }, 1000);
    return () => {
      if (summaryTimerRef.current) window.clearInterval(summaryTimerRef.current);
    };
  }, [summaryRunning]);

  const resetActivityState = (nextId: string) => {
    stopSpeaking();
    setSelectedId(nextId);
    setIsSpeaking(false);
    setAudioPlayed(false);
    setShowTranscript(false);
    setShowTranslation(false);
    setCompAnswer(null);
    setCompSubmitted(false);
    setDictationPlayed(false);
    setDictationInput('');
    setDictationResult(null);
    setShadowIndex(0);
    setShadowCountdown(null);
    setShadowCompletedSegments({});
    setSummaryRunning(false);
    setSummaryElapsed(0);
    setSummaryNotes('');
    setSummarySelfRating(null);
    setSummaryLogged(false);
  };

  if (!activeActivity) {
    return (
      <div className="retoma-card p-6 text-center space-y-3">
        <p className="text-sm text-[var(--ink-muted)]">No listening activities loaded.</p>
        <button
          type="button"
          onClick={() => setPracticeSubmode('hub')}
          className="retoma-btn-secondary px-4 py-2 text-sm"
        >
          Back to Practice Hub
        </button>
      </div>
    );
  }

  const playScript = (text: string, onDone?: () => void) => {
    setIsSpeaking(true);
    speakSpanish(text, {
      dialect: activeActivity.dialect ?? profile?.dialect ?? 'es-419',
      rate,
      onEnd: () => {
        setIsSpeaking(false);
        onDone?.();
      },
      onError: () => {
        setIsSpeaking(false);
        onDone?.();
      },
    });
  };

  const handlePlayFullAudio = () => {
    setAudioPlayed(true);
    playScript(activeActivity.scriptEs);
  };

  const handleSubmitComprehension = async () => {
    if (!compAnswer || compSubmitted) return;
    setCompSubmitted(true);
    const isCorrect =
      normalizeSpanish(compAnswer) === normalizeSpanish(activeActivity.expectedAnswerEs);
    const usedTranscript = showTranscript || !audioPlayed;

    await recordLearningEvent({
      kind: 'listening_comp',
      skill: 'listening',
      receptiveOrProductive: 'receptive',
      evidenceType: usedTranscript ? 'limited_heuristic' : 'verified_response',
      completed: true,
      verifiedCorrect: usedTranscript ? null : isCorrect,
      itemId: `${activeActivity.id}:comp`,
      cefr: activeActivity.cefr,
      score: isCorrect ? 1 : 0,
      correct: isCorrect,
      metadata: {
        audioPlayed,
        transcriptRevealed: showTranscript,
        format: activeActivity.format,
      },
    });
  };

  const handleCheckDictation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dictationInput.trim()) return;
    const result = diffDictation(dictationInput, activeActivity.dictationTargetEs);
    setDictationResult(result);

    const passed = result.exactFull || result.accuracy >= 0.9;
    await recordLearningEvent({
      kind: 'listening_comp',
      skill: 'listening',
      receptiveOrProductive: 'receptive',
      evidenceType: dictationPlayed ? 'verified_response' : 'limited_heuristic',
      completed: true,
      verifiedCorrect: dictationPlayed ? passed : null,
      itemId: `${activeActivity.id}:dictation`,
      cefr: activeActivity.cefr,
      score: Number(result.accuracy.toFixed(2)),
      correct: passed,
      metadata: {
        mode: 'dictation',
        audioPlayed: dictationPlayed,
      },
    });
  };

  const handlePlayShadowSegment = (idx: number) => {
    const seg = activeActivity.shadowingSegmentsEs[idx];
    if (!seg) return;
    setShadowIndex(idx);
    if (shadowTimerRef.current) window.clearInterval(shadowTimerRef.current);
    setShadowCountdown(null);

    playScript(seg, () => {
      // Begin repeat-aloud pause window (works without microphone/STT!)
      setShadowCountdown(shadowPauseSec);
      let remaining = shadowPauseSec;
      shadowTimerRef.current = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          if (shadowTimerRef.current) window.clearInterval(shadowTimerRef.current);
          setShadowCountdown(0);
          setShadowCompletedSegments((prev) => ({ ...prev, [idx]: true }));
        } else {
          setShadowCountdown(remaining);
        }
      }, 1000);
    });
  };

  const handleFinishShadowing = async () => {
    await recordLearningEvent({
      kind: 'activity_completion',
      skill: 'speaking',
      receptiveOrProductive: 'productive',
      evidenceType: 'activity_completion',
      completed: true,
      verifiedCorrect: null,
      itemId: `${activeActivity.id}:shadowing`,
      cefr: activeActivity.cefr,
      score: 0,
      correct: false,
      metadata: {
        mode: 'shadowing',
        segmentsCompleted: Object.keys(shadowCompletedSegments).length,
      },
    });
  };

  const handleLogOralSummary = async () => {
    setSummaryRunning(false);
    const notesAnalysis = summaryNotes.trim()
      ? analyzeSpanishText(summaryNotes.trim(), {
          dialect: profile?.dialect ?? 'es-419',
          inputChannel: 'text',
        })
      : null;

    if (notesAnalysis) {
      for (const issue of notesAnalysis.issues.filter((i) => i.penalized)) {
        await recordError({
          category: issue.category,
          penalized: issue.penalized,
          conceptId: issue.conceptId,
          learnerText: summaryNotes.trim(),
          correctedText: issue.suggestion,
          explanationEn: issue.explanationEn,
          source: 'writing',
        });
      }
    }

    await recordLearningEvent({
      kind: 'speaking_summary',
      skill: 'speaking',
      receptiveOrProductive: 'productive',
      evidenceType: 'limited_heuristic',
      completed: true,
      verifiedCorrect: null,
      itemId: `${activeActivity.id}:oral-summary`,
      cefr: activeActivity.cefr,
      score: 0,
      correct: false,
      selfAssessment: summarySelfRating ?? undefined,
      metadata: {
        mode: 'oral_summary_no_stt',
        durationSec: summaryElapsed,
      },
    });
    setSummaryLogged(true);
  };

  const summaryNotesAnalysis = useMemo(() => {
    if (!summaryNotes.trim()) return null;
    return analyzeSpanishText(summaryNotes.trim(), {
      dialect: profile?.dialect ?? 'es-419',
      inputChannel: 'text',
    });
  }, [summaryNotes, profile?.dialect]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setPracticeSubmode('hub');
          }}
          className="text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Practice</span>
        </button>
        <div className="flex items-center gap-2 text-xs font-stat text-[var(--ink-muted)]">
          <Headphones className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>{activities.length} Audio-First Activities · Works Offline Without API</span>
        </div>
      </div>

      {/* Filters & Selector */}
      <section className="retoma-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter listening by CEFR"
            value={cefrFilter}
            onChange={(e) => setCefrFilter(e.target.value as 'ALL' | CefrLevel)}
            className="retoma-input text-xs py-1.5"
          >
            <option value="ALL">All CEFR ({activities.length})</option>
            <option value="A2">A2</option>
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
          </select>
          <select
            aria-label="Filter listening by format"
            value={formatFilter}
            onChange={(e) =>
              setFormatFilter(e.target.value as 'ALL' | ListeningActivity['format'])
            }
            className="retoma-input text-xs py-1.5"
          >
            <option value="ALL">All Formats</option>
            {Object.entries(FORMAT_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <select
            id="listening-activity-select"
            aria-label="Select listening activity"
            value={activeActivity.id}
            onChange={(e) => resetActivityState(e.target.value)}
            className="retoma-input text-xs py-1.5 flex-1 min-w-[200px]"
          >
            {filtered.map((a) => (
              <option key={a.id} value={a.id}>
                [{a.cefr} · {FORMAT_LABELS[a.format]}] {a.title}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Active Listening Card */}
      <article className="retoma-card p-5 sm:p-6 space-y-5">
        <header className="space-y-2 pb-3 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-stat text-xs px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
              {activeActivity.cefr}
            </span>
            <span className="font-stat text-xs px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
              {FORMAT_LABELS[activeActivity.format]}
            </span>
            <span className="font-stat text-xs px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
              {activeActivity.dialect}
            </span>
            <span className="text-[11px] text-[var(--ink-muted)]">
              {activeActivity.audioAsset
                ? `${activeActivity.audioAsset.sourceName} (${activeActivity.audioAsset.license})`
                : 'Offline Spanish Speech Synthesis · Open-audio hook ready'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold">{activeActivity.title}</h1>
          <p className="text-xs text-[var(--ink-muted)]">{activeActivity.provenanceNote}</p>
        </header>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)]">
          <div className="flex items-center gap-2">
            <button
              id="listening-play-btn"
              type="button"
              onClick={handlePlayFullAudio}
              className="retoma-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              <span>{isSpeaking ? 'Playing…' : audioPlayed ? 'Replay Audio' : 'Play Audio'}</span>
            </button>
            {isSpeaking && (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsSpeaking(false);
                }}
                className="retoma-btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setRate(s)}
                className={`px-2 py-1 rounded text-xs font-stat cursor-pointer ${
                  rate === s
                    ? 'bg-[var(--accent)] text-white dark:text-[#082026] font-semibold'
                    : 'bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--border)]'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="tablist">
          {(
            [
              ['comprehension', '1. Listen & Check'],
              ['dictation', '2. Dictation'],
              ['shadowing', '3. Shadowing'],
              ['oral_summary', '4. Oral Summary'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              id={`listening-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer border ${
                tab === id
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)] font-semibold'
                  : 'bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: AUDIO-FIRST COMPREHENSION */}
        {tab === 'comprehension' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showTranscript ? 'Hide Transcript' : 'Reveal Transcript'}</span>
              </button>
              {showTranscript && (
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className="text-xs text-[var(--accent)] hover:underline cursor-pointer"
                >
                  {showTranslation ? 'Hide English' : 'Show English translation'}
                </button>
              )}
              {!audioPlayed && !compSubmitted && (
                <span className="text-[var(--ink-muted)]">
                  Play the audio first for verified listening evidence.
                </span>
              )}
            </div>

            {showTranscript && (
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] space-y-2">
                <p className="font-editorial text-base leading-relaxed">{activeActivity.scriptEs}</p>
                {showTranslation && (
                  <p className="text-xs text-[var(--ink-muted)] border-t border-[var(--border)] pt-2">
                    {activeActivity.translationEn}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              <p className="font-medium text-sm">{activeActivity.comprehensionQuestionEs}</p>
              <div className="grid grid-cols-1 gap-2">
                {activeActivity.optionsEs.map((opt) => {
                  const selected = compAnswer === opt;
                  const isExpected =
                    normalizeSpanish(opt) === normalizeSpanish(activeActivity.expectedAnswerEs);
                  let cls =
                    'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)]';
                  if (compSubmitted && isExpected) {
                    cls = 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]';
                  } else if (compSubmitted && selected && !isExpected) {
                    cls = 'bg-[var(--danger)]/10 border-[var(--danger)] text-[var(--danger)]';
                  } else if (selected) {
                    cls = 'bg-[var(--accent-soft)] border-[var(--accent)]';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={compSubmitted}
                      onClick={() => setCompAnswer(opt)}
                      className={`p-3 rounded-xl border text-left text-sm cursor-pointer ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!compSubmitted ? (
                <button
                  type="button"
                  disabled={!compAnswer}
                  onClick={() => void handleSubmitComprehension()}
                  className="retoma-btn-primary px-5 py-2.5 text-sm disabled:opacity-50"
                >
                  Check Listening Answer
                </button>
              ) : (
                <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] text-xs space-y-1">
                  <p className="font-semibold text-[var(--ink)]">{activeActivity.explanationEn}</p>
                  <p className="text-[var(--ink-muted)]">
                    Evidence logged:{' '}
                    {showTranscript || !audioPlayed
                      ? 'limited_heuristic (transcript revealed or audio skipped — does not inflate verified listening θ).'
                      : 'verified_response (audio-only comprehension).'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DICTATION */}
        {tab === 'dictation' && (
          <form onSubmit={handleCheckDictation} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-[var(--ink-muted)]">
                Listen to the target sentence and transcribe it accurately in Spanish (preserves{' '}
                <code>ñ</code>).
              </p>
              <button
                id="dictation-play-btn"
                type="button"
                onClick={() => {
                  setDictationPlayed(true);
                  playScript(activeActivity.dictationTargetEs);
                }}
                className="retoma-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                <span>Play Dictation Sentence ({rate}×)</span>
              </button>
            </div>
            <textarea
              id="dictation-input"
              rows={3}
              value={dictationInput}
              onChange={(e) => setDictationInput(e.target.value)}
              placeholder="Escribe exactamente lo que escuchas..."
              className="retoma-input w-full text-base"
            />
            <SpanishAccentBar onInsert={(ch) => setDictationInput((prev) => prev + ch)} />
            <div className="flex items-center gap-2">
              <button
                id="dictation-submit-btn"
                type="submit"
                disabled={!dictationInput.trim()}
                className="retoma-btn-primary px-5 py-2 text-sm disabled:opacity-50"
              >
                Verify Transcription
              </button>
              {dictationResult && (
                <button
                  type="button"
                  onClick={() => {
                    setDictationInput('');
                    setDictationResult(null);
                  }}
                  className="retoma-btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Try again</span>
                </button>
              )}
            </div>

            {dictationResult && (
              <div id="dictation-feedback" className="p-4 rounded-xl bg-[var(--surface-subtle)] space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {dictationResult.exactFull || dictationResult.accuracy >= 0.9 ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[var(--danger)]" />
                  )}
                  <span>
                    Token accuracy: {dictationResult.hits}/{dictationResult.total} (
                    {Math.round(dictationResult.accuracy * 100)}%)
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)]">
                  Target: <strong className="text-[var(--ink)]">{activeActivity.dictationTargetEs}</strong>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {dictationResult.matched.map((m, idx) => (
                    <span
                      key={`${m.target}-${idx}`}
                      className={`px-2 py-0.5 rounded text-xs font-stat ${
                        m.exact
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'bg-[var(--danger)]/15 text-[var(--danger)]'
                      }`}
                    >
                      {m.target}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}

        {/* TAB 3: CADENCE SHADOWING (NO MICROPHONE / API REQUIRED) */}
        {tab === 'shadowing' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-[var(--ink-muted)]">
                Play each breath-group, then repeat aloud during the pause window to build prosody
                and articulatory speed—no microphone or API required.
              </p>
              <label className="text-xs font-stat flex items-center gap-2 text-[var(--ink-muted)]">
                <span>Repeat pause:</span>
                <select
                  value={shadowPauseSec}
                  onChange={(e) => setShadowPauseSec(Number(e.target.value))}
                  className="retoma-input text-xs py-1"
                >
                  <option value={3}>3s</option>
                  <option value={4}>4s</option>
                  <option value={6}>6s</option>
                  <option value={8}>8s</option>
                </select>
              </label>
            </div>

            <ol className="space-y-2.5">
              {activeActivity.shadowingSegmentsEs.map((seg, idx) => {
                const isCurrent = shadowIndex === idx;
                const done = Boolean(shadowCompletedSegments[idx]);
                return (
                  <li
                    key={idx}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isCurrent
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/40'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="font-stat text-[11px] text-[var(--ink-muted)]">
                        Segment {idx + 1} of {activeActivity.shadowingSegmentsEs.length}
                        {done ? ' · shadowed' : ''}
                      </span>
                      <p className="font-editorial text-base">{seg}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isCurrent && shadowCountdown !== null && shadowCountdown > 0 && (
                        <span className="font-stat text-xs px-2.5 py-1 rounded-full bg-[var(--accent)] text-white dark:text-[#082026]">
                          Speak aloud · {shadowCountdown}s
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePlayShadowSegment(idx)}
                        className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Shadow</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>

            <button
              type="button"
              onClick={() => void handleFinishShadowing()}
              className="retoma-btn-secondary px-4 py-2 text-xs"
            >
              Log Shadowing Practice (Activity Completion Only)
            </button>
          </div>
        )}

        {/* TAB 4: ORAL SUMMARY (NO MICROPHONE / API REQUIRED) */}
        {tab === 'oral_summary' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--surface-subtle)] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-stat uppercase text-[var(--accent)]">
                <Mic className="w-3.5 h-3.5" />
                <span>Spontaneous Oral Summary (No Speech Recognition Required)</span>
              </div>
              <p className="font-editorial text-lg font-medium">
                {activeActivity.oralSummaryPromptEs}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">{activeActivity.oralSummaryPromptEn}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-[var(--border)]">
              <div className="flex items-center gap-3">
                <Timer className="w-5 h-5 text-[var(--accent)]" />
                <div className="font-stat text-xl font-semibold">
                  {String(Math.floor(summaryElapsed / 60)).padStart(2, '0')}:
                  {String(summaryElapsed % 60).padStart(2, '0')}
                  <span className="text-xs font-normal text-[var(--ink-muted)] ml-1.5">
                    / {summaryTargetSec}s target
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Oral summary target duration"
                  value={summaryTargetSec}
                  onChange={(e) => setSummaryTargetSec(Number(e.target.value))}
                  className="retoma-input text-xs py-1.5"
                >
                  <option value={30}>30s</option>
                  <option value={45}>45s</option>
                  <option value={60}>60s</option>
                  <option value={90}>90s</option>
                </select>
                <button
                  type="button"
                  onClick={() => setSummaryRunning((r) => !r)}
                  className="retoma-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  {summaryRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{summaryRunning ? 'Pause Timer' : 'Start Speaking'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--ink-muted)]">
                Optional written summary / self-notes (checked locally for targeted grammar errors)
              </label>
              <textarea
                rows={3}
                value={summaryNotes}
                onChange={(e) => setSummaryNotes(e.target.value)}
                placeholder="Opcional: anota 2–3 frases que dijiste en voz alta para revisar gramática local..."
                className="retoma-input w-full text-sm"
              />
              {summaryNotesAnalysis && summaryNotesAnalysis.issues.length > 0 && (
                <ul className="text-xs space-y-1 text-[var(--ink-muted)]">
                  {summaryNotesAnalysis.issues.map((i, idx) => (
                    <li key={idx}>
                      • <strong>{i.span}</strong> → {i.suggestion}: {i.explanationEn}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                Self-assess your spoken fluency (recorded separately; never inflates verified θ):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    [1, '1 · Blocked'],
                    [2, '2 · Hesitant'],
                    [3, '3 · Clear'],
                    [4, '4 · Fluid'],
                  ] as const
                ).map(([rating, label]) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setSummarySelfRating(rating)}
                    className={`px-3 py-2 rounded-lg text-xs border cursor-pointer ${
                      summarySelfRating === rating
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                        : 'bg-[var(--surface)] border-[var(--border)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={summaryLogged}
              onClick={() => void handleLogOralSummary()}
              className="retoma-btn-primary px-5 py-2.5 text-sm disabled:opacity-50"
            >
              {summaryLogged ? 'Oral Summary Logged' : 'Save Oral Summary Practice'}
            </button>
          </div>
        )}
      </article>
    </div>
  );
};
