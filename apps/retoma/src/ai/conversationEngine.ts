import type { AIProviderSettings, ConversationSummary, FeedbackIssue } from '../types/domain';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import { estimateRequestCostUsd, estimateTokenCount } from './budget';
import type { TutorTurnRequest, TutorTurnResponse } from './types';
import { validateTutorResponsePayload } from './validator';

export function buildTutorSystemPrompt(req: TutorTurnRequest): string {
  return [
    'You are a thoughtful adult Spanish conversation partner inside Project Retoma.',
    `Scenario: ${req.scenario.title} (${req.scenario.cefr}). Partner role: ${req.scenario.rolePartner}.`,
    `Preferred variety: ${req.dialect}. NEVER penalize valid regional variants (voseo, vosotros, Mexican/Colombian/Peninsular lexemes) or grammatically valid alternatives.`,
    `Correction mode: ${req.correctionMode}. Protect conversational flow.`,
    'Return ONLY valid JSON matching: {"replyEs": string, "translationHintEn": string, "recastEs"?: string, "feedback": [{"category": "objective_grammar"|"vocabulary"|"preposition"|"conjugation"|"unnatural_expression"|"stylistic_optional"|"regional_variation"|"transcription_possible", "penalized": boolean, "span": string, "suggestion"?: string, "explanationEn": string}]}.',
  ].join('\n');
}

/**
 * Deterministic 100% offline Spanish conversation partner + morphosyntactic coach.
 * Always available with zero API cost or network dependency.
 */
export function runDeterministicOfflineTurn(
  req: TutorTurnRequest,
  fallbackNotice?: string,
): TutorTurnResponse {
  const analysis = analyzeSpanishText(req.learnerInputEs, {
    dialect: req.dialect,
    inputChannel: req.inputChannel,
  });

  const turnIdx = Math.min(req.turnIndex, req.scenario.turns.length);
  const isClosing = req.turnIndex >= req.scenario.turns.length;

  let replyEs: string;
  let translationHintEn: string;

  if (isClosing) {
    replyEs = req.scenario.closingEs;
    translationHintEn = 'Scenario complete. Review the structured summary below or keep practicing freely.';
  } else {
    const nextPrompt = req.scenario.turns[turnIdx];
    const gentleRecastPrefix =
      req.correctionMode === 'balanced' && analysis.recastEs
        ? `Entiendo — dicho de forma más precisa: «${analysis.recastEs}». `
        : '';
    replyEs = `${gentleRecastPrefix}${nextPrompt.partnerEs}`;
    translationHintEn = nextPrompt.partnerEnHint;
  }

  // In immersion mode, preserve conversational flow by deferring feedback details to end-of-session summary
  const visibleFeedback = req.correctionMode === 'immersion' ? [] : analysis.issues;

  return {
    replyEs,
    translationHintEn,
    recastEs: req.correctionMode === 'immersion' ? undefined : analysis.recastEs,
    feedback: visibleFeedback,
    providerUsed: 'disabled',
    estimatedCostUsd: 0,
    inputTokens: 0,
    outputTokens: 0,
    fallbackNotice,
  };
}

/**
 * Invokes an optional configured AI provider (Ollama, OpenAI-compatible proxy, Gemini proxy, or Custom endpoint)
 * with strict timeout, schema validation, and automatic fallback to offline deterministic mode on any failure.
 */
export async function executeConversationTurn(params: {
  req: TutorTurnRequest;
  settings: AIProviderSettings;
  sessionKey?: string;
  budgetAllowed: boolean;
  budgetReason?: string;
  fetchImpl?: typeof fetch;
}): Promise<TutorTurnResponse> {
  const { req, settings, sessionKey, budgetAllowed, budgetReason } = params;
  const fetchFn = params.fetchImpl ?? globalThis.fetch;

  if (settings.provider === 'disabled') {
    return runDeterministicOfflineTurn(req);
  }

  if (!budgetAllowed) {
    return runDeterministicOfflineTurn(req, budgetReason ?? 'AI budget limit reached.');
  }

  if (!settings.endpointUrl || !/^https?:\/\//i.test(settings.endpointUrl.trim())) {
    return runDeterministicOfflineTurn(
      req,
      'Invalid or missing AI endpoint URL. Using offline deterministic tutor.',
    );
  }

  const systemPrompt = buildTutorSystemPrompt(req);
  const messagesPayload = [
    { role: 'system', content: systemPrompt },
    ...req.history.slice(-8).map((m) => ({
      role: m.role === 'partner' ? 'assistant' : 'user',
      content: m.textEs,
    })),
    { role: 'user', content: req.learnerInputEs },
  ];

  const inputTokens = estimateTokenCount(JSON.stringify(messagesPayload));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    let url = settings.endpointUrl.trim().replace(/\/$/, '');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (sessionKey && settings.allowSessionKeyInMemory) {
      headers.Authorization = `Bearer ${sessionKey}`;
    }

    let body: unknown;
    if (settings.provider === 'ollama') {
      if (!url.endsWith('/api/chat')) url = `${url}/api/chat`;
      body = {
        model: settings.model || 'llama3.1:8b',
        messages: messagesPayload,
        stream: false,
        format: 'json',
      };
    } else if (settings.provider === 'gemini') {
      // Expects user-controlled Gemini proxy or standard generateContent endpoint
      body = {
        model: settings.model || 'gemini-2.5-flash',
        contents: messagesPayload,
        responseMimeType: 'application/json',
      };
    } else {
      // OpenAI or Custom OpenAI-compatible endpoint/proxy
      if (settings.provider === 'openai' && !url.endsWith('/chat/completions')) {
        url = `${url}/chat/completions`;
      }
      body = {
        model: settings.model || 'gpt-4o-mini',
        messages: messagesPayload,
        temperature: 0.4,
        response_format: { type: 'json_object' },
      };
    }

    const res = await fetchFn(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      return runDeterministicOfflineTurn(
        req,
        `AI endpoint returned HTTP ${res.status}. Switched seamlessly to offline deterministic tutor.`,
      );
    }

    const json = (await res.json()) as Record<string, unknown>;
    const rawContent = extractProviderMessageContent(settings.provider, json);
    const validated = validateTutorResponsePayload(rawContent);
    const outputTokens = estimateTokenCount(JSON.stringify(validated));
    const estimatedCostUsd = estimateRequestCostUsd(settings.provider, inputTokens, outputTokens);

    return {
      replyEs: validated.replyEs,
      translationHintEn: validated.translationHintEn,
      recastEs: req.correctionMode === 'immersion' ? undefined : validated.recastEs,
      feedback: req.correctionMode === 'immersion' ? [] : validated.feedback,
      providerUsed: settings.provider,
      estimatedCostUsd,
      inputTokens,
      outputTokens,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network or validation error';
    return runDeterministicOfflineTurn(
      req,
      `Optional AI provider unavailable (${msg}). Continued with offline deterministic tutor.`,
    );
  } finally {
    clearTimeout(timeout);
  }
}

function extractProviderMessageContent(provider: AIProviderSettings['provider'], json: Record<string, unknown>): unknown {
  if (typeof json.replyEs === 'string') return json;
  if (provider === 'ollama') {
    const message = json.message as Record<string, unknown> | undefined;
    if (message && typeof message.content === 'string') return message.content;
  }
  const choices = json.choices as Array<{ message?: { content?: string } }> | undefined;
  if (Array.isArray(choices) && choices[0]?.message?.content) {
    return choices[0].message.content;
  }
  const candidates = json.candidates as Array<{ content?: { parts?: Array<{ text?: string }> } }> | undefined;
  if (Array.isArray(candidates) && candidates[0]?.content?.parts?.[0]?.text) {
    return candidates[0].content.parts[0].text;
  }
  return json;
}

export function synthesizeConversationSummary(params: {
  learnerMessages: Array<{ textEs: string; inputChannel?: 'text' | 'voice' }>;
  dialect: TutorTurnRequest['dialect'];
  providerUsed: AIProviderSettings['provider'];
  estimatedCostUsd: number;
}): ConversationSummary {
  const allIssues: FeedbackIssue[] = [];
  let totalWords = 0;

  for (const msg of params.learnerMessages) {
    totalWords += msg.textEs.trim().split(/\s+/).filter(Boolean).length;
    const analysis = analyzeSpanishText(msg.textEs, {
      dialect: params.dialect,
      inputChannel: msg.inputChannel ?? 'text',
    });
    allIssues.push(...analysis.issues);
  }

  const penalized = allIssues.filter((i) => i.penalized);
  const regional = allIssues.filter((i) => i.category === 'regional_variation');

  const strengths: string[] = [];
  if (totalWords >= 30) {
    strengths.push(`Sustained spontaneous Spanish output (${totalWords} words across ${params.learnerMessages.length} turns).`);
  } else {
    strengths.push(`Completed ${params.learnerMessages.length} communicative turn(s) in Spanish.`);
  }
  if (penalized.length === 0 && params.learnerMessages.length > 0) {
    strengths.push('No objective morphosyntactic errors detected across your responses.');
  }
  if (regional.length > 0) {
    strengths.push(`Used authentic regional Spanish (${regional.map((r) => r.span).join(', ')}) — recognized without penalty.`);
  }

  const byCategory = new Map<string, number>();
  for (const err of penalized) {
    byCategory.set(err.category, (byCategory.get(err.category) ?? 0) + 1);
  }

  const recurringWeaknesses = Array.from(byCategory.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([cat, count]) => `${cat.replace('_', ' ')} (${count} occurrence${count > 1 ? 's' : ''})`);

  const suggestedPractice: string[] = [];
  const conceptIds = new Set(penalized.map((p) => p.conceptId).filter(Boolean) as string[]);
  if (conceptIds.size > 0) {
    suggestedPractice.push(`Open Grammar Lab modules: ${Array.from(conceptIds).join(', ')}.`);
  }
  if (totalWords < 25) {
    suggestedPractice.push('Try extending replies to 2–3 connected clauses using "sin embargo", "aunque", or "porque".');
  }
  if (suggestedPractice.length === 0) {
    suggestedPractice.push('Step up to a C1 debate or academic scenario, or switch to Balanced/Intensive mode to refine nuance.');
  }

  return {
    strengths,
    recurringWeaknesses,
    suggestedPractice,
    objectiveErrorCount: penalized.length,
    regionalVariantCount: regional.length,
    providerUsed: params.providerUsed,
    estimatedCostUsd: Number(params.estimatedCostUsd.toFixed(6)),
  };
}
