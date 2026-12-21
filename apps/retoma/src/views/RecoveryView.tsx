import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RefreshCw } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import {
  buildRecalibrationProbe,
  generateRecoveryPlan,
  type RecalibrationProbeItem,
  type RecoveryPlanSummary,
} from '../engine/recovery';
import { evaluateShortSpanishAnswer } from '../engine/spanishText';

export const RecoveryView: React.FC = () => {
  const {
    repo,
    curriculum,
    allLexemes,
    vocabCards,
    grammarMastery,
    inactivityStatus,
    recordLearningEvent,
    refreshAll,
    setPracticeSubmode,
    setActiveTab,
  } = useRetoma();

  const probeItems = useMemo(() => {
    if (!curriculum) return [];
    return buildRecalibrationProbe({
      curriculum,
      allLexemes,
      vocabCards,
      grammarMastery,
    });
  }, [curriculum, allLexemes, vocabCards, grammarMastery]);

  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState<
    Array<{ item: RecalibrationProbeItem; correct: boolean; score: number }>
  >([]);
  const [plan, setPlan] = useState<RecoveryPlanSummary | null>(null);

  if (!curriculum) return null;
  const activeItem = probeItems[step] ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !answer.trim()) return;

    const evalRes = evaluateShortSpanishAnswer(
      answer,
      activeItem.expectedAnswer,
      activeItem.acceptedAnswers,
    );

    await recordLearningEvent({
      kind: 'recalibration',
      skill: activeItem.kind === 'vocab_recall' ? 'vocab_production' : 'grammar',
      receptiveOrProductive: 'productive',
      evidenceType: 'verified_response',
      completed: true,
      verifiedCorrect: evalRes.correct,
      itemId: activeItem.id,
      lexemeId: activeItem.lexemeId,
      conceptId: activeItem.conceptId,
      cefr: activeItem.cefr as 'B1' | 'B2' | 'C1' | 'A2' | 'A1',
      score: evalRes.score,
      correct: evalRes.correct,
      isAssessmentItem: true,
    });

    const nextResults = [
      ...results,
      { item: activeItem, correct: evalRes.correct, score: evalRes.score },
    ];
    setResults(nextResults);
    setAnswer('');

    if (step + 1 >= probeItems.length) {
      const recoveryPlan = generateRecoveryPlan(
        nextResults,
        Math.max(inactivityStatus.daysInactive, 7),
      );
      await repo.putInactivityPeriod({
        id: `inact-${Date.now()}`,
        ownerId: repo.ownerId,
        startedAt: new Date(
          Date.now() - Math.max(inactivityStatus.daysInactive, 7) * 86_400_000,
        ).toISOString(),
        detectedAt: new Date().toISOString(),
        daysInactive: Math.max(inactivityStatus.daysInactive, 7),
        recovered: true,
        estimatedRetentionPct: recoveryPlan.estimatedRetentionPct,
        recoveryPlanItems: recoveryPlan.planSessions.map((s) => s.focusTitle),
      });
      await repo.touchActivity();
      await refreshAll();
      setPlan(recoveryPlan);
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => setPracticeSubmode('hub')}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer min-h-[40px]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Practice</span>
      </button>

      {!plan ? (
        <section className="retoma-card p-6 space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-stat uppercase tracking-wider text-[var(--warn)]">
              <RefreshCw className="w-4 h-4" />
              <span>
                Rust Recovery Check · {Math.max(inactivityStatus.daysInactive, 7)} days gap
              </span>
            </div>
            <h1 className="text-3xl font-semibold">Brief Recalibration Probe</h1>
            <p className="text-sm text-[var(--ink-muted)]">
              Sampling {probeItems.length} previously studied items to measure retained accessibility
              without resetting your curriculum.
            </p>
          </div>

          {activeItem && (
            <form onSubmit={handleSubmit} className="space-y-4 border-t border-[var(--border)] pt-4">
              <div className="font-stat text-xs text-[var(--ink-muted)]">
                Probe {step + 1} of {probeItems.length} · {activeItem.cefr} ·{' '}
                {activeItem.kind.replace('_', ' ')}
              </div>
              <p className="text-sm text-[var(--ink-muted)]">{activeItem.instructionEn}</p>
              <p className="font-editorial text-2xl">{activeItem.promptEs}</p>
              <input
                id="recovery-probe-input"
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your recall response..."
                className="retoma-input w-full"
                autoComplete="off"
              />
              <button
                id="recovery-probe-submit"
                type="submit"
                disabled={!answer.trim()}
                className="retoma-btn-primary px-5 py-2.5 text-sm"
              >
                {step + 1 >= probeItems.length ? 'Finish & Generate Recovery Plan' : 'Next Probe'}
              </button>
            </form>
          )}
        </section>
      ) : (
        <section id="recovery-plan-result" className="retoma-card p-6 space-y-5">
          <div className="inline-flex items-center gap-1.5 text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
            <CheckCircle2 className="w-4 h-4" />
            <span>Recalibration Complete · No Curriculum Reset</span>
          </div>
          <h1 className="text-3xl font-semibold">
            Estimated Retained Accessibility: {plan.estimatedRetentionPct}%{' '}
            <span className="font-stat text-base text-[var(--ink-muted)]">
              (n={plan.sampleSize})
            </span>
          </h1>
          <div className="space-y-1.5">
            {plan.reactivationFocus.map((f) => (
              <p key={f} className="text-sm text-[var(--ink-muted)]">
                • {f}
              </p>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {plan.planSessions.map((s) => (
              <div key={s.sessionNumber} className="retoma-subtle p-4 space-y-1.5">
                <div className="font-stat text-xs text-[var(--accent)]">
                  Session {s.sessionNumber} · ~{s.recommendedMinutes} min
                </div>
                <h2 className="text-base font-semibold">{s.focusTitle}</h2>
                <p className="text-xs text-[var(--ink-muted)]">{s.description}</p>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="retoma-btn-primary px-5 py-2.5 text-sm"
          >
            Start Session 1 on Today
          </button>
        </section>
      )}
    </div>
  );
};
