import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, Headphones, PenTool, Sparkles, Volume2 } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { Lexeme } from '../types/domain';
import {
  estimateRetrievability,
  previewIntervals,
  selectTriagedDueCards,
  type FsrsRatingValue,
} from '../engine/fsrs';
import {
  gradeExerciseAnswer,
  normalizeSpanish,
  tokenizeSpanish,
} from '../engine/spanishText';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import { speakSpanish } from '../speech/speechService';
import { SpanishAccentBar } from '../components/SpanishAccentBar';

const RATING_LABELS: Array<{ value: FsrsRatingValue; label: string; hint: string }> = [
  { value: 1, label: 'Again', hint: 'Missed / lapsed' },
  { value: 2, label: 'Hard', hint: 'Recalled with effort' },
  { value: 3, label: 'Good', hint: 'Clean retrieval' },
  { value: 4, label: 'Easy', hint: 'Instant & effortless' },
];

function buildDeterministicDistractors(target: Lexeme, pool: Lexeme[]): string[] {
  const others = pool
    .filter((l) => l.id !== target.id && l.english !== target.english)
    .sort((a, b) => {
      const samePosA = a.partOfSpeech === target.partOfSpeech ? 1 : 0;
      const samePosB = b.partOfSpeech === target.partOfSpeech ? 1 : 0;
      if (samePosA !== samePosB) return samePosB - samePosA;
      return a.id.localeCompare(b.id);
    });

  // Deterministic spread using target ID hash
  const seed = target.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const picked: string[] = [];
  for (let i = 0; i < others.length && picked.length < 3; i += 1) {
    const cand = others[(seed + i * 7) % others.length];
    if (!picked.includes(cand.english)) {
      picked.push(cand.english);
    }
  }

  const options = [target.english, ...picked];
  // Deterministic shuffle
  return options.sort((a, b) => {
    const ha = (a.length * 31 + seed) % 97;
    const hb = (b.length * 31 + seed) % 97;
    return ha - hb || a.localeCompare(b);
  });
}

export const VocabReviewView: React.FC = () => {
  const { allLexemes, vocabCards, profile, reviewVocabCard, recordError, setPracticeSubmode } =
    useRetoma();

  const [typedAnswer, setTypedAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [audioPlayedCount, setAudioPlayedCount] = useState(0);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [skippedCardIds, setSkippedCardIds] = useState<string[]>([]);
  const [checkResult, setCheckResult] = useState<{
    verifiedCorrect: boolean | null;
    verifiedScore?: number;
    message: string;
  } | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);
  const cardShownAtRef = useRef<number>(Date.now());

  const lexemeMap = useMemo(() => new Map(allLexemes.map((l) => [l.id, l])), [allLexemes]);

  const triage = useMemo(() => selectTriagedDueCards(vocabCards, 20), [vocabCards]);
  const activeCard =
    triage.selected.find((c) => !skippedCardIds.includes(c.id)) ?? null;
  const activeLexeme = activeCard ? lexemeMap.get(activeCard.lexemeId) ?? null : null;

  const intervals = useMemo(
    () => (activeCard ? previewIntervals(activeCard) : null),
    [activeCard],
  );
  const recognitionOptions = useMemo(
    () => (activeLexeme ? buildDeterministicDistractors(activeLexeme, allLexemes) : []),
    [activeLexeme, allLexemes],
  );
  const retrievability = activeCard ? estimateRetrievability(activeCard) : 0;

  const resetCardUi = () => {
    setTypedAnswer('');
    setRevealed(false);
    setCheckResult(null);
    setAudioPlayedCount(0);
    setAudioUnavailable(false);
    cardShownAtRef.current = Date.now();
  };

  const handlePlayListeningAudio = (rate: number) => {
    if (!activeLexeme) return;
    const started = speakSpanish(activeLexeme.exampleEs, {
      dialect: profile?.dialect ?? 'es-419',
      rate,
      onError: () => setAudioUnavailable(true),
    });
    if (started) {
      setAudioPlayedCount((c) => c + 1);
    } else {
      setAudioUnavailable(true);
    }
  };

  // Facet 1: Recognition (verified meaning identification in context)
  const handleRecognitionChoice = (option: string) => {
    if (!activeLexeme) return;
    const ok = option === activeLexeme.english;
    setCheckResult({
      verifiedCorrect: ok,
      verifiedScore: ok ? 1 : 0,
      message: ok
        ? `Verified recognition: "${activeLexeme.lemma}" = ${activeLexeme.english}.`
        : `Incorrect selection ("${option}"). "${activeLexeme.lemma}" means "${activeLexeme.english}".`,
    });
    setRevealed(true);
  };

  // Facet 2: Unaided Recall (strict exact_lexical cloze verification preserving ñ)
  const handleRecallCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLexeme) return;
    const evalRes = gradeExerciseAnswer(typedAnswer, {
      strategy: 'exact_lexical',
      expectedAnswer: activeLexeme.clozeAnswer,
      acceptedAnswers: [activeLexeme.lemma, ...activeLexeme.acceptedAnswers],
    });
    setCheckResult({
      verifiedCorrect: evalRes.correct,
      verifiedScore: evalRes.score,
      message: evalRes.correct
        ? evalRes.accentWarning
          ? `Verified recall (watch written accent: "${activeLexeme.clozeAnswer}").`
          : `Verified unaided recall: "${activeLexeme.clozeAnswer}".`
        : `${evalRes.diagnosticNote ?? ''} Target form: "${activeLexeme.clozeAnswer}" (lemma: ${activeLexeme.lemma}).`,
    });
    setRevealed(true);
  };

  // Facet 3: Contextual Original Sentence Production (distinct from cloze!)
  const handleProductionCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLexeme || !typedAnswer.trim()) return;
    const sentence = typedAnswer.trim();
    const tokens = tokenizeSpanish(sentence, false);
    const validTargets = [
      activeLexeme.lemma,
      activeLexeme.clozeAnswer,
      ...activeLexeme.inflectedForms,
    ]
      .map((t) => normalizeSpanish(t))
      .filter(Boolean);

    const usedTarget = validTargets.some((t) => {
      const targetToks = t.split(' ');
      if (targetToks.length === 1) return tokens.includes(targetToks[0]);
      return normalizeSpanish(sentence).includes(t);
    });
    const enoughContext = tokens.length >= 6;
    const analysis = analyzeSpanishText(sentence, { dialect: profile?.dialect ?? 'es-419' });

    for (const issue of analysis.issues) {
      if (issue.penalized) {
        await recordError({
          category: issue.category,
          penalized: true,
          conceptId: issue.conceptId,
          learnerText: sentence,
          correctedText: issue.suggestion,
          explanationEn: issue.explanationEn,
          source: 'vocab',
        });
      }
    }

    const score = !usedTarget
      ? 0
      : !enoughContext
        ? 0.4
        : Math.max(0.25, Number((1 - analysis.objectiveErrorCount * 0.25).toFixed(2)));

    const notes: string[] = [];
    if (!usedTarget) {
      notes.push(`Your sentence did not include "${activeLexeme.lemma}" (or an inflected form).`);
    } else if (!enoughContext) {
      notes.push(`Target "${activeLexeme.lemma}" used, but write at least 6 words for genuine sentence context.`);
    } else if (analysis.objectiveErrorCount > 0) {
      notes.push(
        `Target used, but ${analysis.objectiveErrorCount} objective grammar slip(s) flagged: ${analysis.issues
          .filter((i) => i.penalized)
          .map((i) => i.explanationEn)
          .join(' ')}`,
      );
    } else {
      notes.push(
        `Structural check passed: used "${activeLexeme.lemma}" (${tokens.length} words, 0 targeted local grammar errors). Semantic adequacy is self-rated below (not auto-verified offline).`,
      );
    }

    setCheckResult({
      verifiedCorrect: null,
      verifiedScore: score,
      message: notes.join(' '),
    });
    setRevealed(true);
  };

  // Facet 4: Listening Comprehension (audio-required before answer check!)
  const handleListeningCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLexeme || audioPlayedCount < 1) return;
    const evalRes = gradeExerciseAnswer(typedAnswer, {
      strategy: 'exact_lexical',
      expectedAnswer: activeLexeme.lemma,
      acceptedAnswers: [activeLexeme.clozeAnswer, ...activeLexeme.inflectedForms, ...activeLexeme.acceptedAnswers],
    });
    setCheckResult({
      verifiedCorrect: evalRes.correct,
      verifiedScore: evalRes.score,
      message: evalRes.correct
        ? `Verified audio comprehension: "${activeLexeme.lemma}".`
        : `Expected the heard focus word "${activeLexeme.lemma}" (${activeLexeme.english}).`,
    });
    setRevealed(true);
  };

  const handleRate = async (rating: FsrsRatingValue) => {
    if (!activeCard) return;
    const latency = Math.max(300, Date.now() - cardShownAtRef.current);
    await reviewVocabCard(activeCard.lexemeId, activeCard.facet, rating, latency, {
      verifiedCorrect: checkResult ? checkResult.verifiedCorrect : null,
      verifiedScore: checkResult?.verifiedScore,
      audioPlayed: audioPlayedCount > 0,
    });
    setReviewedCount((c) => c + 1);
    resetCardUi();
  };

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
        <div className="font-stat text-xs text-[var(--ink-muted)]">
          Session reviewed: {reviewedCount} · Due now: {triage.totalDue}
          {triage.deferredCount > 0 ? ` (${triage.deferredCount} deferred)` : ''}
        </div>
      </div>

      {!activeCard || !activeLexeme ? (
        <section className="retoma-card p-8 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-[var(--accent)] mx-auto" />
          <h1 className="text-2xl font-semibold">All scheduled FSRS cards reviewed</h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
            Nothing is due right now. Add new words from Reading passages or Library, or explore
            Grammar Lab and Conversation.
          </p>
        </section>
      ) : (
        <section className="retoma-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-stat text-[var(--ink-muted)]">
            <span className="px-2.5 py-1 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold uppercase">
              Facet: {activeCard.facet}
            </span>
            <span>
              {activeLexeme.cefr} · {activeLexeme.partOfSpeech}
              {activeLexeme.gender !== 'n/a' ? ` (${activeLexeme.gender}.)` : ''} · R=
              {activeCard.reps > 0 ? `${Math.round(retrievability * 100)}%` : 'New'} · S=
              {activeCard.stability.toFixed(1)}d
            </span>
          </div>

          {/* ==============================================================
              FACET 1: RECOGNITION (Spanish sentence -> Identify meaning)
             ============================================================== */}
          {activeCard.facet === 'recognition' && (
            <div className="space-y-4">
              <p className="text-xs uppercase font-stat tracking-wider text-[var(--ink-muted)]">
                Receptive Recognition — Identify the accurate meaning in context
              </p>
              <p className="font-editorial text-2xl leading-relaxed">{activeLexeme.exampleEs}</p>
              <p className="text-sm text-[var(--ink-muted)]">
                Target word: <strong className="text-[var(--ink)]">{activeLexeme.lemma}</strong>
              </p>

              {!revealed && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {recognitionOptions.map((opt, idx) => (
                      <button
                        key={opt}
                        id={`vocab-recog-opt-${idx}`}
                        type="button"
                        onClick={() => handleRecognitionChoice(opt)}
                        className="text-left p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50 text-sm cursor-pointer min-h-[48px]"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <button
                    id="vocab-reveal-btn"
                    type="button"
                    onClick={() => {
                      setCheckResult(null); // Self-rated only (verifiedCorrect = null)
                      setRevealed(true);
                    }}
                    className="retoma-btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Reveal without quiz (logs as self-rated FSRS only)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ==============================================================
              FACET 2: UNAIDED RECALL (Masked cloze + English cue -> Type word)
             ============================================================== */}
          {activeCard.facet === 'recall' && (
            <div className="space-y-4">
              <p className="text-xs uppercase font-stat tracking-wider text-[var(--ink-muted)]">
                Unaided Recall — Type the missing Spanish form from memory
              </p>
              <p className="font-editorial text-2xl leading-relaxed">
                {activeLexeme.clozePromptEs}
              </p>
              <p className="text-sm text-[var(--ink-muted)]">
                Meaning cue: <strong className="text-[var(--ink)]">{activeLexeme.english}</strong>
              </p>

              {!revealed && (
                <form onSubmit={handleRecallCheck} className="space-y-3">
                  <input
                    id="vocab-recall-input"
                    type="text"
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    placeholder="Type the exact Spanish word (ñ is distinct from n)..."
                    className="retoma-input w-full text-base"
                    autoComplete="off"
                  />
                  <SpanishAccentBar onInsert={(ch) => setTypedAnswer((prev) => prev + ch)} />
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      id="vocab-check-btn"
                      type="submit"
                      disabled={!typedAnswer.trim()}
                      className="retoma-btn-primary px-5 py-2.5 text-sm"
                    >
                      Verify Recall
                    </button>
                    <button
                      id="vocab-reveal-btn"
                      type="button"
                      onClick={() => {
                        setCheckResult(null);
                        setRevealed(true);
                      }}
                      className="retoma-btn-secondary px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Reveal (Self-Rate Only)</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ==============================================================
              FACET 3: CONTEXTUAL PRODUCTION (Compose original sentence!)
             ============================================================== */}
          {activeCard.facet === 'production' && (
            <div className="space-y-4">
              <p className="text-xs uppercase font-stat tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5" />
                <span>Contextual Production — Compose an original Spanish sentence</span>
              </p>
              <div className="retoma-subtle p-4 space-y-1.5">
                <p className="font-editorial text-xl font-semibold">
                  {activeLexeme.lemma}{' '}
                  <span className="font-sans text-sm font-normal text-[var(--ink-muted)]">
                    — {activeLexeme.english} ({activeLexeme.register} register)
                  </span>
                </p>
                {activeLexeme.collocations.length > 0 && (
                  <p className="text-xs text-[var(--ink-muted)]">
                    Suggested collocations: {activeLexeme.collocations.join(' · ')}
                  </p>
                )}
              </div>

              {!revealed && (
                <form onSubmit={handleProductionCheck} className="space-y-3">
                  <textarea
                    id="vocab-production-input"
                    rows={3}
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    placeholder={`Write an original Spanish sentence (≥ 6 words) using "${activeLexeme.lemma}"...`}
                    className="retoma-input w-full text-base"
                  />
                  <SpanishAccentBar onInsert={(ch) => setTypedAnswer((prev) => prev + ch)} />
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      id="vocab-check-btn"
                      type="submit"
                      disabled={!typedAnswer.trim()}
                      className="retoma-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Check Sentence & Grammar</span>
                    </button>
                    <button
                      id="vocab-reveal-btn"
                      type="button"
                      onClick={() => {
                        setCheckResult(null);
                        setRevealed(true);
                      }}
                      className="retoma-btn-secondary px-4 py-2.5 text-sm"
                    >
                      Show Model Sentence (Self-Rate)
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ==============================================================
              FACET 4: LISTENING RECOGNITION (Requires audio playback first!)
             ============================================================== */}
          {activeCard.facet === 'listening' && (
            <div className="space-y-4">
              <p className="text-xs uppercase font-stat tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5" />
                <span>Audio-Only Listening — Play audio before answering</span>
              </p>

              <div className="retoma-subtle p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    id="vocab-listening-play-btn"
                    type="button"
                    onClick={() => handlePlayListeningAudio(0.95)}
                    className="retoma-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>
                      {audioPlayedCount > 0
                        ? `Replay Sentence (${audioPlayedCount}×)`
                        : 'Play Sentence Audio (Required)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlayListeningAudio(0.78)}
                    className="retoma-btn-secondary px-3.5 py-2 text-sm"
                  >
                    Play Slower (0.78×)
                  </button>
                </div>
                {audioPlayedCount === 0 && (
                  <p className="text-xs text-[var(--ink-muted)]">
                    Spanish text stays hidden until you listen and submit your comprehension check.
                  </p>
                )}
                {audioUnavailable && (
                  <div className="text-xs text-[var(--warn)] space-y-2">
                    <p>
                      Browser speech synthesis is unavailable on this device. To preserve listening
                      measurement integrity, you can skip this audio card without recording false
                      listening credit.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSkippedCardIds((prev) => [...prev, activeCard.id]);
                        resetCardUi();
                      }}
                      className="retoma-btn-secondary px-3 py-1.5 text-xs"
                    >
                      Skip Listening Card (No Credit Logged)
                    </button>
                  </div>
                )}
              </div>

              {!revealed && (
                <form onSubmit={handleListeningCheck} className="space-y-3">
                  <p className="text-sm text-[var(--ink-muted)]">
                    Meaning cue: <strong>{activeLexeme.english}</strong> — type the Spanish word
                    you heard in the sentence:
                  </p>
                  <input
                    id="vocab-listening-input"
                    type="text"
                    disabled={audioPlayedCount === 0}
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    placeholder={
                      audioPlayedCount === 0
                        ? 'Press "Play Sentence Audio" first to unlock...'
                        : 'Type the Spanish word you heard...'
                    }
                    className="retoma-input w-full text-base disabled:opacity-50"
                    autoComplete="off"
                  />
                  {audioPlayedCount > 0 && (
                    <SpanishAccentBar onInsert={(ch) => setTypedAnswer((prev) => prev + ch)} />
                  )}
                  <button
                    id="vocab-check-btn"
                    type="submit"
                    disabled={audioPlayedCount === 0 || !typedAnswer.trim()}
                    className="retoma-btn-primary px-5 py-2.5 text-sm"
                  >
                    Verify Listening Comprehension
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ==============================================================
              REVEALED MODEL + FSRS INTERVAL RATING
             ============================================================== */}
          {revealed && (
            <div className="space-y-4 border-t border-[var(--border)] pt-4">
              {checkResult ? (
                <div
                  className={`p-3 rounded-xl text-sm ${
                    checkResult.verifiedCorrect
                      ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                      : 'bg-[var(--warn-soft)] text-[var(--ink)]'
                  }`}
                >
                  <span className="font-stat text-[11px] uppercase mr-1.5 font-semibold">
                    [{checkResult.verifiedCorrect ? 'Verified Accurate' : 'Verified Miss'}]
                  </span>
                  {checkResult.message}
                </div>
              ) : (
                <div className="p-3 rounded-xl text-xs bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                  Revealed without objective check — your rating below schedules FSRS as{' '}
                  <strong>self-rated recall</strong> (tracked separately from verified accuracy).
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-editorial text-2xl font-semibold">
                    {activeLexeme.lemma}{' '}
                    <span className="text-base font-sans font-normal text-[var(--ink-muted)]">
                      — {activeLexeme.english}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(activeLexeme.exampleEs, {
                        dialect: profile?.dialect ?? 'es-419',
                      })
                    }
                    className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen</span>
                  </button>
                </div>

                <p className="text-sm">{activeLexeme.exampleEs}</p>
                <p className="text-xs text-[var(--ink-muted)]">{activeLexeme.exampleEn}</p>

                {activeLexeme.collocations.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeLexeme.collocations.map((col) => (
                      <span
                        key={col}
                        className="text-xs px-2.5 py-1 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                )}

                {activeLexeme.regionalNotes && (
                  <p className="text-xs text-[var(--ink-muted)] italic">
                    Regional note: {activeLexeme.regionalNotes}
                  </p>
                )}
              </div>

              {/* FSRS Rating Buttons with Real Interval Previews */}
              <div className="space-y-1.5 pt-2">
                <div className="text-[11px] font-stat uppercase text-[var(--ink-muted)]">
                  FSRS Retrieval Ease Rating (schedules next review interval)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {RATING_LABELS.map((r) => {
                    const days = intervals ? intervals[r.value] : 0;
                    const intervalText =
                      days < 1 ? '< 1 day' : days === 1 ? '1 day' : `${days} days`;
                    return (
                      <button
                        key={r.value}
                        id={`fsrs-rate-${r.value}`}
                        type="button"
                        onClick={() => void handleRate(r.value)}
                        className="retoma-btn-secondary p-3 flex flex-col items-center justify-center text-center"
                      >
                        <span className="text-sm font-semibold">{r.label}</span>
                        <span className="font-stat text-[11px] text-[var(--accent)] mt-0.5">
                          {intervalText}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)]">{r.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
