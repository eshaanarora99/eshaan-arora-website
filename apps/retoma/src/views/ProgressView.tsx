import React, { useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Database,
  Download,
  RefreshCw,
  Shield,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { AIProviderKind, CefrLevel, DialectPreference, TopicDomain } from '../types/domain';
import { summarizeReceptiveVsProductive } from '../engine/learnerModel';

const DIALECTS: Array<{ id: DialectPreference; label: string }> = [
  { id: 'es-419', label: 'Broad Latin American (es-419, default)' },
  { id: 'es-MX', label: 'Mexico (es-MX)' },
  { id: 'es-CO', label: 'Colombia / Andean (es-CO)' },
  { id: 'es-AR', label: 'Rioplatense / Argentina (es-AR)' },
  { id: 'es-ES', label: 'European / Spain (es-ES)' },
];

const ALL_TOPICS: Array<{ id: TopicDomain; label: string }> = [
  { id: 'astronomy', label: 'Astronomy & Astrophysics' },
  { id: 'economics', label: 'Economics & Finance' },
  { id: 'technology_ai', label: 'Technology & AI' },
  { id: 'business_strategy', label: 'Business Strategy' },
  { id: 'history_politics', label: 'History & Politics' },
  { id: 'scifi_fantasy', label: 'Sci-Fi & Fantasy' },
  { id: 'travel_daily', label: 'Travel & Daily Life' },
  { id: 'urban_housing', label: 'Urban Development & Housing' },
  { id: 'automobiles', label: 'Automobiles' },
  { id: 'math_statistics', label: 'Mathematics & Statistics' },
];

export const ProgressView: React.FC = () => {
  const {
    repo,
    profile,
    analytics,
    skillEstimates,
    errors,
    aiUsageLogs,
    sessionApiKey,
    setSessionApiKey,
    updateProfile,
    recomputeFromRawEvents,
    refreshAll,
    setActiveTab,
    setPracticeSubmode,
  } = useRetoma();

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!profile || !analytics) return null;

  const recVsProd = summarizeReceptiveVsProductive(skillEstimates);
  const practicedGrammar = analytics.grammarChartData.filter((g) => g.sampleSize > 0);
  const totalAISpendUsd = aiUsageLogs.reduce((s, l) => s + l.estimatedCostUsd, 0);

  const handleExportBackup = async () => {
    const envelope = await repo.exportBackup();
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `retoma-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusNotice(
      `Exported validated backup (${envelope.data.learningEvents.length} events, ${envelope.data.vocabCards.length} cards, checksum ${envelope.checksum}).`,
    );
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await repo.restoreBackup(parsed);
      await refreshAll();
      setStatusNotice(
        `Restored backup cleanly (${res.restoredEvents} learning events, ${res.restoredCards} FSRS cards).`,
      );
    } catch (err) {
      setStatusNotice(
        `Import rejected: ${err instanceof Error ? err.message : 'Invalid backup file'}`,
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteAll = async () => {
    await repo.deleteAllData();
    setSessionApiKey('');
    setConfirmDelete(false);
    await refreshAll();
    setStatusNotice('All local learner data has been permanently deleted from IndexedDB.');
  };

  const toggleInterest = (topic: TopicDomain) => {
    const has = profile.interests.includes(topic);
    const next = has
      ? profile.interests.filter((t) => t !== topic)
      : [...profile.interests, topic];
    if (next.length === 0) return;
    void updateProfile({ interests: next });
  };

  return (
    <div className="space-y-6">
      <header className="pb-2 border-b border-[var(--border)]">
        <p className="text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
          Evidence-Based Analytics · Real IndexedDB Records Only
        </p>
        <h1 className="text-3xl font-semibold mt-1">Progress & Settings</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Every chart and estimate below reflects actual recorded events (
          <span className="font-stat">n={analytics.totalEvents}</span>) with explicit sample sizes
          and uncertainty. Insufficient evidence is never presented as mastery.
        </p>
      </header>

      {statusNotice && (
        <div
          id="progress-status-notice"
          className="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-sm"
        >
          {statusNotice}
        </div>
      )}

      {/* Key Empirical Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="retoma-card p-4">
          <div className="text-xs text-[var(--ink-muted)]">Vocab (Receptive / Prod.)</div>
          <div className="font-stat text-2xl font-semibold mt-1">
            {analytics.vocabStats.receptiveActiveCount} / {analytics.vocabStats.productiveActiveCount}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
            Active lexemes · {analytics.vocabStats.matureCards} mature (≥21d)
          </div>
        </div>
        <div className="retoma-card p-4">
          <div className="text-xs text-[var(--ink-muted)]">Mean FSRS Retrievability</div>
          <div className="font-stat text-2xl font-semibold mt-1">
            {analytics.vocabStats.avgRetrievabilityPct !== null
              ? `${analytics.vocabStats.avgRetrievabilityPct}%`
              : '—'}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
            {analytics.vocabStats.dueNow} card(s) currently due
          </div>
        </div>
        <div className="retoma-card p-4">
          <div className="text-xs text-[var(--ink-muted)]">Delayed Recall (≥24h)</div>
          <div className="font-stat text-2xl font-semibold mt-1">
            {analytics.delayedRecallStats.accuracyPct !== null
              ? `${analytics.delayedRecallStats.accuracyPct}%`
              : '—'}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
            n={analytics.delayedRecallStats.sampleSize} delayed reviews
          </div>
        </div>
        <div className="retoma-card p-4">
          <div className="text-xs text-[var(--ink-muted)]">Post-Inactivity Retention</div>
          <div className="font-stat text-2xl font-semibold mt-1">
            {analytics.postInactivityStats.avgRetainedPct !== null
              ? `${analytics.postInactivityStats.avgRetainedPct}%`
              : '—'}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
            {analytics.postInactivityStats.gapsRecorded} recovery gap(s) logged
          </div>
        </div>
      </section>

      {/* Skill-Specific Informal CEFR Estimates */}
      <section className="retoma-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold">
              Skill-Specific Proficiency Estimates (Bayesian Rasch v2.0)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Receptive:{' '}
              <strong>{recVsProd.receptiveN > 0 ? recVsProd.receptiveCefr : '—'}</strong> (n=
              {recVsProd.receptiveN}) vs. Productive:{' '}
              <strong>{recVsProd.productiveN > 0 ? recVsProd.productiveCefr : '—'}</strong> (n=
              {recVsProd.productiveN}). Dichotomous verified outcomes only (repeated items &amp;
              same-session clusters down-weighted; inactivity decay separates current accessibility
              from historical baseline). Provisional thresholds — not formal CEFR certification.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await recomputeFromRawEvents();
              setStatusNotice('Recomputed all skill estimates and grammar mastery from immutable raw learning events.');
            }}
            className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Recompute from Raw Events</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs font-stat uppercase text-[var(--ink-muted)]">
                <th className="py-2 pr-3">Skill</th>
                <th className="py-2 pr-3">Modality</th>
                <th className="py-2 pr-3">Current Band</th>
                <th className="py-2 pr-3">Current θ (95% CI)</th>
                <th className="py-2 pr-3">Historical θ</th>
                <th className="py-2 pr-3">Verif. (Uniq) / Self / Lim.</th>
                <th className="py-2 pr-3">Post. SD</th>
                <th className="py-2">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {skillEstimates.map((s) => (
                <tr key={s.skill}>
                  <td className="py-2.5 pr-3 font-medium capitalize">
                    {s.skill.replace('_', ' ')}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-[var(--ink-muted)] capitalize">
                    {s.receptiveOrProductive}
                  </td>
                  <td className="py-2.5 pr-3 font-stat font-semibold text-[var(--accent)]">
                    {s.verifiedSampleSize > 0 ? s.cefrBand : '—'}
                    {s.inactivityDecayApplied && (
                      <span
                        title={`Inactivity decay applied (${s.daysSinceLastVerified}d since last verified item); historical band: ${s.historicalCefrBand}`}
                        className="ml-1 text-[10px] font-normal px-1.5 py-0.5 rounded bg-[var(--warning)]/15 text-[var(--warning)]"
                      >
                        rust
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 font-stat text-xs">
                    {s.verifiedSampleSize > 0 ? `${s.theta.toFixed(2)} [${s.ciLow}, ${s.ciHigh}]` : '—'}
                  </td>
                  <td className="py-2.5 pr-3 font-stat text-xs text-[var(--ink-muted)]">
                    {s.verifiedSampleSize > 0
                      ? `${s.historicalTheta.toFixed(2)} (${s.historicalCefrBand})`
                      : '—'}
                  </td>
                  <td className="py-2.5 pr-3 font-stat text-xs">
                    {s.verifiedSampleSize} ({s.uniqueItemCount}) / {s.selfRatedCount} /{' '}
                    {s.limitedSampleSize}
                  </td>
                  <td className="py-2.5 pr-3 font-stat text-xs">±{s.standardError.toFixed(2)}</td>
                  <td className="py-2.5 text-xs capitalize">{s.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] font-stat text-[var(--ink-muted)]">
          Model version: {skillEstimates[0]?.modelVersion ?? 'rasch-1pl-v2.0'} · Offline open-ended
          writing/speaking and FSRS self-ratings are tracked separately and never inflate verified θ.
        </p>
      </section>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Empirical Retention Over Time */}
        <section className="retoma-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Empirical Accuracy Over Time</h2>
          {analytics.retentionSeries.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)] py-10 text-center">
              Complete a diagnostic item, vocabulary review, or drill to plot empirical retention.
            </p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.retentionSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="dayLabel" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="empiricalAccuracyPct"
                    name="Accuracy %"
                    stroke="var(--accent)"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Grammar Performance by Concept */}
        <section className="retoma-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Grammar Performance (Practiced Modules)</h2>
          {practicedGrammar.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)] py-10 text-center">
              No grammar drills logged yet (n=0). Practice a concept in Grammar Lab to track mastery.
            </p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={practicedGrammar}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="shortTitle" tick={{ fontSize: 10, fill: 'var(--ink-muted)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} />
                  <Tooltip />
                  <Bar dataKey="masteryPct" name="Mastery %" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Recurring Errors & Modality Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="retoma-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Persistent Error History ({errors.length})</h2>
          {analytics.errorBreakdown.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No errors logged yet. Objective slips and regional notes from grammar drills and
              conversations appear here.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)] text-sm">
              {analytics.errorBreakdown.map((item) => (
                <li key={item.category} className="py-2 flex items-center justify-between gap-2">
                  <span>
                    {item.label}{' '}
                    {!item.penalized && (
                      <span className="text-[11px] text-[var(--accent)]">(unpenalized)</span>
                    )}
                  </span>
                  <span className="font-stat text-xs px-2 py-0.5 rounded bg-[var(--surface-subtle)]">
                    {item.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="retoma-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Practice Distribution by Modality</h2>
          {analytics.modalityDistribution.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No practice events logged yet.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)] text-sm">
              {analytics.modalityDistribution.map((m) => (
                <li key={m.modality} className="py-2 flex items-center justify-between gap-2">
                  <span className="capitalize">{m.modality}</span>
                  <span className="font-stat text-xs text-[var(--ink-muted)]">
                    n={m.events} · {m.accuracyPct}% acc
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Learner Preferences & Rust Simulation */}
      <section className="retoma-card p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="text-xl font-semibold">Learner Preferences & Personalization</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="dialect-select" className="text-xs font-stat uppercase text-[var(--ink-muted)]">
              Preferred Spanish Variety
            </label>
            <select
              id="dialect-select"
              value={profile.dialect}
              onChange={(e) => void updateProfile({ dialect: e.target.value as DialectPreference })}
              className="retoma-input w-full text-sm"
            >
              {DIALECTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="target-cefr-select" className="text-xs font-stat uppercase text-[var(--ink-muted)]">
              Target Goal
            </label>
            <select
              id="target-cefr-select"
              value={profile.targetCefr}
              onChange={(e) => void updateProfile({ targetCefr: e.target.value as CefrLevel })}
              className="retoma-input w-full text-sm"
            >
              <option value="B1">Consolidate B1</option>
              <option value="B2">Reach B2 (Upper Intermediate)</option>
              <option value="C1">Advance toward C1</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-stat uppercase text-[var(--ink-muted)]">
            Personal Interest Domains (shapes daily sessions & reading recommendations)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALL_TOPICS.map((t) => {
              const active = profile.interests.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleInterest(t.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-full text-xs border cursor-pointer min-h-[36px] ${
                    active
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="retoma-subtle p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[var(--ink-muted)]">
            <strong className="text-[var(--ink)]">Test Rust Recovery Mode:</strong> Simulate returning
            after a 14-day break without altering your real progress or FSRS history.
          </div>
          <button
            id="simulate-inactivity-btn"
            type="button"
            onClick={async () => {
              await updateProfile({ simulatedDaysInactive: 14 });
              setActiveTab('today');
            }}
            className="retoma-btn-secondary px-3.5 py-2 text-xs shrink-0"
          >
            Simulate 14-Day Break →
          </button>
        </div>
      </section>

      {/* Optional AI Provider Settings & Cost Guardrails */}
      <section className="retoma-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-xl font-semibold">Optional AI Extension (Disabled by Default)</h2>
          </div>
          <span className="font-stat text-xs text-[var(--ink-muted)]">
            Logged spend: ${totalAISpendUsd.toFixed(4)}
          </span>
        </div>
        <p className="text-xs text-[var(--ink-muted)]">
          Retoma works 100% offline with AI disabled. If you opt in, prefer local Ollama or your
          own server-side proxy so provider API keys are never exposed in client code.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label htmlFor="ai-provider-select" className="text-xs font-stat uppercase text-[var(--ink-muted)]">
              Provider
            </label>
            <select
              id="ai-provider-select"
              value={profile.aiSettings.provider}
              onChange={(e) =>
                void updateProfile({
                  aiSettings: {
                    ...profile.aiSettings,
                    provider: e.target.value as AIProviderKind,
                  },
                })
              }
              className="retoma-input w-full text-sm"
            >
              <option value="disabled">Disabled (100% Offline, $0)</option>
              <option value="ollama">Ollama (Local, $0)</option>
              <option value="openai">OpenAI / Compatible Proxy</option>
              <option value="gemini">Gemini / Compatible Proxy</option>
              <option value="custom">Custom Compatible Endpoint</option>
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="ai-endpoint-input" className="text-xs font-stat uppercase text-[var(--ink-muted)]">
              Endpoint URL
            </label>
            <input
              id="ai-endpoint-input"
              type="url"
              value={profile.aiSettings.endpointUrl}
              onChange={(e) =>
                void updateProfile({
                  aiSettings: { ...profile.aiSettings, endpointUrl: e.target.value },
                })
              }
              className="retoma-input w-full text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="ai-model-input" className="text-xs font-stat uppercase text-[var(--ink-muted)]">
              Model Name
            </label>
            <input
              id="ai-model-input"
              type="text"
              value={profile.aiSettings.model}
              onChange={(e) =>
                void updateProfile({
                  aiSettings: { ...profile.aiSettings, model: e.target.value },
                })
              }
              className="retoma-input w-full text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="ai-session-cap" className="text-xs font-stat uppercase text-[var(--ink-muted)]">
              Max Session Budget (USD)
            </label>
            <input
              id="ai-session-cap"
              type="number"
              min="0"
              step="0.05"
              value={profile.aiSettings.maxSessionUsd}
              onChange={(e) =>
                void updateProfile({
                  aiSettings: {
                    ...profile.aiSettings,
                    maxSessionUsd: Math.max(0, Number(e.target.value) || 0),
                  },
                })
              }
              className="retoma-input w-full text-sm font-stat"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="ai-monthly-cap" className="text-xs font-stat uppercase text-[var(--ink-muted)]">
              Max Monthly Budget (USD)
            </label>
            <input
              id="ai-monthly-cap"
              type="number"
              min="0"
              step="0.5"
              value={profile.aiSettings.maxMonthlyUsd}
              onChange={(e) =>
                void updateProfile({
                  aiSettings: {
                    ...profile.aiSettings,
                    maxMonthlyUsd: Math.max(0, Number(e.target.value) || 0),
                  },
                })
              }
              className="retoma-input w-full text-sm font-stat"
            />
          </div>
        </div>

        {profile.aiSettings.provider !== 'disabled' && profile.aiSettings.provider !== 'ollama' && (
          <div className="retoma-subtle p-3.5 space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.aiSettings.allowSessionKeyInMemory}
                onChange={(e) => {
                  const checked = e.target.checked;
                  if (!checked) setSessionApiKey('');
                  void updateProfile({
                    aiSettings: { ...profile.aiSettings, allowSessionKeyInMemory: checked },
                  });
                }}
                className="w-4 h-4 accent-[var(--accent)]"
              />
              <span>
                Use a volatile in-memory Bearer token for a personal proxy (never saved to IndexedDB
                or exported backups)
              </span>
            </label>
            {profile.aiSettings.allowSessionKeyInMemory && (
              <input
                type="password"
                value={sessionApiKey}
                onChange={(e) => setSessionApiKey(e.target.value)}
                placeholder="Volatile proxy token (cleared on tab close)"
                className="retoma-input w-full text-xs"
              />
            )}
          </div>
        )}
      </section>

      {/* Local Data Ownership: Export, Restore, Delete */}
      <section className="retoma-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[var(--accent)]" />
          <h2 className="text-xl font-semibold">Local Data Backup, Restoration & Deletion</h2>
        </div>
        <p className="text-xs text-[var(--ink-muted)]">
          All state lives in IndexedDB (<span className="font-stat">RetomaDB</span>). Export a
          checksummed JSON snapshot anytime to move between iPhone, MacBook, and Windows desktop.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            id="export-backup-btn"
            type="button"
            onClick={() => void handleExportBackup()}
            className="retoma-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          <button
            id="import-backup-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="retoma-btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>Restore from JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              setActiveTab('practice');
              setPracticeSubmode('diagnostic');
            }}
            className="retoma-btn-secondary px-4 py-2 text-xs"
          >
            Re-run Diagnostic
          </button>

          {!confirmDelete ? (
            <button
              id="delete-data-btn"
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="retoma-btn-secondary px-4 py-2 text-xs text-[var(--danger)] border-[var(--danger)]/40 inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete All Local Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="confirm-delete-data-btn"
                type="button"
                onClick={() => void handleDeleteAll()}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Permanent Wipe
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="retoma-btn-secondary px-3 py-2 text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
