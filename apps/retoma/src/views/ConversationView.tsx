import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  RotateCcw,
  Send,
  Volume2,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type {
  ConversationMessage,
  ConversationRecord,
  CorrectionMode,
} from '../types/domain';
import { checkAIBudget, currentMonthKey, estimateTokenCount } from '../ai/budget';
import {
  executeConversationTurn,
  synthesizeConversationSummary,
} from '../ai/conversationEngine';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import {
  isSpeechRecognitionSupported,
  speakSpanish,
  startSpanishDictation,
  type RecognitionHandle,
} from '../speech/speechService';
import { SpanishAccentBar } from '../components/SpanishAccentBar';

const CORRECTION_MODES: Array<{ id: CorrectionMode; label: string; desc: string }> = [
  { id: 'immersion', label: 'Immersion', desc: 'Protect flow; feedback only in end summary' },
  { id: 'balanced', label: 'Balanced', desc: 'Gentle recast + concise notes on objective slips' },
  { id: 'intensive', label: 'Intensive', desc: 'Detailed inline morphosyntactic & nuance notes' },
];

export const ConversationView: React.FC = () => {
  const {
    repo,
    curriculum,
    profile,
    selectedScenarioId,
    setSelectedScenarioId,
    aiUsageLogs,
    sessionApiKey,
    recordLearningEvent,
    recordError,
    refreshAll,
  } = useRetoma();

  const [correctionMode, setCorrectionMode] = useState<CorrectionMode>('balanced');
  const [inputText, setInputText] = useState('');
  const [inputChannel, setInputChannel] = useState<'text' | 'voice'>('text');
  const [showHints, setShowHints] = useState(false);
  const [sending, setSending] = useState(false);
  const [fallbackBanner, setFallbackBanner] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const [activeConv, setActiveConv] = useState<ConversationRecord | null>(null);
  const micRef = useRef<RecognitionHandle | null>(null);

  const scenarios = curriculum?.scenarios ?? [];
  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === selectedScenarioId) ?? scenarios[0] ?? null,
    [scenarios, selectedScenarioId],
  );

  if (!profile || !activeScenario) return null;

  const currentMessages: ConversationMessage[] = activeConv?.scenarioId === activeScenario.id
    ? activeConv.messages
    : [
        {
          id: 'opening',
          role: 'partner',
          textEs: activeScenario.openingEs,
          translationHintEn: activeScenario.openingEnHint,
          timestamp: new Date().toISOString(),
        },
      ];

  const learnerTurnCount = currentMessages.filter((m) => m.role === 'learner').length;
  const activeSummary = activeConv?.scenarioId === activeScenario.id ? activeConv.summary : undefined;

  const startFreshScenario = (scenarioId: string) => {
    setSelectedScenarioId(scenarioId);
    setActiveConv(null);
    setFallbackBanner(null);
    setInputText('');
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputText.trim();
    if (!cleaned || sending) return;

    setSending(true);
    setFallbackBanner(null);

    const convId =
      activeConv?.scenarioId === activeScenario.id ? activeConv.id : `conv-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const baseMessages: ConversationMessage[] =
      activeConv?.scenarioId === activeScenario.id
        ? activeConv.messages
        : [
            {
              id: `m-open-${Date.now()}`,
              role: 'partner',
              textEs: activeScenario.openingEs,
              translationHintEn: activeScenario.openingEnHint,
              timestamp: nowIso,
            },
          ];

    const localAnalysis = analyzeSpanishText(cleaned, {
      dialect: profile.dialect,
      inputChannel,
    });

    const budget = checkAIBudget({
      settings: profile.aiSettings,
      usageLogs: aiUsageLogs,
      sessionId: convId,
      projectedInputTokens: estimateTokenCount(cleaned) + 450,
    });

    const tutorRes = await executeConversationTurn({
      req: {
        scenario: activeScenario,
        history: baseMessages,
        learnerInputEs: cleaned,
        correctionMode,
        dialect: profile.dialect,
        inputChannel,
        turnIndex: learnerTurnCount,
      },
      settings: profile.aiSettings,
      sessionKey: sessionApiKey || undefined,
      budgetAllowed: budget.allowed,
      budgetReason: budget.reason,
    });

    if (tutorRes.fallbackNotice) {
      setFallbackBanner(tutorRes.fallbackNotice);
    }

    const learnerMsg: ConversationMessage = {
      id: `m-u-${Date.now()}`,
      role: 'learner',
      textEs: cleaned,
      inputChannel,
      timestamp: new Date().toISOString(),
      feedback: tutorRes.feedback,
      recastEs: tutorRes.recastEs,
    };

    const partnerMsg: ConversationMessage = {
      id: `m-p-${Date.now() + 1}`,
      role: 'partner',
      textEs: tutorRes.replyEs,
      translationHintEn: tutorRes.translationHintEn,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...baseMessages, learnerMsg, partnerMsg];
    const nextRecord: ConversationRecord = {
      id: convId,
      ownerId: repo.ownerId,
      scenarioId: activeScenario.id,
      mode: activeScenario.mode,
      correctionMode,
      dialect: profile.dialect,
      startedAt: activeConv?.startedAt ?? nowIso,
      updatedAt: new Date().toISOString(),
      messages: nextMessages,
    };

    if (tutorRes.estimatedCostUsd > 0 || tutorRes.providerUsed !== 'disabled') {
      await repo.appendAIUsage({
        id: `ai-${Date.now()}`,
        ownerId: repo.ownerId,
        timestamp: new Date().toISOString(),
        monthKey: currentMonthKey(),
        provider: tutorRes.providerUsed,
        model: profile.aiSettings.model,
        inputTokens: tutorRes.inputTokens,
        outputTokens: tutorRes.outputTokens,
        estimatedCostUsd: tutorRes.estimatedCostUsd,
        sessionId: convId,
      });
    }

    // Log learning event + any objective errors (never penalize valid regional variants!)
    const score = Math.max(0.35, Number((1 - localAnalysis.objectiveErrorCount * 0.22).toFixed(2)));
    await recordLearningEvent({
      kind: 'conversation_turn',
      skill: inputChannel === 'voice' ? 'speaking' : 'writing',
      receptiveOrProductive: 'productive',
      itemId: `${activeScenario.id}-turn-${learnerTurnCount + 1}`,
      cefr: activeScenario.cefr,
      score,
      correct: localAnalysis.objectiveErrorCount === 0,
      errorCategories: localAnalysis.issues.map((i) => i.category),
    });

    for (const issue of localAnalysis.issues) {
      await recordError({
        category: issue.category,
        penalized: issue.penalized,
        conceptId: issue.conceptId,
        learnerText: cleaned,
        correctedText: issue.suggestion,
        explanationEn: issue.explanationEn,
        source: 'conversation',
      });
    }

    await repo.putConversation(nextRecord);
    setActiveConv(nextRecord);
    setInputText('');
    setInputChannel('text');
    setSending(false);
    await refreshAll();
  };

  const handleFinishAndSummarize = async () => {
    const conv = activeConv;
    if (!conv) return;
    const learnerMsgs = conv.messages.filter((m) => m.role === 'learner');
    const sessionCost = aiUsageLogs
      .filter((l) => l.sessionId === conv.id)
      .reduce((s, l) => s + l.estimatedCostUsd, 0);

    const summary = synthesizeConversationSummary({
      learnerMessages: learnerMsgs,
      dialect: profile.dialect,
      providerUsed: profile.aiSettings.provider,
      estimatedCostUsd: sessionCost,
    });

    const completed: ConversationRecord = {
      ...conv,
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      summary,
    };
    await repo.putConversation(completed);
    setActiveConv(completed);
    await refreshAll();
  };

  const toggleDictation = () => {
    if (isDictating) {
      micRef.current?.stop();
      setIsDictating(false);
      return;
    }
    const handle = startSpanishDictation({
      dialect: profile.dialect,
      onTranscript: (text) => {
        setInputText(text);
        setInputChannel('voice');
      },
      onEnd: () => setIsDictating(false),
      onError: (err) => {
        setIsDictating(false);
        setFallbackBanner(err);
      },
    });
    if (handle) {
      micRef.current = handle;
      setIsDictating(true);
    }
  };

  const currentPromptSuggestions =
    learnerTurnCount === 0
      ? activeScenario.suggestedOpeners
      : activeScenario.turns[Math.min(learnerTurnCount - 1, activeScenario.turns.length - 1)]
          ?.suggestedExpressions ?? [];

  return (
    <div className="space-y-6">
      <header className="pb-2 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
            Conversation Tutor ·{' '}
            {profile.aiSettings.provider === 'disabled'
              ? 'Offline Deterministic Mode ($0.00)'
              : `Optional AI: ${profile.aiSettings.provider}`}
          </p>
          <h1 className="text-3xl font-semibold mt-1">Spontaneous Spanish Dialogue</h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            8 communicative scenarios with flow-preserving feedback. Valid regional Spanish is
            never penalized.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Correction mode">
          {CORRECTION_MODES.map((m) => (
            <button
              key={m.id}
              id={`corr-mode-${m.id}`}
              type="button"
              onClick={() => setCorrectionMode(m.id)}
              title={m.desc}
              aria-pressed={correctionMode === m.id}
              className={`px-3 min-h-[38px] rounded-lg text-xs font-medium border cursor-pointer ${
                correctionMode === m.id
                  ? 'bg-[var(--accent)] text-white dark:text-[#082026] border-[var(--accent)] font-semibold'
                  : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--border)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scenario Picker */}
        <aside className="lg:col-span-4 retoma-card p-3 space-y-1.5">
          <div className="px-2 py-1 text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)]">
            Scenarios ({scenarios.length} modes)
          </div>
          {scenarios.map((s) => {
            const active = activeScenario.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => startFreshScenario(s.id)}
                className={`w-full text-left p-3 rounded-xl border cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'border-transparent hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold leading-snug">{s.title}</span>
                  <span className="font-stat text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] shrink-0">
                    {s.cefr}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 capitalize">
                  {s.mode.replace('_', ' ')} · {s.rolePartner.split('(')[0].trim()}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Chat Thread */}
        <section className="lg:col-span-8 retoma-card p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
            <div>
              <h2 className="text-xl font-semibold">{activeScenario.title}</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">{activeScenario.settingEn}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHints((v) => !v)}
                className="retoma-btn-secondary px-3 py-1.5 text-xs min-h-[36px]"
              >
                {showHints ? 'Hide English hints' : 'Show hints'}
              </button>
              <button
                type="button"
                onClick={() => startFreshScenario(activeScenario.id)}
                className="retoma-btn-secondary px-2.5 py-1.5 text-xs min-h-[36px] inline-flex items-center gap-1"
                title="Restart scenario"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {fallbackBanner && (
            <div className="p-3 rounded-xl bg-[var(--warn-soft)] text-xs text-[var(--ink)]">
              {fallbackBanner}
            </div>
          )}

          {/* Message Stream */}
          <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
            {currentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'learner' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm sm:text-base leading-relaxed ${
                    msg.role === 'learner'
                      ? 'bg-[var(--accent)] text-white dark:text-[#082026]'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink)] border border-[var(--border)]'
                  }`}
                >
                  <p>{msg.textEs}</p>
                  {msg.role === 'partner' && (
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          speakSpanish(msg.textEs, { dialect: profile.dialect, rate: 0.95 })
                        }
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen</span>
                      </button>
                      {showHints && msg.translationHintEn && (
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          · {msg.translationHintEn}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline Feedback (Balanced / Intensive only; Immersion keeps flow clean) */}
                {msg.role === 'learner' && msg.feedback && msg.feedback.length > 0 && (
                  <div className="mt-1.5 max-w-[90%] space-y-1">
                    {msg.feedback.map((f, idx) => (
                      <div
                        key={`${f.span}-${idx}`}
                        className={`text-xs px-3 py-1.5 rounded-lg border ${
                          f.penalized
                            ? 'bg-[var(--warn-soft)] border-[var(--warn)]/30 text-[var(--ink)]'
                            : 'bg-[var(--accent-soft)] border-[var(--accent)]/30 text-[var(--ink)]'
                        }`}
                      >
                        <span className="font-stat uppercase text-[10px] mr-1.5 font-semibold">
                          [{f.category.replace('_', ' ')}
                          {!f.penalized ? ' · no penalty' : ''}]
                        </span>
                        “{f.span}”
                        {f.suggestion ? ` → ${f.suggestion}` : ''} — {f.explanationEn}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Suggested Expressions */}
          {currentPromptSuggestions.length > 0 && !activeSummary && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-stat uppercase text-[var(--ink-muted)]">
                Optional conversation starters (tap to insert)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {currentPromptSuggestions.map((expr) => (
                  <button
                    key={expr}
                    type="button"
                    onClick={() => setInputText(expr)}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--accent-soft)] text-left cursor-pointer"
                  >
                    {expr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Composer */}
          <form onSubmit={handleSend} className="space-y-2.5 pt-2 border-t border-[var(--border)]">
            <div className="flex gap-2">
              <input
                id="conversation-input"
                type="text"
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  setInputChannel('text');
                }}
                placeholder="Escribe tu respuesta en español..."
                className="retoma-input flex-1 text-base"
                disabled={sending}
              />
              <button
                type="button"
                onClick={toggleDictation}
                aria-label="Dictate Spanish reply"
                title={
                  isSpeechRecognitionSupported()
                    ? 'Dictate in Spanish (raw audio never saved)'
                    : 'Voice dictation unavailable in this browser'
                }
                className={`retoma-btn-secondary px-3 flex items-center justify-center ${
                  isDictating ? 'border-[var(--danger)] text-[var(--danger)]' : ''
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                id="conversation-send-btn"
                type="submit"
                disabled={!inputText.trim() || sending}
                className="retoma-btn-primary px-4 inline-flex items-center gap-1.5 text-sm"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
            <SpanishAccentBar
              onInsert={(ch) => {
                setInputText((prev) => prev + ch);
                setInputChannel('text');
              }}
            />

            {learnerTurnCount > 0 && !activeSummary && (
              <div className="flex justify-end">
                <button
                  id="conversation-summarize-btn"
                  type="button"
                  onClick={() => void handleFinishAndSummarize()}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline min-h-[36px] px-2 cursor-pointer"
                >
                  End conversation & generate structured feedback summary →
                </button>
              </div>
            )}
          </form>

          {/* Post-Conversation Structured Feedback Summary */}
          {activeSummary && (
            <div
              id="conversation-summary-card"
              className="retoma-subtle p-4 space-y-3 border-l-4 border-l-[var(--accent)]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-stat uppercase text-[var(--accent)] font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Post-Conversation Synthesis</span>
                </div>
                <span className="font-stat text-[11px] text-[var(--ink-muted)]">
                  Provider: {activeSummary.providerUsed} · Est. cost: $
                  {activeSummary.estimatedCostUsd.toFixed(4)}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <h3 className="font-semibold text-sm mb-1">Strengths</h3>
                  <ul className="space-y-1 text-[var(--ink-muted)]">
                    {activeSummary.strengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-1">Recurring Weaknesses</h3>
                  {activeSummary.recurringWeaknesses.length === 0 ? (
                    <p className="text-[var(--ink-muted)]">None flagged in this dialogue.</p>
                  ) : (
                    <ul className="space-y-1 text-[var(--ink-muted)]">
                      {activeSummary.recurringWeaknesses.map((w) => (
                        <li key={w}>• {w}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-1">Suggested Next Practice</h3>
                  <ul className="space-y-1 text-[var(--ink-muted)]">
                    {activeSummary.suggestedPractice.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
