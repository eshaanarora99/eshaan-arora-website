import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageSquare,
  Pause,
  PenTool,
  Play,
  RefreshCw,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { CefrLevel, TopicDomain } from '../types/domain';
import { normalizeSpanish } from '../engine/spanishText';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import { speakSpanish } from '../speech/speechService';
import { SpanishAccentBar } from '../components/SpanishAccentBar';

type FluencyMode = 'monologue' | 'timed_recall' | 'sentence_production';

interface MonologuePrompt {
  id: string;
  cefr: CefrLevel;
  topic: TopicDomain;
  titleEs: string;
  promptEs: string;
  outlineCuesEs: string[];
  targetConnectors: string[];
}

const MONOLOGUE_PROMPTS: MonologuePrompt[] = [
  {
    id: 'mono-urban-1',
    cefr: 'B1',
    topic: 'urban_housing',
    titleEs: 'Densidad urbana y transporte en tu ciudad',
    promptEs:
      'Explica durante un minuto si tu ciudad debería construir más vivienda cerca del transporte público y qué obstáculos prácticos ves.',
    outlineCuesEs: [
      'Describe cómo se mueve la gente hoy en tu zona.',
      'Menciona una ventaja clara de construir cerca del metro o autobús.',
      'Señala un posible inconveniente o preocupación vecinal.',
    ],
    targetConnectors: ['sin embargo', 'por un lado', 'en consecuencia'],
  },
  {
    id: 'mono-econ-1',
    cefr: 'B2',
    topic: 'economics',
    titleEs: 'Tasas de interés y decisiones cotidianas',
    promptEs:
      'Explica cómo afectan las tasas de interés altas a las familias jóvenes que quieren alquilar, comprar vivienda o ahorrar.',
    outlineCuesEs: [
      'Plantea el contraste entre pedir crédito y ahorrar.',
      'Da un ejemplo concreto de una decisión pospuesta.',
      'Propón qué indicador mirarías antes de asumir una deuda.',
    ],
    targetConnectors: ['a pesar de que', 'no obstante', 'a largo plazo'],
  },
  {
    id: 'mono-ai-1',
    cefr: 'B2',
    topic: 'technology_ai',
    titleEs: 'Automatización y criterio humano en el trabajo',
    promptEs:
      'Describe una tarea de tu campo que delegarías a un modelo local de inteligencia artificial y otra que mantendrías bajo revisión humana.',
    outlineCuesEs: [
      'Explica qué hace repetitiva o verificable la primera tarea.',
      'Describe el riesgo de un error silencioso en la segunda.',
      'Concluye cómo medirías si la herramienta realmente ahorra tiempo.',
    ],
    targetConnectors: ['siempre y cuando', 'en cambio', 'cabe destacar que'],
  },
  {
    id: 'mono-astro-1',
    cefr: 'B2',
    topic: 'astronomy',
    titleEs: 'Por qué invertir en telescopios espaciales',
    promptEs:
      'Defiende o cuestiona la inversión pública en observatorios espaciales frente a necesidades más inmediatas en la Tierra.',
    outlineCuesEs: [
      'Reconoce el costo elevado y el argumento escéptico.',
      'Explica el valor científico o tecnológico derivado.',
      'Formula una postura matizada.',
    ],
    targetConnectors: ['si bien', 'a fin de cuentas', 'por consiguiente'],
  },
  {
    id: 'mono-travel-1',
    cefr: 'B1',
    topic: 'travel_daily',
    titleEs: 'Un imprevisto durante un viaje reciente',
    promptEs:
      'Cuenta una anécdota real o imaginada sobre un retraso, cambio de ruta o malentendido de viaje y cómo lo resolviste.',
    outlineCuesEs: [
      'Sitúa el contexto con imperfecto (dónde estabas, qué hacías).',
      'Narra el imprevisto con pretérito.',
      'Explica qué aprendiste para el siguiente viaje.',
    ],
    targetConnectors: ['de repente', 'al final', 'menos mal que'],
  },
  {
    id: 'mono-stats-1',
    cefr: 'C1',
    topic: 'math_statistics',
    titleEs: 'Promedios engañosos y decisiones con datos',
    promptEs:
      'Explica a alguien sin formación técnica por qué un promedio puede ocultar una distribución desigual o una paradoja estadística.',
    outlineCuesEs: [
      'Usa un ejemplo intuitivo (ingresos, tiempos de espera o tasas).',
      'Contrasta el promedio con la mediana o los subgrupos.',
      'Advierte qué pregunta debería hacerse antes de aceptar un gráfico.',
    ],
    targetConnectors: ['ahora bien', 'de ahí que', 'conviene matizar'],
  },
];

const SENTENCE_CONSTRAINTS = [
  'Include a contrast connector (sin embargo / aunque / no obstante).',
  'Use past-tense narration (preterite or imperfect).',
  'Express a recommendation or doubt using a subjunctive clause.',
  'Include a clear cause or purpose (por or para).',
];

export const FluencyStudioView: React.FC = () => {
  const {
    allLexemes,
    profile,
    setPracticeSubmode,
    recordLearningEvent,
    recordError,
  } = useRetoma();

  const [mode, setMode] = useState<FluencyMode>('monologue');

  // Guided Monologue state (100% usable without STT/API)
  const [monoIdx, setMonoIdx] = useState(0);
  const [targetSec, setTargetSec] = useState(60);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [selfRating, setSelfRating] = useState<1 | 2 | 3 | 4 | null>(null);
  const [monoReflection, setMonoReflection] = useState('');
  const [monoSaved, setMonoSaved] = useState(false);
  const monoTimerRef = useRef<number | null>(null);

  // Timed Lexical Recall Sprint state
  const [sprintSecLimit, setSprintSecLimit] = useState(8);
  const [sprintPoolIndex, setSprintPoolIndex] = useState(0);
  const [sprintRemaining, setSprintRemaining] = useState<number | null>(null);
  const [sprintAnswer, setSprintAnswer] = useState('');
  const [sprintStatus, setSprintStatus] = useState<'idle' | 'active' | 'checked' | 'timeout'>('idle');
  const [sprintCorrect, setSprintCorrect] = useState<boolean | null>(null);
  const sprintTimerRef = useRef<number | null>(null);

  // Contextual Sentence Production state
  const [prodIndex, setProdIndex] = useState(0);
  const [prodSentence, setProdSentence] = useState('');
  const [prodFeedback, setProdFeedback] = useState<{
    usedTarget: boolean;
    analysis: ReturnType<typeof analyzeSpanishText>;
  } | null>(null);

  const interestLexemes = useMemo(() => {
    const interests = new Set(profile?.interests ?? []);
    const matched = allLexemes.filter((l) => l.topics.some((t) => interests.has(t)));
    return matched.length >= 10 ? matched : allLexemes;
  }, [allLexemes, profile?.interests]);

  const currentMono = MONOLOGUE_PROMPTS[monoIdx % MONOLOGUE_PROMPTS.length];
  const currentSprintLexeme = interestLexemes[sprintPoolIndex % Math.max(1, interestLexemes.length)];
  const currentProdLexeme = interestLexemes[(prodIndex * 7 + 3) % Math.max(1, interestLexemes.length)];
  const currentConstraint = SENTENCE_CONSTRAINTS[prodIndex % SENTENCE_CONSTRAINTS.length];

  useEffect(() => {
    if (!running) return;
    monoTimerRef.current = window.setInterval(() => {
      setElapsed((s) => s + 1);
    }, 1000);
    return () => {
      if (monoTimerRef.current) window.clearInterval(monoTimerRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (sprintStatus !== 'active') return;
    sprintTimerRef.current = window.setInterval(() => {
      setSprintRemaining((r) => {
        if (r === null) return null;
        if (r <= 1) {
          if (sprintTimerRef.current) window.clearInterval(sprintTimerRef.current);
          setSprintStatus('timeout');
          setSprintCorrect(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (sprintTimerRef.current) window.clearInterval(sprintTimerRef.current);
    };
  }, [sprintStatus]);

  const handleSaveMonologue = async () => {
    setRunning(false);
    await recordLearningEvent({
      kind: 'speaking_summary',
      skill: 'speaking',
      receptiveOrProductive: 'productive',
      evidenceType: 'limited_heuristic',
      completed: true,
      verifiedCorrect: null,
      itemId: `${currentMono.id}:${Date.now()}`,
      cefr: currentMono.cefr,
      score: 0,
      correct: false,
      selfAssessment: selfRating ?? undefined,
      metadata: {
        mode: 'guided_monologue_no_stt',
        durationSec: elapsed,
      },
    });
    setMonoSaved(true);
  };

  const startRecallSprintItem = (nextIdx = sprintPoolIndex) => {
    setSprintPoolIndex(nextIdx);
    setSprintAnswer('');
    setSprintCorrect(null);
    setSprintRemaining(sprintSecLimit);
    setSprintStatus('active');
  };

  const submitRecallSprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSprintLexeme || sprintStatus !== 'active') return;
    if (sprintTimerRef.current) window.clearInterval(sprintTimerRef.current);

    const norm = normalizeSpanish(sprintAnswer);
    const validSet = new Set([
      normalizeSpanish(currentSprintLexeme.lemma),
      normalizeSpanish(currentSprintLexeme.clozeAnswer),
      ...currentSprintLexeme.acceptedAnswers.map(normalizeSpanish),
    ]);
    const ok = validSet.has(norm);
    setSprintCorrect(ok);
    setSprintStatus('checked');

    await recordLearningEvent({
      kind: 'vocab_review',
      skill: 'vocab_production',
      receptiveOrProductive: 'productive',
      evidenceType: 'verified_response',
      completed: true,
      verifiedCorrect: ok,
      itemId: `sprint:${currentSprintLexeme.id}`,
      lexemeId: currentSprintLexeme.id,
      cefr: currentSprintLexeme.cefr,
      score: ok ? 1 : 0,
      correct: ok,
      latencyMs: (sprintSecLimit - (sprintRemaining ?? 0)) * 1000,
      metadata: { mode: 'timed_recall_sprint' },
    });
  };

  const submitSentenceProduction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProdLexeme || !prodSentence.trim()) return;
    const normInput = normalizeSpanish(prodSentence);
    const targetForms = [
      currentProdLexeme.lemma,
      currentProdLexeme.clozeAnswer,
      ...currentProdLexeme.inflectedForms,
    ]
      .map(normalizeSpanish)
      .filter(Boolean);

    const usedTarget = targetForms.some(
      (f) => normInput.includes(f) || normInput.split(' ').some((tok) => tok === f),
    );
    const analysis = analyzeSpanishText(prodSentence.trim(), {
      dialect: profile?.dialect ?? 'es-419',
      inputChannel: 'text',
    });

    setProdFeedback({ usedTarget, analysis });

    for (const issue of analysis.issues.filter((i) => i.penalized)) {
      await recordError({
        category: issue.category,
        penalized: issue.penalized,
        conceptId: issue.conceptId,
        learnerText: prodSentence.trim(),
        correctedText: issue.suggestion,
        explanationEn: issue.explanationEn,
        source: 'writing',
      });
    }

    await recordLearningEvent({
      kind: 'writing_summary',
      skill: 'writing',
      receptiveOrProductive: 'productive',
      evidenceType: 'limited_heuristic',
      completed: usedTarget && prodSentence.trim().split(/\s+/).length >= 6,
      verifiedCorrect: null,
      itemId: `prod:${currentProdLexeme.id}:${prodIndex}`,
      lexemeId: currentProdLexeme.id,
      cefr: currentProdLexeme.cefr,
      score: 0,
      correct: false,
      metadata: {
        mode: 'contextual_sentence_production',
        usedTarget,
        objectiveErrors: analysis.objectiveErrorCount,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPracticeSubmode('hub')}
          className="text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Practice</span>
        </button>
        <span className="text-xs font-stat text-[var(--ink-muted)]">
          Productive Fluency · Zero API or Microphone Required
        </span>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="tablist">
        {(
          [
            ['monologue', 'Guided Monologues', MessageSquare],
            ['timed_recall', 'Timed Lexical Recall', Zap],
            ['sentence_production', 'Contextual Production', PenTool],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            id={`fluency-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`p-3.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer ${
              mode === id
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="text-sm">{label}</span>
          </button>
        ))}
      </div>

      {/* MODE 1: GUIDED MONOLOGUES */}
      {mode === 'monologue' && (
        <section className="retoma-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-stat text-xs px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                {currentMono.cefr}
              </span>
              <span className="text-xs text-[var(--ink-muted)] capitalize">
                {currentMono.topic.replace('_', ' ')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMonoIdx((i) => i + 1);
                setRunning(false);
                setElapsed(0);
                setSelfRating(null);
                setMonoReflection('');
                setMonoSaved(false);
              }}
              className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Next Prompt</span>
            </button>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold">{currentMono.titleEs}</h1>
            <p className="font-editorial text-base leading-relaxed">{currentMono.promptEs}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[var(--surface-subtle)] space-y-2">
              <h2 className="text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)]">
                Progressive Structure Cues
              </h2>
              <ol className="list-decimal list-inside text-sm space-y-1.5">
                {currentMono.outlineCuesEs.map((cue, idx) => (
                  <li key={idx}>{cue}</li>
                ))}
              </ol>
            </div>
            <div className="p-4 rounded-xl bg-[var(--surface-subtle)] space-y-2">
              <h2 className="text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)]">
                Target Discourse Connectors
              </h2>
              <div className="flex flex-wrap gap-2">
                {currentMono.targetConnectors.map((c) => (
                  <span
                    key={c}
                    className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-medium"
                  >
                    {c}
                  </span>
                ))}
              </div>
              <p className="text-xs text-[var(--ink-muted)] pt-1">
                Speak aloud in Spanish—no microphone, speech recognition, or external AI required.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-[var(--border)]">
            <div className="flex items-center gap-3">
              <Timer className="w-5 h-5 text-[var(--accent)]" />
              <span className="font-stat text-2xl font-semibold">
                {String(Math.floor(elapsed / 60)).padStart(2, '0')}:
                {String(elapsed % 60).padStart(2, '0')}
              </span>
              <span className="text-xs text-[var(--ink-muted)]">/ {targetSec}s</span>
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Monologue target duration"
                value={targetSec}
                onChange={(e) => setTargetSec(Number(e.target.value))}
                className="retoma-input text-xs py-1.5"
              >
                <option value={60}>60s</option>
                <option value={90}>90s</option>
                <option value={120}>120s</option>
              </select>
              <button
                id="monologue-timer-btn"
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="retoma-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{running ? 'Pause' : 'Start Monologue'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-[var(--ink-muted)]">
              Self-check after speaking (which word or structure stalled your retrieval?):
            </label>
            <input
              type="text"
              value={monoReflection}
              onChange={(e) => setMonoReflection(e.target.value)}
              placeholder="e.g. hésité con el subjuntivo después de 'a pesar de que'..."
              className="retoma-input w-full text-sm"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {([1, 2, 3, 4] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelfRating(r)}
                  className={`px-3 py-2 rounded-lg text-xs border cursor-pointer ${
                    selfRating === r
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-semibold'
                      : 'bg-[var(--surface)] border-[var(--border)]'
                  }`}
                >
                  {r === 1 && '1 · Frequent stalls'}
                  {r === 2 && '2 · Slow retrieval'}
                  {r === 3 && '3 · Steady flow'}
                  {r === 4 && '4 · Spontaneous'}
                </button>
              ))}
            </div>
          </div>

          <button
            id="monologue-save-btn"
            type="button"
            disabled={monoSaved}
            onClick={() => void handleSaveMonologue()}
            className="retoma-btn-primary px-5 py-2.5 text-sm disabled:opacity-50"
          >
            {monoSaved ? 'Monologue Session Logged' : 'Log Monologue Practice'}
          </button>
        </section>
      )}

      {/* MODE 2: TIMED LEXICAL RECALL SPRINT */}
      {mode === 'timed_recall' && currentSprintLexeme && (
        <section className="retoma-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-semibold">Timed Lexical Recall Sprint</h1>
              <p className="text-xs text-[var(--ink-muted)]">
                Retrieve active Spanish vocabulary under gentle time pressure to overcome tip-of-the-tongue latency.
              </p>
            </div>
            <label className="text-xs font-stat flex items-center gap-1.5 text-[var(--ink-muted)]">
              <Clock className="w-3.5 h-3.5" />
              <select
                aria-label="Recall timer seconds"
                value={sprintSecLimit}
                onChange={(e) => setSprintSecLimit(Number(e.target.value))}
                className="retoma-input text-xs py-1"
              >
                <option value={5}>5s / item</option>
                <option value={8}>8s / item</option>
                <option value={12}>12s / item</option>
              </select>
            </label>
          </div>

          {sprintStatus === 'idle' ? (
            <button
              id="sprint-start-btn"
              type="button"
              onClick={() => startRecallSprintItem(sprintPoolIndex)}
              className="retoma-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              <span>Start Timed Recall Item</span>
            </button>
          ) : (
            <form onSubmit={submitRecallSprint} className="space-y-4">
              <div className="p-4 rounded-xl bg-[var(--surface-subtle)] space-y-2">
                <div className="flex items-center justify-between text-xs font-stat">
                  <span className="text-[var(--accent)]">
                    {currentSprintLexeme.cefr} · {currentSprintLexeme.partOfSpeech}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      (sprintRemaining ?? 0) <= 2
                        ? 'bg-[var(--danger)]/15 text-[var(--danger)]'
                        : 'bg-[var(--surface)] text-[var(--ink)]'
                    }`}
                  >
                    {sprintRemaining ?? 0}s left
                  </span>
                </div>
                <p className="text-sm font-semibold">{currentSprintLexeme.english}</p>
                <p className="font-editorial text-lg">{currentSprintLexeme.clozePromptEs}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="sprint-answer-input"
                  type="text"
                  disabled={sprintStatus !== 'active'}
                  value={sprintAnswer}
                  onChange={(e) => setSprintAnswer(e.target.value)}
                  placeholder="Type the Spanish word quickly..."
                  className="retoma-input flex-1 text-base"
                  autoFocus
                />
                {sprintStatus === 'active' ? (
                  <button type="submit" className="retoma-btn-primary px-5 py-2.5 text-sm">
                    Submit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startRecallSprintItem(sprintPoolIndex + 1)}
                    className="retoma-btn-primary px-5 py-2.5 text-sm"
                  >
                    Next Word →
                  </button>
                )}
              </div>
              {sprintStatus === 'active' && (
                <SpanishAccentBar onInsert={(ch) => setSprintAnswer((prev) => prev + ch)} />
              )}

              {(sprintStatus === 'checked' || sprintStatus === 'timeout') && (
                <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">
                      {sprintStatus === 'timeout'
                        ? 'Time up — retrieve and say it aloud:'
                        : sprintCorrect
                          ? 'Verified fast retrieval!'
                          : 'Target form:'}{' '}
                      <strong className="text-[var(--accent)]">{currentSprintLexeme.clozeAnswer}</strong>{' '}
                      (lemma: {currentSprintLexeme.lemma})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakSpanish(currentSprintLexeme.exampleEs, {
                          dialect: profile?.dialect ?? 'es-419',
                        })
                      }
                      className="text-[var(--accent)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  </div>
                  <p className="text-[var(--ink-muted)]">{currentSprintLexeme.exampleEs}</p>
                </div>
              )}
            </form>
          )}
        </section>
      )}

      {/* MODE 3: CONTEXTUAL SENTENCE PRODUCTION */}
      {mode === 'sentence_production' && currentProdLexeme && (
        <section className="retoma-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-semibold">Contextual Sentence Production</h1>
              <p className="text-xs text-[var(--ink-muted)]">
                Produce an original adult Spanish sentence using the target word under a structural
                constraint. Checked locally with deterministic Spanish analysis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setProdIndex((i) => i + 1);
                setProdSentence('');
                setProdFeedback(null);
              }}
              className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New Target</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[var(--surface-subtle)] space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-editorial text-xl font-semibold">{currentProdLexeme.lemma}</span>
              <span className="font-stat text-xs px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                {currentProdLexeme.cefr}
              </span>
              <span className="text-sm text-[var(--ink-muted)]">— {currentProdLexeme.english}</span>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              Constraint: <strong className="text-[var(--ink)]">{currentConstraint}</strong>
            </p>
            {currentProdLexeme.collocations.length > 0 && (
              <p className="text-xs text-[var(--ink-muted)]">
                Useful collocations: {currentProdLexeme.collocations.join(' · ')}
              </p>
            )}
          </div>

          <form onSubmit={submitSentenceProduction} className="space-y-3">
            <textarea
              id="production-sentence-input"
              rows={3}
              value={prodSentence}
              onChange={(e) => setProdSentence(e.target.value)}
              placeholder={`Escribe una oración original con "${currentProdLexeme.lemma}"...`}
              className="retoma-input w-full text-base"
            />
            <SpanishAccentBar onInsert={(ch) => setProdSentence((prev) => prev + ch)} />
            <button
              id="production-submit-btn"
              type="submit"
              disabled={!prodSentence.trim()}
              className="retoma-btn-primary px-5 py-2.5 text-sm disabled:opacity-50"
            >
              Analyze Original Sentence
            </button>
          </form>

          {prodFeedback && (
            <div className="p-4 rounded-xl bg-[var(--surface-subtle)] space-y-2 text-xs">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2
                  className={`w-4 h-4 ${
                    prodFeedback.usedTarget ? 'text-[var(--accent)]' : 'text-[var(--warn)]'
                  }`}
                />
                <span>
                  {prodFeedback.usedTarget
                    ? `Target lexeme "${currentProdLexeme.lemma}" used in context.`
                    : `Target lexeme "${currentProdLexeme.lemma}" (or an inflected form) was not detected.`}
                </span>
              </div>
              {prodFeedback.analysis.objectiveErrorCount === 0 ? (
                <p className="text-[var(--ink-muted)]">
                  0 targeted local grammar errors detected. (Offline semantic/stylistic nuance is
                  not auto-verified; compare with the reference examples below.)
                </p>
              ) : (
                <ul className="space-y-1">
                  {prodFeedback.analysis.issues.map((i, idx) => (
                    <li key={idx}>
                      • <strong>{i.span}</strong> → {i.suggestion} ({i.explanationEn})
                    </li>
                  ))}
                </ul>
              )}
              <div className="pt-2 border-t border-[var(--border)] space-y-1">
                <span className="font-stat uppercase text-[10px] text-[var(--ink-muted)]">
                  Reference contextual model:
                </span>
                <p className="font-editorial text-sm">{currentProdLexeme.exampleEs}</p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
