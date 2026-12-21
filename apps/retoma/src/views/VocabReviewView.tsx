import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, Volume2 } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import {
  estimateRetrievability,
  previewIntervals,
  selectTriagedDueCards,
  type FsrsRatingValue,
} from '../engine/fsrs';
import { evaluateShortSpanishAnswer } from '../engine/spanishText';
import { speakSpanish } from '../speech/speechService';

const RATING_LABELS: Array<{ value: FsrsRatingValue; label: string; hint: string }> = [
  { value: 1, label: 'Again', hint: 'Missed / lapsed' },
  { value: 2, label: 'Hard', hint: 'Recalled with effort' },
  { value: 3, label: 'Good', hint: 'Clean retrieval' },
  { value: 4, label: 'Easy', hint: 'Instant & effortless' },
];

export const VocabReviewView: React.FC = () => {
  const {
    allLexemes,
    vocabCards,
    profile,
    reviewVocabCard,
    setPracticeSubmode,
  } = useRetoma();

  const [typedAnswer, setTypedAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [checkResult, setCheckResult] = useState<{ correct: boolean; message: string } | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);
  const cardShownAtRef = useRef<number>(Date.now());

  const lexemeMap = useMemo(() => new Map(allLexemes.map((l) => [l.id, l])), [allLexemes]);

  const triage = useMemo(() => selectTriagedDueCards(vocabCards, 20), [vocabCards]);
  const activeCard = triage.selected[0] ?? null;
  const activeLexeme = activeCard ? lexemeMap.get(activeCard.lexemeId) ?? null : null;

  const intervals = useMemo(
    () => (activeCard ? previewIntervals(activeCard) : null),
    [activeCard],
  );
  const retrievability = activeCard ? estimateRetrievability(activeCard) : 0;

  const handleCheckTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLexeme || !activeCard) return;
    if (activeCard.facet === 'recognition') {
      setRevealed(true);
      return;
    }
    const evalRes = evaluateShortSpanishAnswer(
      typedAnswer,
      activeLexeme.clozeAnswer,
      [activeLexeme.lemma, ...activeLexeme.acceptedAnswers],
    );
    setCheckResult({
      correct: evalRes.correct,
      message: evalRes.correct
        ? evalRes.accentWarning
          ? `Accepted — watch written accent: "${activeLexeme.clozeAnswer}".`
          : `Accurate retrieval: "${activeLexeme.clozeAnswer}".`
        : `Target form: "${activeLexeme.clozeAnswer}" (lemma: ${activeLexeme.lemma}).`,
    });
    setRevealed(true);
  };

  const handleRate = async (rating: FsrsRatingValue) => {
    if (!activeCard) return;
    const latency = Math.max(300, Date.now() - cardShownAtRef.current);
    await reviewVocabCard(activeCard.lexemeId, activeCard.facet, rating, latency);
    setReviewedCount((c) => c + 1);
    setTypedAnswer('');
    setRevealed(false);
    setCheckResult(null);
    cardShownAtRef.current = Date.now();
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

          {/* Prompt by Knowledge Facet */}
          <div className="space-y-3">
            {activeCard.facet === 'recognition' && (
              <>
                <p className="text-xs uppercase font-stat tracking-wider text-[var(--ink-muted)]">
                  Receptive Recognition — Recall the meaning in context
                </p>
                <p className="font-editorial text-2xl leading-relaxed">{activeLexeme.exampleEs}</p>
                <p className="text-sm text-[var(--ink-muted)]">
                  Focus word: <strong className="text-[var(--ink)]">{activeLexeme.lemma}</strong>
                </p>
              </>
            )}

            {activeCard.facet === 'recall' && (
              <>
                <p className="text-xs uppercase font-stat tracking-wider text-[var(--ink-muted)]">
                  Unaided Recall — Produce the missing Spanish word
                </p>
                <p className="font-editorial text-2xl leading-relaxed">
                  {activeLexeme.clozePromptEs}
                </p>
                <p className="text-sm text-[var(--ink-muted)]">
                  Meaning cue: <strong className="text-[var(--ink)]">{activeLexeme.english}</strong>
                </p>
              </>
            )}

            {activeCard.facet === 'production' && (
              <>
                <p className="text-xs uppercase font-stat tracking-wider text-[var(--ink-muted)]">
                  Contextual Production — Use accurately in context
                </p>
                <p className="font-editorial text-xl leading-relaxed">
                  Produce the Spanish expression for <strong>“{activeLexeme.english}”</strong> in
                  this sentence:
                </p>
                <p className="font-editorial text-lg text-[var(--ink-muted)]">
                  {activeLexeme.clozePromptEs}
                </p>
              </>
            )}

            {activeCard.facet === 'listening' && (
              <>
                <p className="text-xs uppercase font-stat tracking-wider text-[var(--ink-muted)]">
                  Listening Recognition — Listen first before revealing text
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(activeLexeme.exampleEs, {
                        dialect: profile?.dialect ?? 'es-419',
                        rate: 0.95,
                      })
                    }
                    className="retoma-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Play Sentence Audio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(activeLexeme.lemma, {
                        dialect: profile?.dialect ?? 'es-419',
                        rate: 0.85,
                      })
                    }
                    className="retoma-btn-secondary px-3.5 py-2 text-sm"
                  >
                    Play Word Only
                  </button>
                </div>
              </>
            )}
          </div>

          {!revealed ? (
            <form onSubmit={handleCheckTyped} className="space-y-3">
              {activeCard.facet !== 'recognition' && (
                <input
                  id="vocab-recall-input"
                  type="text"
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder="Type the Spanish form to test unaided recall..."
                  className="retoma-input w-full text-base"
                  autoComplete="off"
                />
              )}
              <div className="flex flex-wrap gap-2.5">
                {activeCard.facet !== 'recognition' && (
                  <button
                    id="vocab-check-btn"
                    type="submit"
                    className="retoma-btn-primary px-5 py-2.5 text-sm"
                  >
                    Check Recall
                  </button>
                )}
                <button
                  id="vocab-reveal-btn"
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="retoma-btn-secondary px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  <span>Reveal Answer</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 border-t border-[var(--border)] pt-4">
              {checkResult && (
                <div
                  className={`p-3 rounded-xl text-sm ${
                    checkResult.correct
                      ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                      : 'bg-[var(--warn-soft)] text-[var(--ink)]'
                  }`}
                >
                  {checkResult.message}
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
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
          )}
        </section>
      )}
    </div>
  );
};
