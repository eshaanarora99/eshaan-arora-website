import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import { buildAdaptiveSessionPlan } from '../engine/sessionPlanner';
import { gradeExerciseAnswer } from '../engine/spanishText';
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
  const [stepFeedback, setStepFeedback] = useState<{
    verifiedCorrect: boolean | null;
    verifiedScore?: number;
    message: string;
  } | null>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [gradedCount, setGradedCount] = useState(0);
  const [gradedCorrectCount, setGradedCorrectCount] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);
  const startedAtRef = useRef<string>(new Date().toISOString());
  const startMsRef = useRef<number>(Date.now());

  if (!initialPlan || !curriculum || !profile) return null;

  const currentItem = initialPlan.items[stepIndex] ?? null;
  const lexemeMap = new Map(allLexemes.map((l) => [l.id, l]));
  const conceptMap = new Map(curriculum.grammar.map((g) => [g.id, g]));

  /**
   * Explicitly separates activity completion from verified graded accuracy:
   * - Manual "Mark Done & Continue" NEVER increments gradedCount or gradedCorrectCount.
   */
  const advanceStep = async (outcome: { graded: boolean; verifiedCorrect?: boolean }) => {
    const nextCompleted = completedCount + 1;
    const nextGraded = gradedCount + (outcome.graded ? 1 : 0);
    const nextGradedCorrect =
      gradedCorrectCount + (outcome.graded && outcome.verifiedCorrect ? 1 : 0);

    setCompletedCount(nextCompleted);
    setGradedCount(nextGraded);
    setGradedCorrectCount(nextGradedCorrect);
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
        gradedItemsCompleted: nextGraded,
        accuracy:
          nextGraded > 0 ? Number((nextGradedCorrect / nextGraded).toFixed(2)) : null,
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
          Completed {completedCount} planned activity item(s). Verified graded accuracy:{' '}
          {gradedCount > 0
            ? `${Math.round((gradedCorrectCount / gradedCount) * 100)}% (${gradedCorrectCount}/${gradedCount} verified items)`
            : 'No objectively verified items in this run (manual completions are tracked separately from accuracy).'}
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
    const hasVerified = stepFeedback !== null && stepFeedback.verifiedCorrect !== null;
    await reviewVocabCard(vocabLexeme.id, currentItem.vocabFacet ?? 'recall', rating, undefined, {
      verifiedCorrect: hasVerified ? stepFeedback.verifiedCorrect : null,
      verifiedScore: stepFeedback?.verifiedScore,
    });
    await advanceStep({
      graded: hasVerified,
      verifiedCorrect: hasVerified ? Boolean(stepFeedback.verifiedCorrect) : false,
    });
  };

  const handleGrammarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grammarConcept || !grammarExercise || !answer.trim()) return;
    const evalRes = gradeExerciseAnswer(answer, {
      strategy: grammarExercise.gradingStrategy,
      expectedAnswer: grammarExercise.expectedAnswer,
      acceptedAnswers: grammarExercise.acceptedAnswers,
      expectedBlanks: grammarExercise.expectedBlanks,
      requiredTargets: grammarExercise.requiredTargets,
      forbiddenTargets: grammarExercise.forbiddenTargets,
      preservePolarity: grammarExercise.preservePolarity,
      accentSensitive: grammarExercise.accentSensitive,
    });
    const analysis = analyzeSpanishText(answer, { dialect: profile.dialect });

    await recordLearningEvent({
      kind: 'grammar_drill',
      skill: 'grammar',
      receptiveOrProductive: 'productive',
      evidenceType: 'verified_response',
      completed: true,
      verifiedCorrect: evalRes.correct,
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
      verifiedCorrect: evalRes.correct,
      verifiedScore: evalRes.score,
      message: evalRes.correct
        ? `Correct! ${grammarExercise.explanationEn}`
        : `${evalRes.diagnosticNote ? `${evalRes.diagnosticNote} ` : ''}Expected "${grammarExercise.expectedAnswer}". ${grammarExercise.explanationEn}`,
    });
  };

  const handleManualMarkComplete = async () => {
    // Log activity completion explicitly with verifiedCorrect: null (NEVER awards correct answer!)
    await recordLearningEvent({
      kind: 'activity_completion',
      skill: currentItem.kind === 'reading_listening' ? 'reading' : 'writing',
      receptiveOrProductive: currentItem.kind === 'reading_listening' ? 'receptive' : 'productive',
      evidenceType: 'activity_completion',
      completed: true,
      verifiedCorrect: null,
      itemId: currentItem.id,
      cefr: (currentItem.cefr as 'B1' | 'B2' | 'C1' | 'A2' | 'A1') ?? 'B1',
      score: 0,
      correct: false,
      metadata: {
        manualCompletionOnly: true,
      },
    });
    await advanceStep({ graded: false });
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
                  const typed = answer.trim();
                  if (!typed) {
                    setStepFeedback({
                      verifiedCorrect: null,
                      message: `Revealed (self-rated only): ${vocabLexeme.lemma} — ${vocabLexeme.english}. Example: "${vocabLexeme.exampleEs}"`,
                    });
                    return;
                  }
                  const ev = gradeExerciseAnswer(typed, {
                    strategy: 'exact_lexical',
                    expectedAnswer: vocabLexeme.clozeAnswer,
                    acceptedAnswers: [vocabLexeme.lemma, ...vocabLexeme.acceptedAnswers],
                  });
                  setStepFeedback({
                    verifiedCorrect: ev.correct,
                    verifiedScore: ev.score,
                    message: `${ev.correct ? 'Verified accurate!' : ev.diagnosticNote || 'Missed.'} ${vocabLexeme.lemma} — ${vocabLexeme.english}. Example: "${vocabLexeme.exampleEs}"`,
                  });
                }}
                className="space-y-3"
              >
                <input
                  id="session-vocab-input"
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your recall attempt (leave blank to reveal as self-rated only)..."
                  className="retoma-input w-full"
                />
                <button type="submit" className="retoma-btn-primary px-5 py-2.5 text-sm">
                  {answer.trim() ? 'Verify & Reveal' : 'Reveal (Self-Rate Only)'}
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
                    stepFeedback.verifiedCorrect ? 'bg-[var(--accent-soft)]' : 'bg-[var(--warn-soft)]'
                  }`}
                >
                  {stepFeedback.message}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void advanceStep({
                      graded: true,
                      verifiedCorrect: Boolean(stepFeedback.verifiedCorrect),
                    })
                  }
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
              Open the interactive workspace for verified questions and analysis, or mark this step
              completed without logging proficiency accuracy.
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
                id="session-mark-complete-only-btn"
                type="button"
                onClick={() => void handleManualMarkComplete()}
                className="retoma-btn-secondary px-4 py-2.5 text-sm"
              >
                Mark Activity Completed (No Accuracy Credit)
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
