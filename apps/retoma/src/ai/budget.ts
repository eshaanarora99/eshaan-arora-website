import type { AIProviderKind, AIProviderSettings, AIUsageLogRecord } from '../types/domain';

// Conservative token-to-USD pricing estimates per 1M tokens (local Ollama & disabled = $0)
const PROVIDER_RATES_PER_M: Record<AIProviderKind, { input: number; output: number }> = {
  disabled: { input: 0, output: 0 },
  ollama: { input: 0, output: 0 },
  openai: { input: 0.5, output: 1.5 },
  gemini: { input: 0.35, output: 1.05 },
  custom: { input: 0.5, output: 1.5 },
};

export function estimateTokenCount(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function estimateRequestCostUsd(
  provider: AIProviderKind,
  inputTokens: number,
  outputTokens: number,
): number {
  const rates = PROVIDER_RATES_PER_M[provider] ?? PROVIDER_RATES_PER_M.custom;
  const usd = (inputTokens * rates.input + outputTokens * rates.output) / 1_000_000;
  return Number(usd.toFixed(6));
}

export function currentMonthKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 7);
}

export interface BudgetCheckResult {
  allowed: boolean;
  sessionSpendUsd: number;
  monthlySpendUsd: number;
  projectedCostUsd: number;
  reason?: string;
}

export function checkAIBudget(params: {
  settings: AIProviderSettings;
  usageLogs: AIUsageLogRecord[];
  sessionId: string;
  projectedInputTokens: number;
  projectedOutputTokens?: number;
  now?: Date;
}): BudgetCheckResult {
  const now = params.now ?? new Date();
  const monthKey = currentMonthKey(now);
  const projectedOutput = params.projectedOutputTokens ?? 300;
  const projectedCostUsd = estimateRequestCostUsd(
    params.settings.provider,
    params.projectedInputTokens,
    projectedOutput,
  );

  const sessionSpendUsd = Number(
    params.usageLogs
      .filter((l) => l.sessionId === params.sessionId)
      .reduce((s, l) => s + l.estimatedCostUsd, 0)
      .toFixed(6),
  );

  const monthlySpendUsd = Number(
    params.usageLogs
      .filter((l) => l.monthKey === monthKey)
      .reduce((s, l) => s + l.estimatedCostUsd, 0)
      .toFixed(6),
  );

  if (params.settings.provider === 'disabled' || params.settings.provider === 'ollama') {
    return { allowed: true, sessionSpendUsd, monthlySpendUsd, projectedCostUsd: 0 };
  }

  if (sessionSpendUsd + projectedCostUsd > params.settings.maxSessionUsd) {
    return {
      allowed: false,
      sessionSpendUsd,
      monthlySpendUsd,
      projectedCostUsd,
      reason: `Session AI budget cap ($${params.settings.maxSessionUsd.toFixed(2)}) reached. Falling back to offline deterministic tutor.`,
    };
  }

  if (monthlySpendUsd + projectedCostUsd > params.settings.maxMonthlyUsd) {
    return {
      allowed: false,
      sessionSpendUsd,
      monthlySpendUsd,
      projectedCostUsd,
      reason: `Monthly AI budget cap ($${params.settings.maxMonthlyUsd.toFixed(2)}) reached. Falling back to offline deterministic tutor.`,
    };
  }

  return { allowed: true, sessionSpendUsd, monthlySpendUsd, projectedCostUsd };
}
