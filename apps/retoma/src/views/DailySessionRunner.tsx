import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import { buildAdaptiveSessionPlan } from '../engine/sessionPlanner';
import { evaluateShortSpanishAnswer } from '../engine/spanishText';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import type { FsrsRatingValue } from '../engine/fsrs';

export const DailySessionRunner: React.FC = () => {
  const {
    profile,
    curriculum,
    allLexemes,
    vocabCards,
    grammarMastery,
    errors,
    skillEstimates,
    inactivityStatus,
    reviewVocabCard,
    recordLearningEvent,
    recordError,
    logPracticeSession,
    setPracticeSubmode,
    setActiveTab,
    setSelectedPassageId,
    setSelectedScenarioId,
  } = useRetoma();

  // Freeze session queue at start of session so reviewing items doesn't shift indices mid-session
  const initialPlan = useMemo(() => {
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
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(profile && curriculum)]);

  const [stepIndex, setStepIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [stepFeedback, setStepFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);
  const startedAtRef = useRef<string>(new Date().toISOString());
  const startMsRef = useRef<number>(Date.now());

  if (!initialPlan || !curriculum || !profile) return null;

  const currentItem = initialPlan.items[stepIndex] ?? null;
  const lexemeMap = new Map(allLexemes.map((l) => [l.id, l]));
  const conceptMap = new Map(curriculum.grammar.map((g) => [g.id, g]));

  const advanceStep = async (wasCorrect: boolean) => {
    const nextCompleted = completedCount + 1;
    const nextCorrect = correctCount + (wasCorrect ? 1 : 0);
    setCompletedCount(nextCompleted);
    setCorrectCount(nextCorrect);
    setAnswer('');
    setStepFeedback(null);

    if (stepIndex + 1 >= initialPlan.items.length) {
      const actualSeconds = Math.max(5, Math.round((Date.now() - startMsRef.current) / 1000));
      await logPracticeSession({
        startedAt: startedAtRef.current,
        completedAt: new Date().toISOString(),
        plannedMinutes: initialPlan.durationMinutes,
        actualSeconds,
        energy: initialPlan.energy,
        mode: inactivityStatus.isRusty ? 'recovery' : 'daily_adaptive',
        itemsCompleted: nextCompleted,
        accuracy: nextCompleted > 0 ? Number((nextCorrect / nextCompleted).toFixed(2)) : 0,
        selectionReasons: initialPlan.items.map((i) => i.selectionReason),
      });
      setSessionFinished(true);
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  if (sessionFinished || !currentItem) {
    return (
      <section id="daily-session-complete" className="retoma-card p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 text-[var(--accent)] font-stat text-xs uppercase tracking-wider">
          <CheckCircle2 className="w-4 h-4" />
          <span>Session Logged to IndexedDB</span>
        </div>
        <h1 className="text-3xl font-semibold">Adaptive session complete</h1>
        <p className="text-sm text-[var(--ink-muted)]">
          Completed {completedCount} interleaved item(s) with{' '}
          {completedCount > 0 ? Math.round((correctCount / completedCount) * 100) : 0}% accuracy.
          Your FSRS schedules, grammar mastery, and analytics have been updated.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className="retoma-btn-primary px-5 py-2.5 text-sm"
          >
            Inspect Updated Analytics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="retoma-btn-secondary px-4 py-2.5 text-sm"
          >
            Return to Today
          </button>
        </div>
      </section>
    );
  }

  const vocabLexeme = currentItem.lexemeId ? lexemeMap.get(currentItem.lexemeId) : undefined;
  const grammarConcept = currentItem.conceptId ? conceptMap.get(currentItem.conceptId) : undefined;
  const grammarExercise = grammarConcept?.exercises.find(
    (e) => e.id === currentItem.grammarExerciseId,
  );

  const handleVocabRate = async (rating: FsrsRatingValue) => {
    if (!vocabLexeme) return;
    await reviewVocabCard(vocabLexeme.id, currentItem.vocabFacet ?? 'recall', rating);
    await advanceStep(rating >= 2);
  };

  const handleGrammarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grammarConcept || !grammarExercise || !answer.trim()) return;
    const evalRes = evaluateShortSpanishAnswer(
      answer,
      grammarExercise.expectedAnswer,
      grammarExercise.acceptedAnswers,
    );
    const analysis = analyzeSpanishText(answer, { dialect: profile.dialect });

    await recordLearningEvent({
      kind: 'grammar_drill',
      skill: 'grammar',
      receptiveOrProductive: 'productive',
      itemId: grammarExercise.id,
      conceptId: grammarConcept.id,
      cefr: grammarExercise.cefr,
      score: evalRes.score,
      correct: evalRes.correct,
      errorCategories: analysis.issues.map((i) => i.category),
    });

    if (!evalRes.correct) {
      await recordError({
        category: analysis.issues[0]?.category ?? 'objective_grammar',
        penalized: true,
        conceptId: grammarConcept.id,
        learnerText: answer,
        correctedText: grammarExercise.expectedAnswer,
        explanationEn: grammarExercise.explanationEn,
        source: 'grammar',
      });
    }

    setStepFeedback({
      correct: evalRes.correct,
      message: evalRes.correct
        ? `Correct! ${grammarExercise.explanationEn}`
        : `Expected "${grammarExercise.expectedAnswer}". ${grammarExercise.explanationEn}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('today')}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Session</span>
        </button>
        <span className="font-stat text-xs text-[var(--ink-muted)]">
          Step {stepIndex + 1} / {initialPlan.items.length} · {currentItem.cefr}
        </span>
      </div>

      <section className="retoma-card p-6 space-y-5">
        <div className="retoma-subtle p-3 text-xs text-[var(--ink-muted)] flex items-start gap-2">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[var(--ink)]">Selection rationale: </strong>
            {currentItem.selectionReason}
          </span>
        </div>

        {/* VOCABULARY ITEM */}
        {currentItem.kind === 'vocab_review' && vocabLexeme && (
          <div className="space-y-4">
            <div className="text-xs font-stat uppercase text-[var(--accent)]">
              Vocabulary ({currentItem.vocabFacet ?? 'recall'})
            </div>
            <p className="font-editorial text-2xl leading-relaxed">
              {currentItem.vocabFacet === 'recognition'
                ? vocabLexeme.exampleEs
                : vocabLexeme.clozePromptEs}
            </p>
            <p className="text-sm text-[var(--ink-muted)]">
              Cue: <strong>{vocabLexeme.english}</strong>
            </p>
            {!stepFeedback ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const ev = evaluateShortSpanishAnswer(answer, vocabLexeme.clozeAnswer, [
                    vocabLexeme.lemma,
                    ...vocabLexeme.acceptedAnswers,
                  ]);
                  setStepFeedback({
                    correct: ev.correct,
                    message: `${vocabLexeme.lemma} — ${vocabLexeme.english}. Example: "${vocabLexeme.exampleEs}"`,
                  });
                }}
                className="space-y-3"
              >
                <input
                  id="session-vocab-input"
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your recall attempt (or reveal directly)..."
                  className="retoma-input w-full"
                />
                <button type="submit" className="retoma-btn-primary px-5 py-2.5 text-sm">
                  Check & Reveal
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] text-sm">
                  {stepFeedback.message}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([1, 2, 3, 4] as FsrsRatingValue[]).map((r) => (
                    <button
                      key={r}
                      id={`session-fsrs-${r}`}
                      type="button"
                      onClick={() => void handleVocabRate(r)}
                      className="retoma-btn-secondary py-2.5 text-sm font-medium"
                    >
                      {r === 1 ? 'Again' : r === 2 ? 'Hard' : r === 3 ? 'Good' : 'Easy'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* GRAMMAR ITEM */}
        {currentItem.kind === 'grammar_drill' && grammarConcept && grammarExercise && (
          <div className="space-y-4">
            <div className="text-xs font-stat uppercase text-[var(--accent)]">
              Grammar Contrast · {grammarConcept.title}
            </div>
            <p className="text-sm text-[var(--ink-muted)]">{grammarExercise.instructionEn}</p>
            <p className="font-editorial text-2xl leading-relaxed">{grammarExercise.promptEs}</p>
            <p className="text-xs text-[var(--ink-muted)]">Hint: {grammarExercise.hintEn}</p>

            {!stepFeedback ? (
              <form onSubmit={handleGrammarSubmit} className="space-y-3">
                <input
                  id="session-grammar-input"
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your Spanish answer..."
                  className="retoma-input w-full"
                />
                <button
                  type="submit"
                  disabled={!answer.trim()}
                  className="retoma-btn-primary px-5 py-2.5 text-sm"
                >
                  Check Grammar
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div
                  className={`p-3.5 rounded-xl text-sm ${
                    stepFeedback.correct ? 'bg-[var(--accent-soft)]' : 'bg-[var(--warn-soft)]'
                  }`}
                >
                  {stepFeedback.message}
                </div>
                <button
                  type="button"
                  onClick={() => void advanceStep(stepFeedback.correct)}
                  className="retoma-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* READING OR CONVERSATION TRANSITION STEP */}
        {(currentItem.kind === 'reading_listening' || currentItem.kind === 'conversation_prompt') && (
          <div className="space-y-4">
            <div className="text-xs font-stat uppercase text-[var(--accent)]">
              {currentItem.kind === 'reading_listening'
                ? 'Contextual Input · Reading & Listening'
                : 'Communicative Output · Conversation'}
            </div>
            <h2 className="text-2xl font-semibold">{currentItem.title}</h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Open this full interactive workspace now, or mark it complete to finish your session log.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  if (currentItem.kind === 'reading_listening') {
                    setSelectedPassageId(currentItem.passageId ?? null);
                    setPracticeSubmode('reading_studio');
                  } else {
                    setSelectedScenarioId(currentItem.scenarioId ?? null);
                    setActiveTab('conversation');
                  }
                }}
                className="retoma-btn-primary px-5 py-2.5 text-sm"
              >
                Open Full Studio
              </button>
              <button
                type="button"
                onClick={() => void advanceStep(true)}
                className="retoma-btn-secondary px-4 py-2.5 text-sm"
              >
                Mark Done & Continue
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
