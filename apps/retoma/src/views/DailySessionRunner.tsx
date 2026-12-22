import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, RotateCcw } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import { buildAdaptiveSessionPlan } from '../engine/sessionPlanner';
import { gradeExerciseAnswer } from '../engine/spanishText';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import type { FsrsRatingValue } from '../engine/fsrs';
import { SpanishAccentBar } from '../components/SpanishAccentBar';

export const DailySessionRunner: React.FC = () => {
  const {
    profile,
    curriculum,
    events,
    allLexemes,
    vocabCards,
    grammarMastery,
    errors,
    skillEstimates,
    inactivityStatus,
    activeDailySession,
    startDailySession,
    updateActiveDailySession,
    clearActiveDailySession,
    reviewVocabCard,
    recordLearningEvent,
    recordError,
    logPracticeSession,
    setPracticeSubmode,
    setActiveTab,
    setSelectedConceptId,
    setSelectedPassageId,
    setSelectedListeningId,
    setSelectedScenarioId,
  } = useRetoma();

  // Auto-initialize a persisted daily session if the learner navigated directly here without one active
  useEffect(() => {
    if (!activeDailySession && profile && curriculum) {
      const plan = buildAdaptiveSessionPlan({
        profile,
        curriculum,
        allLexemes,
        vocabCards,
        grammarMastery,
        recentErrors: errors,
        skillEstimates,
        daysInactive: inactivityStatus.daysInactive,
        learningEvents: events,
      });
      startDailySession(plan);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(activeDailySession), Boolean(profile && curriculum)]);

  const [answer, setAnswer] = useState('');
  const [stepFeedback, setStepFeedback] = useState<{
    verifiedCorrect: boolean | null;
    verifiedScore?: number;
    message: string;
  } | null>(null);
  const [finishedSummary, setFinishedSummary] = useState<{
    completedCount: number;
    gradedCount: number;
    gradedCorrectCount: number;
  } | null>(null);

  if (!curriculum || !profile) return null;

  if (finishedSummary) {
    return (
      <section className="retoma-card p-6 sm:p-8 space-y-5 text-center max-w-2xl mx-auto">
        <CheckCircle2 className="w-10 h-10 text-[var(--accent)] mx-auto" />
        <h1 className="text-3xl font-semibold">Session Logged</h1>
        <p className="text-sm text-[var(--ink-muted)]">
          Completed {finishedSummary.completedCount} planned activities.{' '}
          {finishedSummary.gradedCount > 0 ? (
            <>
              Verified accuracy on graded items:{' '}
              <span className="font-stat font-semibold text-[var(--ink)]">
                {Math.round((finishedSummary.gradedCorrectCount / finishedSummary.gradedCount) * 100)}%
              </span>{' '}
              ({finishedSummary.gradedCorrectCount}/{finishedSummary.gradedCount}).
            </>
          ) : (
            <>No verified graded drills were recorded in this session (completion-only activities do not fabricate accuracy).</>
          )}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="retoma-btn-primary px-5 py-2.5 text-sm"
          >
            Return to Today
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className="retoma-btn-secondary px-5 py-2.5 text-sm"
          >
            Inspect Analytics
          </button>
        </div>
      </section>
    );
  }

  if (!activeDailySession) return null;

  const { plan, stepIndex, completedCount, gradedCount, gradedCorrectCount, startedAt, startedAtMs } =
    activeDailySession;
  const currentItem = plan.items[stepIndex] ?? null;
  const lexemeMap = new Map(allLexemes.map((l) => [l.id, l]));
  const conceptMap = new Map(curriculum.grammar.map((g) => [g.id, g]));

  const advanceStep = async (outcome: { graded: boolean; verifiedCorrect?: boolean }) => {
    const nextCompleted = completedCount + 1;
    const nextGraded = gradedCount + (outcome.graded ? 1 : 0);
    const nextGradedCorrect =
      gradedCorrectCount + (outcome.graded && outcome.verifiedCorrect ? 1 : 0);

    setAnswer('');
    setStepFeedback(null);

    if (stepIndex + 1 >= plan.items.length) {
      const actualSeconds = Math.max(5, Math.round((Date.now() - startedAtMs) / 1000));
      await logPracticeSession({
        startedAt,
        completedAt: new Date().toISOString(),
        plannedMinutes: plan.durationMinutes,
        actualSeconds,
        energy: plan.energy,
        mode: inactivityStatus.isRusty ? 'recovery' : 'daily_adaptive',
        itemsCompleted: nextCompleted,
        gradedItemsCompleted: nextGraded,
        accuracy: nextGraded > 0 ? Number((nextGradedCorrect / nextGraded).toFixed(2)) : null,
        selectionReasons: plan.items.map((i) => i.selectionReason),
      });
      clearActiveDailySession();
      setFinishedSummary({
        completedCount: nextCompleted,
        gradedCount: nextGraded,
        gradedCorrectCount: nextGradedCorrect,
      });
    } else {
      updateActiveDailySession((prev) => ({
        ...prev,
        stepIndex: prev.stepIndex + 1,
        completedCount: nextCompleted,
        gradedCount: nextGraded,
        gradedCorrectCount: nextGradedCorrect,
      }));
    }
  };

  if (!currentItem) {
    return (
      <section className="retoma-card p-6 text-center space-y-3">
        <p className="text-sm text-[var(--ink-muted)]">No planned items remaining.</p>
        <button
          type="button"
          onClick={() => {
            clearActiveDailySession();
            setActiveTab('today');
          }}
          className="retoma-btn-primary px-4 py-2 text-sm"
        >
          Back to Today
        </button>
      </section>
    );
  }

  const vocabLexeme = currentItem.lexemeId ? lexemeMap.get(currentItem.lexemeId) : undefined;
  const grammarConcept = currentItem.conceptId ? conceptMap.get(currentItem.conceptId) : undefined;
  const grammarExercise = grammarConcept?.exercises.find(
    (e) => e.id === currentItem.grammarExerciseId,
  ) ?? grammarConcept?.exercises[0];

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
      metadata: { exerciseKind: grammarExercise.kind },
    });

    if (!evalRes.correct) {
      await recordError({
        category: analysis.issues[0]?.category ?? 'objective_grammar',
        penalized: true,
        conceptId: grammarConcept.id,
        learnerText: answer,
        correctedText: grammarExercise.expectedAnswer,
        explanationEn: evalRes.diagnosticNote || grammarExercise.explanationEn,
        source: 'grammar',
      });
    }

    setStepFeedback({
      verifiedCorrect: evalRes.correct,
      verifiedScore: evalRes.score,
      message: evalRes.correct
        ? `Correct! ${grammarExercise.explanationEn}`
        : `${evalRes.diagnosticNote || `Expected "${grammarExercise.expectedAnswer}".`} ${grammarExercise.explanationEn}`,
    });
  };

  const handleManualMarkComplete = async () => {
    const skill =
      currentItem.kind === 'reading_listening'
        ? 'reading'
        : currentItem.kind === 'listening_activity'
          ? 'listening'
          : 'speaking';
    const targetId =
      currentItem.passageId ??
      currentItem.listeningActivityId ??
      currentItem.scenarioId ??
      currentItem.id;

    await recordLearningEvent({
      kind: 'activity_completion',
      skill,
      receptiveOrProductive: skill === 'speaking' ? 'productive' : 'receptive',
      evidenceType: 'activity_completion',
      completed: true,
      verifiedCorrect: null,
      itemId: targetId,
      cefr: (currentItem.cefr as 'B1' | 'B2' | 'C1' | 'A2' | 'A1') ?? 'B1',
      score: 0,
      correct: false,
      metadata: {
        manualCompletionOnly: true,
        ...(currentItem.topics?.[0] ? { topic: currentItem.topics[0] } : {}),
      },
    });
    await advanceStep({ graded: false });
  };

  const isStudioTransition =
    currentItem.kind === 'reading_listening' ||
    currentItem.kind === 'listening_activity' ||
    currentItem.kind === 'conversation_prompt';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Pause to Today</span>
          </button>
          <button
            type="button"
            onClick={() => {
              clearActiveDailySession();
              setActiveTab('today');
            }}
            className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer min-h-[36px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Session</span>
          </button>
        </div>
        <span id="daily-session-step-counter" className="font-stat text-xs text-[var(--ink-muted)]">
          Step {stepIndex + 1} / {plan.items.length} · {currentItem.cefr}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-[var(--surface-subtle)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-all"
          style={{ width: `${Math.min(100, ((stepIndex + 1) / plan.items.length) * 100)}%` }}
        />
      </div>

      <section className="retoma-card p-5 sm:p-6 space-y-5">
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
            <p className="font-editorial text-xl sm:text-2xl leading-relaxed">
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
                  className="retoma-input w-full text-base"
                />
                <SpanishAccentBar onInsert={(ch) => setAnswer((prev) => prev + ch)} />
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-stat uppercase text-[var(--accent)]">
                Grammar Contrast · {grammarConcept.title}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedConceptId(grammarConcept.id);
                  setPracticeSubmode('grammar_lab');
                }}
                className="text-xs text-[var(--accent)] hover:underline cursor-pointer"
              >
                Review grammar notes (session stays saved) →
              </button>
            </div>
            <p className="text-sm text-[var(--ink-muted)]">{grammarExercise.instructionEn}</p>
            <p className="font-editorial text-xl sm:text-2xl leading-relaxed">
              {grammarExercise.promptEs}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">Hint: {grammarExercise.hintEn}</p>

            {!stepFeedback ? (
              <form onSubmit={handleGrammarSubmit} className="space-y-3">
                <input
                  id="session-grammar-input"
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your Spanish answer..."
                  className="retoma-input w-full text-base"
                />
                <SpanishAccentBar onInsert={(ch) => setAnswer((prev) => prev + ch)} />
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

        {/* READING, LISTENING, OR CONVERSATION STUDIO TRANSITION (PRESERVES DAILY SESSION!) */}
        {isStudioTransition && (
          <div className="space-y-4">
            <div className="text-xs font-stat uppercase text-[var(--accent)]">
              {currentItem.kind === 'reading_listening'
                ? 'Contextual Input · Reading Studio'
                : currentItem.kind === 'listening_activity'
                  ? 'Audio-First Input · Listening & Dictation Lab'
                  : 'Communicative Output · Conversation'}
            </div>
            <h2 className="text-2xl font-semibold">{currentItem.title}</h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Open the interactive workspace for verified questions, dictation, or dialogue — your
              daily session progress stays preserved so you can return right to Step {stepIndex + 1}.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                id="session-open-studio-btn"
                type="button"
                onClick={() => {
                  if (currentItem.kind === 'reading_listening') {
                    setSelectedPassageId(currentItem.passageId ?? null);
                    setPracticeSubmode('reading_studio');
                  } else if (currentItem.kind === 'listening_activity') {
                    setSelectedListeningId(currentItem.listeningActivityId ?? null);
                    setPracticeSubmode('listening_studio');
                  } else {
                    setSelectedScenarioId(currentItem.scenarioId ?? null);
                    setActiveTab('conversation');
                  }
                }}
                className="retoma-btn-primary px-5 py-2.5 text-sm"
              >
                Open Full Studio (Session Preserved)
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
