import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { AIProviderSettings, ConversationScenario } from '../../src/types/domain';
import { checkAIBudget } from '../../src/ai/budget';
import { executeConversationTurn } from '../../src/ai/conversationEngine';
import {
  AIResponseValidationError,
  validateTutorResponsePayload,
} from '../../src/ai/validator';

const scenarios = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, '../../public/content/conversation-scenarios.json'),
    'utf8',
  ),
) as ConversationScenario[];

describe('Optional AI Validation, Spend Budgets & Failure Fallbacks', () => {
  it('validates structured AI payloads and enforces non-penalty invariant on regional variations', () => {
    const validated = validateTutorResponsePayload(
      JSON.stringify({
        replyEs: '¡Qué interesante punto! ¿Cómo lo aplicarías en tu equipo?',
        feedback: [
          {
            category: 'regional_variation',
            penalized: true, // Even if an LLM wrongly tries to penalize regional Spanish
            span: 'vos tenés',
            explanationEn: 'Rioplatense voseo.',
          },
        ],
      }),
    );

    expect(validated.replyEs).toContain('interesante');
    expect(validated.feedback[0].penalized).toBe(false);

    expect(() => validateTutorResponsePayload('not json at all')).toThrow(
      AIResponseValidationError,
    );
    expect(() => validateTutorResponsePayload({ replyEs: '' })).toThrow(
      AIResponseValidationError,
    );
  });

  it('enforces session and monthly USD spend budgets', () => {
    const settings: AIProviderSettings = {
      provider: 'openai',
      endpointUrl: 'https://proxy.example.com/chat',
      model: 'gpt-4o-mini',
      maxSessionUsd: 0.1,
      maxMonthlyUsd: 1.0,
      allowSessionKeyInMemory: false,
    };

    const overSession = checkAIBudget({
      settings,
      usageLogs: [
        {
          id: 'u1',
          ownerId: 'local-learner',
          timestamp: '2026-12-20T00:00:00.000Z',
          monthKey: '2026-12',
          provider: 'openai',
          model: 'gpt-4o-mini',
          inputTokens: 1000,
          outputTokens: 500,
          estimatedCostUsd: 0.1,
          sessionId: 'conv-1',
        },
      ],
      sessionId: 'conv-1',
      projectedInputTokens: 600,
      now: new Date('2026-12-20T12:00:00.000Z'),
    });

    expect(overSession.allowed).toBe(false);
    expect(overSession.reason).toContain('Session AI budget cap');
  });

  it('degrades gracefully to offline deterministic tutor on HTTP 500, network failure, or malformed JSON', async () => {
    const settings: AIProviderSettings = {
      provider: 'custom',
      endpointUrl: 'https://proxy.example.com/retoma',
      model: 'custom-model',
      maxSessionUsd: 0.5,
      maxMonthlyUsd: 5.0,
      allowSessionKeyInMemory: false,
    };

    const baseReq = {
      scenario: scenarios[0],
      history: [],
      learnerInputEs: 'Muchas gracias para tu ayuda con el análisis.',
      correctionMode: 'balanced' as const,
      dialect: 'es-419' as const,
      inputChannel: 'text' as const,
      turnIndex: 0,
    };

    // Case 1: HTTP 500
    const res500 = await executeConversationTurn({
      req: baseReq,
      settings,
      budgetAllowed: true,
      fetchImpl: async () => new Response('Internal error', { status: 500 }),
    });
    expect(res500.providerUsed).toBe('disabled');
    expect(res500.fallbackNotice).toContain('HTTP 500');
    expect(res500.feedback.some((f) => f.category === 'preposition')).toBe(true);

    // Case 2: Malformed JSON from provider
    const resMalformed = await executeConversationTurn({
      req: baseReq,
      settings,
      budgetAllowed: true,
      fetchImpl: async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: 'broken {json' } }] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    });
    expect(resMalformed.providerUsed).toBe('disabled');
    expect(resMalformed.fallbackNotice).toContain('offline deterministic tutor');

    // Case 3: Network rejection
    const resNet = await executeConversationTurn({
      req: baseReq,
      settings,
      budgetAllowed: true,
      fetchImpl: async () => {
        throw new Error('ECONNREFUSED');
      },
    });
    expect(resNet.providerUsed).toBe('disabled');
    expect(resNet.replyEs.length).toBeGreaterThan(10);
  });
});
