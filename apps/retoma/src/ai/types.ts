import type {
  AIProviderKind,
  AIProviderSettings,
  ConversationMessage,
  ConversationScenario,
  CorrectionMode,
  DialectPreference,
  FeedbackIssue,
} from '../types/domain';

export interface TutorTurnRequest {
  scenario: ConversationScenario;
  history: ConversationMessage[];
  learnerInputEs: string;
  correctionMode: CorrectionMode;
  dialect: DialectPreference;
  inputChannel: 'text' | 'voice';
  turnIndex: number;
}

export interface TutorTurnResponse {
  replyEs: string;
  translationHintEn?: string;
  recastEs?: string;
  feedback: FeedbackIssue[];
  providerUsed: AIProviderKind;
  estimatedCostUsd: number;
  inputTokens: number;
  outputTokens: number;
  fallbackNotice?: string;
}

export interface AIProviderAdapter {
  readonly kind: AIProviderKind;
  generateTurn(
    req: TutorTurnRequest,
    settings: AIProviderSettings,
    sessionKey?: string,
    fetchImpl?: typeof fetch,
  ): Promise<TutorTurnResponse>;
}
