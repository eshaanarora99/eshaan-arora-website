export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type DialectPreference = 'es-419' | 'es-MX' | 'es-AR' | 'es-CO' | 'es-ES';

export type EnergyMode = 'low' | 'normal' | 'intensive';

export type SessionDurationOption = 3 | 5 | 10 | 15 | 20 | 30 | 0; // 0 = unrestricted

export type SkillDomain =
  | 'reading'
  | 'listening'
  | 'vocab_recognition'
  | 'vocab_production'
  | 'grammar'
  | 'writing'
  | 'speaking';

export type VocabFacet = 'recognition' | 'recall' | 'production' | 'listening';

export type ErrorCategory =
  | 'objective_grammar'
  | 'vocabulary'
  | 'preposition'
  | 'conjugation'
  | 'unnatural_expression'
  | 'stylistic_optional'
  | 'regional_variation'
  | 'transcription_possible';

export type CorrectionMode = 'immersion' | 'balanced' | 'intensive';

export type ConversationMode =
  | 'open_ended'
  | 'role_play'
  | 'professional'
  | 'debate'
  | 'storytelling'
  | 'travel'
  | 'academic'
  | 'everyday';

export type GrammarCategory =
  | 'verb_conjugations'
  | 'indicative_subjunctive'
  | 'preterite_imperfect'
  | 'ser_estar'
  | 'por_para'
  | 'object_pronouns'
  | 'reflexive_constructions'
  | 'conditional_sentences'
  | 'compound_tenses'
  | 'prepositions'
  | 'agreement'
  | 'relative_clauses'
  | 'idiomatic_constructions';

export type TopicDomain =
  | 'astronomy'
  | 'economics'
  | 'technology_ai'
  | 'business_strategy'
  | 'history_politics'
  | 'scifi_fantasy'
  | 'travel_daily'
  | 'urban_housing'
  | 'automobiles'
  | 'math_statistics';

export type ContentProvenance =
  | 'curated_original'
  | 'sourced_reference'
  | 'user_imported'
  | 'ai_generated';

export type AIProviderKind = 'disabled' | 'ollama' | 'openai' | 'gemini' | 'custom';

export type GradingStrategy =
  | 'exact_choice'
  | 'exact_lexical'
  | 'conjugation_target'
  | 'ordered_multi_blank'
  | 'sentence_transformation';

export type LearningEvidenceType =
  | 'verified_response'
  | 'self_rated_fsrs'
  | 'limited_heuristic'
  | 'activity_completion';

export interface GradingSpec {
  strategy: GradingStrategy;
  expectedAnswer: string;
  acceptedAnswers?: string[];
  expectedBlanks?: string[][]; // Each blank slot lists explicit accepted strings in order
  requiredTargets?: string[]; // Exact contiguous Spanish substrings/phrases that MUST appear
  forbiddenTargets?: string[]; // Known incorrect targets that MUST trigger rejection
  preservePolarity?: boolean; // Whether negation presence/absence must match target
  accentSensitive?: boolean; // Whether missing diacritics reduce correctness (contrastive tenses)
}

export interface AIProviderSettings {
  provider: AIProviderKind;
  endpointUrl: string;
  model: string;
  maxSessionUsd: number;
  maxMonthlyUsd: number;
  allowSessionKeyInMemory: boolean;
}

export interface LearnerProfile {
  id: string; // ownerId
  displayName: string;
  nativeLanguage: string;
  otherLanguages: string[];
  targetCefr: CefrLevel;
  dialect: DialectPreference;
  interests: TopicDomain[];
  defaultDurationMinutes: SessionDurationOption;
  defaultEnergy: EnergyMode;
  inactivityThresholdDays: number;
  theme: 'light' | 'dark' | 'system';
  diagnosticCompletedAt?: string;
  lastActiveAt: string;
  simulatedDaysInactive?: number;
  aiSettings: AIProviderSettings;
  createdAt: string;
  updatedAt: string;
}

export interface Lexeme {
  id: string;
  lemma: string;
  normalizedLemma: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb' | 'expression';
  gender: 'm' | 'f' | 'n/a';
  cefr: CefrLevel;
  topics: TopicDomain[];
  english: string;
  inflectedForms: string[];
  exampleEs: string;
  exampleEn: string;
  examples?: Array<{ es: string; en: string }>; // 3 contextual example sentences per lemma (1,500 total)
  clozePromptEs: string;
  clozeAnswer: string;
  acceptedAnswers: string[];
  collocations: string[];
  register: 'neutral' | 'formal' | 'colloquial' | 'technical';
  regionalNotes?: string;
  source?: 'curriculum' | 'reading' | 'conversation' | 'user_import';
}

export interface LicensedAudioAsset {
  url: string;
  codec: 'audio/ogg; codecs=opus' | 'audio/mpeg';
  durationSeconds: number;
  speakerRegion: DialectPreference;
  sourceName: 'Mozilla Common Voice' | 'Lingua Libre' | 'LibriVox';
  license: 'CC0-1.0' | 'CC-BY-SA-4.0' | 'Public-Domain-US';
  attribution: string;
  sourceUrl: string;
}

export interface ListeningActivity {
  id: string;
  title: string;
  format:
    | 'announcement'
    | 'voicemail'
    | 'dialogue'
    | 'podcast_brief'
    | 'lecture_excerpt'
    | 'news_summary'
    | 'interview'
    | 'monologue';
  cefr: CefrLevel;
  dialect: DialectPreference;
  topics: TopicDomain[];
  provenance: ContentProvenance;
  provenanceNote: string;
  audioAsset?: LicensedAudioAsset;
  scriptEs: string;
  translationEn: string;
  shadowingSegmentsEs: string[];
  dictationTargetEs: string;
  comprehensionQuestionEs: string;
  optionsEs: string[];
  expectedAnswerEs: string;
  explanationEn: string;
  oralSummaryPromptEs: string;
  oralSummaryPromptEn: string;
}

export interface GrammarExercise {
  id: string;
  conceptId: string;
  cefr: CefrLevel;
  kind: 'transformation' | 'cloze' | 'error_fix' | 'free_response';
  gradingStrategy: GradingStrategy;
  promptEs: string;
  instructionEn: string;
  expectedAnswer: string;
  acceptedAnswers: string[];
  expectedBlanks?: string[][];
  requiredTargets?: string[];
  forbiddenTargets?: string[];
  preservePolarity?: boolean;
  accentSensitive?: boolean;
  hintEn: string;
  explanationEn: string;
  targetKeywords?: string[];
}

export interface GrammarConcept {
  id: string;
  category: GrammarCategory;
  title: string;
  cefr: CefrLevel;
  summary: string;
  explanation: string;
  examples: Array<{ es: string; en: string; note?: string }>;
  counterexamples: Array<{ incorrectEs: string; correctedEs: string; reasonEn: string }>;
  communicativePromptEs: string;
  communicativePromptEn: string;
  exercises: GrammarExercise[];
}

export interface PassageSentence {
  id: string;
  es: string;
  en: string;
}

export interface PassageGlossaryItem {
  surface: string;
  lemma: string;
  lexemeId?: string;
  gender: 'm' | 'f' | 'n/a';
  english: string;
  note?: string;
}

export interface PassageQuestion {
  id: string;
  questionEs: string;
  optionsEs?: string[];
  expectedAnswerEs: string;
  acceptedKeywords: string[];
  explanationEn: string;
  kind: 'open' | 'choice';
}

export interface ReadingPassage {
  id: string;
  title: string;
  subtitle: string;
  cefr: CefrLevel;
  lengthBand: 'short' | 'medium' | 'long';
  wordCount: number;
  topics: TopicDomain[];
  provenance: ContentProvenance;
  provenanceNote: string;
  sentences: PassageSentence[];
  glossary: PassageGlossaryItem[];
  questions: PassageQuestion[];
  summaryPromptEs: string;
  summaryPromptEn: string;
  keySummaryTerms: string[];
}

export interface DiagnosticItem {
  id: string;
  isAssessmentOnly: true;
  skill: SkillDomain;
  receptiveOrProductive: 'receptive' | 'productive';
  cefr: CefrLevel;
  difficulty: number; // Provisional Rasch difficulty parameter b_i (-2.0 to +2.0; 0.0 = B1)
  gradingStrategy?: GradingStrategy;
  promptEs: string;
  instructionEn: string;
  audioTextEs?: string;
  options?: string[];
  expectedAnswer: string;
  acceptedAnswers: string[];
  requiredKeywords?: string[];
  minWords?: number;
  minUniqueWords?: number;
  conceptId?: string;
  explanationEn: string;
}

export interface ConversationTurnPrompt {
  partnerEs: string;
  partnerEnHint: string;
  focusGoalEn: string;
  suggestedExpressions: string[];
}

export interface ConversationScenario {
  id: string;
  mode: ConversationMode;
  title: string;
  cefr: CefrLevel;
  topics: TopicDomain[];
  settingEs: string;
  settingEn: string;
  rolePartner: string;
  roleLearner: string;
  openingEs: string;
  openingEnHint: string;
  suggestedOpeners: string[];
  turns: ConversationTurnPrompt[];
  closingEs: string;
}

export interface BenchmarkCase {
  id: string;
  promptEn: string;
  learnerInputEs: string;
  dialect: DialectPreference;
  inputChannel: 'text' | 'voice';
  stratum:
    | 'correct_standard'
    | 'valid_alternative'
    | 'regional_variation'
    | 'common_error'
    | 'transcription_slip'
    | 'held_out_minimal_pair'
    | 'ambiguous_abstention';
  expectedPenalized: boolean;
  expectedCategories: ErrorCategory[];
  expectAbstention?: boolean;
  referenceNotes: string;
}

export interface CurriculumBundle {
  version: string;
  generatedAt: string;
  vocabulary: Lexeme[];
  grammar: GrammarConcept[];
  passages: ReadingPassage[];
  listeningActivities: ListeningActivity[];
  diagnosticItems: DiagnosticItem[];
  scenarios: ConversationScenario[];
  benchmark: BenchmarkCase[];
}

// ---------- Persistence Records ----------

export interface LearningEvent {
  id: string;
  ownerId: string;
  timestamp: string;
  kind:
    | 'diagnostic'
    | 'vocab_review'
    | 'grammar_drill'
    | 'reading_comp'
    | 'listening_comp'
    | 'writing_summary'
    | 'speaking_summary'
    | 'conversation_turn'
    | 'recalibration'
    | 'activity_completion';
  skill: SkillDomain;
  receptiveOrProductive: 'receptive' | 'productive';
  evidenceType?: LearningEvidenceType; // Defaults cleanly for legacy Phase 1 events
  completed?: boolean;
  verifiedCorrect?: boolean | null; // null when self-rated, completion-only, or unverified offline
  itemId: string;
  conceptId?: string;
  lexemeId?: string;
  cefr: CefrLevel;
  difficulty?: number; // Explicit provisional Rasch b_i when known
  score: number; // 0..1
  correct: boolean;
  latencyMs?: number;
  fsrsRating?: 1 | 2 | 3 | 4;
  selfAssessment?: 1 | 2 | 3 | 4; // Optional learner self-check on open-ended offline tasks
  errorCategories?: ErrorCategory[];
  isAssessmentItem?: boolean;
  sessionId?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface VocabCardRecord {
  id: string; // `${ownerId}:${lexemeId}:${facet}`
  ownerId: string;
  lexemeId: string;
  facet: VocabFacet;
  due: string;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  learningSteps: number;
  reps: number;
  lapses: number;
  state: 0 | 1 | 2 | 3;
  lastReview?: string;
  source: 'curriculum' | 'reading' | 'conversation' | 'user_import';
  createdAt: string;
  updatedAt: string;
}

export interface CustomLexemeRecord extends Lexeme {
  ownerId: string;
  createdAt: string;
}

export interface GrammarMasteryRecord {
  id: string; // `${ownerId}:${conceptId}`
  ownerId: string;
  conceptId: string;
  cefr: CefrLevel;
  mastery: number; // 0..1
  standardError: number;
  sampleSize: number;
  recentCorrect: number;
  lastPracticedAt?: string;
  updatedAt: string;
}

export interface ErrorRecord {
  id: string;
  ownerId: string;
  timestamp: string;
  category: ErrorCategory;
  penalized: boolean;
  conceptId?: string;
  learnerText: string;
  correctedText?: string;
  explanationEn: string;
  source: 'grammar' | 'conversation' | 'writing' | 'diagnostic' | 'vocab';
}

export interface PracticeSessionRecord {
  id: string;
  ownerId: string;
  startedAt: string;
  completedAt?: string;
  plannedMinutes: SessionDurationOption;
  actualSeconds: number;
  energy: EnergyMode;
  mode: 'daily_adaptive' | 'recovery' | 'vocab' | 'grammar' | 'reading' | 'conversation';
  itemsCompleted: number;
  gradedItemsCompleted?: number;
  accuracy: number | null; // null if session only contained ungraded completions
  selectionReasons: string[];
}

export interface DiagnosticResponseRecord {
  itemId: string;
  skill: SkillDomain;
  receptiveOrProductive: 'receptive' | 'productive';
  cefr: CefrLevel;
  difficulty: number;
  userAnswer: string;
  score: number;
  correct: boolean;
  taskCompleted: boolean;
  evidenceType: LearningEvidenceType;
  selfAssessment?: 1 | 2 | 3 | 4;
  transcriptUsed?: boolean;
  latencyMs: number;
  answeredAt: string;
}

export interface SkillEstimate {
  skill: SkillDomain;
  receptiveOrProductive: 'receptive' | 'productive';
  modelVersion: string;
  theta: number; // Current accessible Bayesian Rasch EAP posterior mean (accounts for recency/inactivity)
  cefrBand: CefrLevel; // Provisional current accessible CEFR band
  historicalTheta: number; // All-time demonstrated Rasch EAP (storage baseline without inactivity decay)
  historicalCefrBand: CefrLevel;
  scorePct: number; // 0..100 mapped from current posterior mean
  sampleSize: number; // Contributing verified/self-rated observations
  uniqueItemCount: number; // Distinct items observed (anti-repetition transparency)
  verifiedSampleSize: number;
  limitedSampleSize: number;
  selfRatedCount: number;
  standardError: number; // Current posterior SD (widens after prolonged inactivity)
  historicalStandardError: number;
  ciLow: number; // Current 95% credible interval lower bound (logits)
  ciHigh: number; // Current 95% credible interval upper bound (logits)
  daysSinceLastVerified: number | null;
  inactivityDecayApplied: boolean;
  confidence: 'insufficient' | 'low' | 'moderate' | 'high';
  evidenceSummary: string;
}

export type DiagnosticMode = 'quick' | 'comprehensive';

export interface DiagnosticRunRecord {
  id: string;
  ownerId: string;
  kind: 'initial_diagnostic' | 'recalibration';
  mode?: DiagnosticMode; // 'quick' (11-12 items) | 'comprehensive' (47-49 items)
  status: 'in_progress' | 'paused' | 'completed';
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  currentTheta: number;
  currentPosteriorSd?: number;
  responses: DiagnosticResponseRecord[];
  skillEstimates?: SkillEstimate[];
}

export interface FeedbackIssue {
  category: ErrorCategory;
  penalized: boolean;
  span: string;
  suggestion?: string;
  explanationEn: string;
  conceptId?: string;
}

export interface AbstainedRuleNote {
  ruleId: string;
  span: string;
  reasonEn: string;
}

export interface ConversationMessage {
  id: string;
  role: 'partner' | 'learner';
  textEs: string;
  translationHintEn?: string;
  inputChannel?: 'text' | 'voice';
  timestamp: string;
  feedback?: FeedbackIssue[];
  recastEs?: string;
}

export interface ConversationSummary {
  strengths: string[];
  recurringWeaknesses: string[];
  suggestedPractice: string[];
  objectiveErrorCount: number;
  regionalVariantCount: number;
  providerUsed: AIProviderKind;
  estimatedCostUsd: number;
}

export interface ConversationRecord {
  id: string;
  ownerId: string;
  scenarioId: string;
  mode: ConversationMode;
  correctionMode: CorrectionMode;
  dialect: DialectPreference;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  messages: ConversationMessage[];
  summary?: ConversationSummary;
}

export interface InactivityPeriodRecord {
  id: string;
  ownerId: string;
  startedAt: string;
  detectedAt: string;
  daysInactive: number;
  recovered: boolean;
  estimatedRetentionPct?: number;
  recoveryPlanItems?: string[];
}

export interface ImportedPassageRecord extends ReadingPassage {
  ownerId: string;
  createdAt: string;
}

export interface AIUsageLogRecord {
  id: string;
  ownerId: string;
  timestamp: string;
  monthKey: string; // YYYY-MM
  provider: AIProviderKind;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  sessionId?: string;
}

export interface LearnerBackupEnvelope {
  schemaVersion: number;
  app: 'retoma';
  exportedAt: string;
  ownerId: string;
  checksum: string;
  data: {
    profile: LearnerProfile | null;
    learningEvents: LearningEvent[];
    vocabCards: VocabCardRecord[];
    customLexemes: CustomLexemeRecord[];
    grammarMastery: GrammarMasteryRecord[];
    errorRecords: ErrorRecord[];
    sessions: PracticeSessionRecord[];
    diagnosticRuns: DiagnosticRunRecord[];
    conversations: ConversationRecord[];
    inactivityPeriods: InactivityPeriodRecord[];
    importedPassages: ImportedPassageRecord[];
    aiUsageLogs: AIUsageLogRecord[];
  };
}
