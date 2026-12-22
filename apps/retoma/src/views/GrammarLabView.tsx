import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { CefrLevel } from '../types/domain';
import { gradeExerciseAnswer } from '../engine/spanishText';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import { SpanishAccentBar } from '../components/SpanishAccentBar';

export const GrammarLabView: React.FC = () => {
  const {
    curriculum,
    profile,
    grammarMastery,
    selectedConceptId,
    setSelectedConceptId,
    setPracticeSubmode,
    recordLearningEvent,
    recordError,
  } = useRetoma();

  const [cefrFilter, setCefrFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [drillAnswers, setDrillAnswers] = useState<Record<string, string>>({});
  const [drillResults, setDrillResults] = useState<
    Record<string, { correct: boolean; message: string }>
  >({});
  const [freeResponse, setFreeResponse] = useState('');
  const [freeFeedback, setFreeFeedback] = useState<{
    issues: ReturnType<typeof analyzeSpanishText>['issues'];
    wordCount: number;
  } | null>(null);

  const masteryMap = useMemo(
    () => new Map(grammarMastery.map((m) => [m.conceptId, m])),
    [grammarMastery],
  );

  if (!curriculum || !profile) return null;

  const filteredConcepts = curriculum.grammar.filter(
    (c) => cefrFilter === 'ALL' || c.cefr === cefrFilter,
  );
  const activeConcept =
    curriculum.grammar.find((c) => c.id === selectedConceptId) ?? filteredConcepts[0] ?? null;

  const handleCheckDrill = async (exerciseId: string) => {
    if (!activeConcept) return;
    const ex = activeConcept.exercises.find((e) => e.id === exerciseId);
    if (!ex) return;
    const raw = (drillAnswers[exerciseId] ?? '').trim();
    if (!raw) return;

    const evalRes = gradeExerciseAnswer(raw, {
      strategy: ex.gradingStrategy,
      expectedAnswer: ex.expectedAnswer,
      acceptedAnswers: ex.acceptedAnswers,
      expectedBlanks: ex.expectedBlanks,
      requiredTargets: ex.requiredTargets,
      forbiddenTargets: ex.forbiddenTargets,
      preservePolarity: ex.preservePolarity,
      accentSensitive: ex.accentSensitive,
    });
    const analysis = analyzeSpanishText(raw, { dialect: profile.dialect });

    await recordLearningEvent({
      kind: 'grammar_drill',
      skill: 'grammar',
      receptiveOrProductive: 'productive',
      evidenceType: 'verified_response',
      completed: true,
      verifiedCorrect: evalRes.correct,
      itemId: ex.id,
      conceptId: activeConcept.id,
      cefr: ex.cefr,
      score: evalRes.score,
      correct: evalRes.correct,
      errorCategories: analysis.issues.map((i) => i.category),
    });

    if (!evalRes.correct) {
      await recordError({
        category: analysis.issues[0]?.category ?? 'objective_grammar',
        penalized: true,
        conceptId: activeConcept.id,
        learnerText: raw,
        correctedText: ex.expectedAnswer,
        explanationEn: ex.explanationEn,
        source: 'grammar',
      });
    }

    setDrillResults((prev) => ({
      ...prev,
      [exerciseId]: {
        correct: evalRes.correct,
        message: evalRes.correct
          ? evalRes.accentWarning
            ? `Accepted (check accents: "${ex.expectedAnswer}"). ${ex.explanationEn}`
            : `Correct. ${ex.explanationEn}`
          : `${evalRes.diagnosticNote ? `${evalRes.diagnosticNote} ` : ''}Expected "${ex.expectedAnswer}". ${ex.explanationEn}`,
      },
    }));
  };

  const handleAnalyzeFreeResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConcept || !freeResponse.trim()) return;
    const analysis = analyzeSpanishText(freeResponse, { dialect: profile.dialect });
    const words = freeResponse.trim().split(/\s+/).length;
    const score = Math.max(
      0.2,
      Math.min(0.85, (words >= 12 ? 0.85 : 0.6) - analysis.objectiveErrorCount * 0.2),
    );

    await recordLearningEvent({
      kind: 'grammar_drill',
      skill: 'writing',
      receptiveOrProductive: 'productive',
      evidenceType: 'limited_heuristic',
      completed: words >= 6,
      verifiedCorrect: null,
      itemId: `free-${activeConcept.id}`,
      conceptId: activeConcept.id,
      cefr: activeConcept.cefr,
      score: Number(score.toFixed(2)),
      correct: analysis.objectiveErrorCount === 0 && words >= 8,
      errorCategories: analysis.issues.map((i) => i.category),
    });

    for (const issue of analysis.issues) {
      if (issue.penalized) {
        await recordError({
          category: issue.category,
          penalized: true,
          conceptId: issue.conceptId ?? activeConcept.id,
          learnerText: freeResponse,
          correctedText: issue.suggestion,
          explanationEn: issue.explanationEn,
          source: 'grammar',
        });
      }
    }

    setFreeFeedback({ issues: analysis.issues, wordCount: words });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setPracticeSubmode('hub')}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Practice</span>
        </button>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter grammar by CEFR">
          {(['ALL', 'A2', 'B1', 'B2', 'C1'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setCefrFilter(lvl)}
              className={`px-3 min-h-[36px] rounded-lg text-xs font-stat border cursor-pointer ${
                cefrFilter === lvl
                  ? 'bg-[var(--accent)] text-white dark:text-[#082026] border-[var(--accent)] font-semibold'
                  : 'bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Taxonomy Rail */}
        <aside className="lg:col-span-4 retoma-card p-3 space-y-1.5">
          <div className="px-2 py-1 text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)]">
            A1–C1 Taxonomy ({filteredConcepts.length} modules)
          </div>
          {filteredConcepts.map((c) => {
            const m = masteryMap.get(c.id);
            const active = activeConcept?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedConceptId(c.id);
                  setFreeResponse('');
                  setFreeFeedback(null);
                }}
                className={`w-full text-left p-3 rounded-xl border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--ink)]'
                    : 'bg-transparent border-transparent hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold leading-snug">{c.title}</span>
                  <span className="font-stat text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] shrink-0">
                    {c.cefr}
                  </span>
                </div>
                <div className="font-stat text-[11px] text-[var(--ink-muted)] mt-1">
                  {m && m.sampleSize > 0
                    ? `Mastery ${Math.round(m.mastery * 100)}% (±${Math.round(m.standardError * 100)}%, n=${m.sampleSize})`
                    : 'Not practiced yet (n=0)'}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Concept Deep-Dive & Drills */}
        {activeConcept && (
          <section className="lg:col-span-8 retoma-card p-5 sm:p-6 space-y-6">
            <div className="space-y-2 border-b border-[var(--border)] pb-4">
              <div className="flex items-center gap-2 text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
                <BookOpen className="w-4 h-4" />
                <span>
                  {activeConcept.category.replace('_', ' ')} · {activeConcept.cefr}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold">{activeConcept.title}</h1>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                {activeConcept.explanation}
              </p>
            </div>

            {/* Examples & Counterexamples */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="retoma-subtle p-4 space-y-2.5">
                <h2 className="text-sm font-semibold text-[var(--accent)] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Accurate Examples</span>
                </h2>
                {activeConcept.examples.map((ex) => (
                  <div key={ex.es} className="text-sm space-y-0.5">
                    <p className="font-medium">{ex.es}</p>
                    <p className="text-xs text-[var(--ink-muted)]">{ex.en}</p>
                  </div>
                ))}
              </div>

              <div className="retoma-subtle p-4 space-y-2.5">
                <h2 className="text-sm font-semibold text-[var(--warn)] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Contrastive Counterexamples</span>
                </h2>
                {activeConcept.counterexamples.map((cx) => (
                  <div key={cx.incorrectEs} className="text-sm space-y-0.5">
                    <p className="line-through text-[var(--danger)] text-xs">{cx.incorrectEs}</p>
                    <p className="font-medium">{cx.correctedEs}</p>
                    <p className="text-xs text-[var(--ink-muted)]">{cx.reasonEn}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Structured Transformation / Cloze / Error-Fix Drills */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Targeted Drills</h2>
              {activeConcept.exercises.map((ex, idx) => {
                const res = drillResults[ex.id];
                return (
                  <div key={ex.id} className="border border-[var(--border)] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-stat text-[var(--ink-muted)]">
                      <span>
                        Drill {idx + 1} · {ex.kind.replace('_', ' ')}
                      </span>
                      <span>{ex.cefr}</span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">{ex.instructionEn}</p>
                    <p className="font-editorial text-lg">{ex.promptEs}</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id={`grammar-drill-input-${ex.id}`}
                        type="text"
                        value={drillAnswers[ex.id] ?? ''}
                        onChange={(e) =>
                          setDrillAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))
                        }
                        placeholder="Type your Spanish response..."
                        className="retoma-input flex-1 text-base"
                      />
                      <button
                        id={`grammar-drill-submit-${ex.id}`}
                        type="button"
                        onClick={() => void handleCheckDrill(ex.id)}
                        className="retoma-btn-primary px-4 py-2 text-sm shrink-0"
                      >
                        Check
                      </button>
                    </div>
                    <SpanishAccentBar
                      onInsert={(ch) =>
                        setDrillAnswers((prev) => ({ ...prev, [ex.id]: (prev[ex.id] ?? '') + ch }))
                      }
                    />
                    <p className="text-xs text-[var(--ink-muted)]">Hint: {ex.hintEn}</p>
                    {res && (
                      <div
                        className={`p-3 rounded-lg text-sm ${
                          res.correct ? 'bg-[var(--accent-soft)]' : 'bg-[var(--warn-soft)]'
                        }`}
                      >
                        {res.message}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Communicative Free-Response Application */}
            <form
              onSubmit={handleAnalyzeFreeResponse}
              className="border-t border-[var(--border)] pt-5 space-y-3"
            >
              <h2 className="text-xl font-semibold">Communicative Application</h2>
              <p className="font-editorial text-lg">{activeConcept.communicativePromptEs}</p>
              <p className="text-xs text-[var(--ink-muted)]">
                {activeConcept.communicativePromptEn}
              </p>
              <textarea
                id="grammar-free-response"
                rows={3}
                value={freeResponse}
                onChange={(e) => setFreeResponse(e.target.value)}
                placeholder="Write 1–3 original sentences applying this structure..."
                className="retoma-input w-full text-base"
              />
              <SpanishAccentBar onInsert={(ch) => setFreeResponse((prev) => prev + ch)} />
              <button
                type="submit"
                disabled={!freeResponse.trim()}
                className="retoma-btn-primary px-5 py-2 text-sm"
              >
                Analyze & Log Production
              </button>

              {freeFeedback && (
                <div className="retoma-subtle p-4 space-y-2 text-sm">
                  <div className="font-medium">
                    Logged ({freeFeedback.wordCount} words).{' '}
                    {freeFeedback.issues.filter((i) => i.penalized).length === 0
                      ? 'No objective grammar errors flagged by the local analyzer.'
                      : `Flagged ${freeFeedback.issues.filter((i) => i.penalized).length} item(s):`}
                  </div>
                  {freeFeedback.issues.map((issue, idx) => (
                    <div key={`${issue.span}-${idx}`} className="text-xs text-[var(--ink-muted)]">
                      <span className="font-stat uppercase text-[var(--accent)] mr-1.5">
                        [{issue.category.replace('_', ' ')}]
                      </span>
                      “{issue.span}”
                      {issue.suggestion ? ` → ${issue.suggestion}` : ''}: {issue.explanationEn}
                    </div>
                  ))}
                </div>
              )}
            </form>
          </section>
        )}
      </div>
    </div>
  );
};
