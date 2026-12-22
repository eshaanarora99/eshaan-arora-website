import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AIUsageLogRecord,
  ConversationRecord,
  CurriculumBundle,
  CustomLexemeRecord,
  DiagnosticRunRecord,
  ErrorRecord,
  GrammarMasteryRecord,
  ImportedPassageRecord,
  InactivityPeriodRecord,
  LearnerProfile,
  LearningEvent,
  Lexeme,
  PracticeSessionRecord,
  ReadingPassage,
  SkillEstimate,
  VocabCardRecord,
  VocabFacet,
} from '../types/domain';
import { loadCurriculumBundle } from '../data/curriculumLoader';
import { DEFAULT_OWNER_ID, ScopedLearnerRepository } from '../db/database';
import {
  ALL_VOCAB_FACETS,
  createNewVocabCard,
  makeVocabCardId,
  scheduleVocabReview,
  type FsrsRatingValue,
} from '../engine/fsrs';
import {
  computeSkillEstimatesFromEvents,
  recomputeGrammarMasteryFromEvents,
} from '../engine/learnerModel';
import { detectInactivity, type InactivityStatus } from '../engine/recovery';
import { computeAnalyticsSnapshot, type AnalyticsSnapshot } from '../engine/analytics';
import { normalizeSpanish, sanitizeUntrustedText } from '../engine/spanishText';
import type { AdaptiveSessionPlan } from '../engine/sessionPlanner';

export type NavTab = 'today' | 'practice' | 'conversation' | 'library' | 'progress';
export type PracticeSubmode =
  | 'hub'
  | 'daily_session'
  | 'vocab_review'
  | 'grammar_lab'
  | 'reading_studio'
  | 'listening_studio'
  | 'fluency_studio'
  | 'diagnostic'
  | 'recovery';

export interface ActiveDailySessionState {
  plan: AdaptiveSessionPlan;
  stepIndex: number;
  completedCount: number;
  gradedCount: number;
  gradedCorrectCount: number;
  startedAt: string;
  startedAtMs: number;
}

const DAILY_SESSION_STORAGE_KEY = 'retoma_active_daily_session_v1';

function loadStoredDailySession(): ActiveDailySessionState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DAILY_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveDailySessionState;
    if (!parsed?.plan?.items || !Array.isArray(parsed.plan.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface RetomaContextValue {
  ready: boolean;
  loadError: string | null;
  repo: ScopedLearnerRepository;
  curriculum: CurriculumBundle | null;
  profile: LearnerProfile | null;
  events: LearningEvent[];
  vocabCards: VocabCardRecord[];
  customLexemes: CustomLexemeRecord[];
  allLexemes: Lexeme[];
  allPassages: ReadingPassage[];
  grammarMastery: GrammarMasteryRecord[];
  errors: ErrorRecord[];
  sessions: PracticeSessionRecord[];
  diagnosticRuns: DiagnosticRunRecord[];
  conversations: ConversationRecord[];
  inactivityPeriods: InactivityPeriodRecord[];
  aiUsageLogs: AIUsageLogRecord[];
  skillEstimates: SkillEstimate[];
  inactivityStatus: InactivityStatus;
  analytics: AnalyticsSnapshot | null;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  practiceSubmode: PracticeSubmode;
  setPracticeSubmode: (mode: PracticeSubmode) => void;
  selectedConceptId: string | null;
  setSelectedConceptId: (id: string | null) => void;
  selectedPassageId: string | null;
  setSelectedPassageId: (id: string | null) => void;
  selectedListeningId: string | null;
  setSelectedListeningId: (id: string | null) => void;
  selectedScenarioId: string | null;
  setSelectedScenarioId: (id: string | null) => void;
  activeDailySession: ActiveDailySessionState | null;
  startDailySession: (plan: AdaptiveSessionPlan) => void;
  updateActiveDailySession: (
    updater: (prev: ActiveDailySessionState) => ActiveDailySessionState | null,
  ) => void;
  clearActiveDailySession: () => void;
  sessionApiKey: string;
  setSessionApiKey: (key: string) => void;
  refreshAll: () => Promise<void>;
  updateProfile: (patch: Partial<LearnerProfile>) => Promise<void>;
  recordLearningEvent: (event: Omit<LearningEvent, 'id' | 'ownerId' | 'timestamp'> & { timestamp?: string }) => Promise<LearningEvent>;
  recordError: (err: Omit<ErrorRecord, 'id' | 'ownerId' | 'timestamp'>) => Promise<void>;
  reviewVocabCard: (
    lexemeId: string,
    facet: VocabFacet,
    rating: FsrsRatingValue,
    latencyMs?: number,
    verification?: {
      verifiedCorrect?: boolean | null;
      verifiedScore?: number;
      audioPlayed?: boolean;
    },
  ) => Promise<void>;
  ensureVocabTracked: (lexemeId: string, facets?: VocabFacet[], source?: VocabCardRecord['source']) => Promise<number>;
  addCustomVocabulary: (input: {
    lemma: string;
    english: string;
    exampleEs: string;
    gender?: 'm' | 'f' | 'n/a';
    partOfSpeech?: Lexeme['partOfSpeech'];
    cefr?: Lexeme['cefr'];
    source?: VocabCardRecord['source'];
  }) => Promise<{ added: boolean; duplicate: boolean; message: string }>;
  importUserPassage: (input: {
    title: string;
    cefr: ReadingPassage['cefr'];
    textEs: string;
  }) => Promise<ImportedPassageRecord>;
  logPracticeSession: (session: Omit<PracticeSessionRecord, 'id' | 'ownerId'>) => Promise<void>;
  recomputeFromRawEvents: () => Promise<void>;
  isOffline: boolean;
}

const RetomaContext = createContext<RetomaContextValue | null>(null);

function parseHashTab(): NavTab {
  if (typeof window === 'undefined') return 'today';
  const raw = window.location.hash.replace(/^#\/?/, '').split('/')[0];
  if (
    raw === 'today' ||
    raw === 'practice' ||
    raw === 'conversation' ||
    raw === 'library' ||
    raw === 'progress'
  ) {
    return raw;
  }
  return 'today';
}

export const RetomaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const repo = useMemo(() => new ScopedLearnerRepository(DEFAULT_OWNER_ID), []);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumBundle | null>(null);
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [events, setEvents] = useState<LearningEvent[]>([]);
  const [vocabCards, setVocabCards] = useState<VocabCardRecord[]>([]);
  const [customLexemes, setCustomLexemes] = useState<CustomLexemeRecord[]>([]);
  const [grammarMastery, setGrammarMastery] = useState<GrammarMasteryRecord[]>([]);
  const [errors, setErrors] = useState<ErrorRecord[]>([]);
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>([]);
  const [diagnosticRuns, setDiagnosticRuns] = useState<DiagnosticRunRecord[]>([]);
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [inactivityPeriods, setInactivityPeriods] = useState<InactivityPeriodRecord[]>([]);
  const [importedPassages, setImportedPassages] = useState<ImportedPassageRecord[]>([]);
  const [aiUsageLogs, setAiUsageLogs] = useState<AIUsageLogRecord[]>([]);

  const [activeTab, setActiveTabState] = useState<NavTab>(parseHashTab);
  const [practiceSubmode, setPracticeSubmode] = useState<PracticeSubmode>('hub');
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(null);
  const [selectedPassageId, setSelectedPassageId] = useState<string | null>(null);
  const [selectedListeningId, setSelectedListeningId] = useState<string | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [activeDailySession, setActiveDailySession] = useState<ActiveDailySessionState | null>(
    loadStoredDailySession,
  );
  // Volatile in-memory only; never written to IndexedDB or backups
  const [sessionApiKey, setSessionApiKey] = useState<string>('');
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  const persistDailySession = useCallback((next: ActiveDailySessionState | null) => {
    if (typeof window === 'undefined') return;
    try {
      if (next) window.sessionStorage.setItem(DAILY_SESSION_STORAGE_KEY, JSON.stringify(next));
      else window.sessionStorage.removeItem(DAILY_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }, []);

  const startDailySession = useCallback(
    (plan: AdaptiveSessionPlan) => {
      const next: ActiveDailySessionState = {
        plan,
        stepIndex: 0,
        completedCount: 0,
        gradedCount: 0,
        gradedCorrectCount: 0,
        startedAt: new Date().toISOString(),
        startedAtMs: Date.now(),
      };
      setActiveDailySession(next);
      persistDailySession(next);
    },
    [persistDailySession],
  );

  const updateActiveDailySession = useCallback(
    (updater: (prev: ActiveDailySessionState) => ActiveDailySessionState | null) => {
      setActiveDailySession((prev) => {
        if (!prev) return null;
        const next = updater(prev);
        persistDailySession(next);
        return next;
      });
    },
    [persistDailySession],
  );

  const clearActiveDailySession = useCallback(() => {
    setActiveDailySession(null);
    persistDailySession(null);
  }, [persistDailySession]);

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      window.location.hash = `#/${tab}`;
    }
  }, []);

  useEffect(() => {
    const onHash = () => setActiveTabState(parseHashTab());
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const refreshAll = useCallback(async () => {
    const [
      prof,
      evs,
      cards,
      customLex,
      gMastery,
      errs,
      sess,
      diags,
      convs,
      inact,
      impPass,
      aiLogs,
    ] = await Promise.all([
      repo.getOrCreateProfile(),
      repo.listEvents(),
      repo.listVocabCards(),
      repo.listCustomLexemes(),
      repo.listGrammarMastery(),
      repo.listErrors(),
      repo.listSessions(),
      repo.listDiagnosticRuns(),
      repo.listConversations(),
      repo.listInactivityPeriods(),
      repo.listImportedPassages(),
      repo.listAIUsageLogs(),
    ]);

    setProfile(prof);
    setEvents(evs);
    setVocabCards(cards);
    setCustomLexemes(customLex);
    setGrammarMastery(gMastery);
    setErrors(errs);
    setSessions(sess);
    setDiagnosticRuns(diags);
    setConversations(convs);
    setInactivityPeriods(inact);
    setImportedPassages(impPass);
    setAiUsageLogs(aiLogs);
  }, [repo]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const bundle = await loadCurriculumBundle();
        if (!active) return;
        setCurriculum(bundle);

        // Seed an initial starter set of 10 high-leverage B1/B2 vocabulary cards ONLY if learner has zero cards
        const existingCards = await repo.listVocabCards();
        if (existingCards.length === 0) {
          const starterCards: VocabCardRecord[] = [];
          const now = new Date();
          for (const lex of bundle.vocabulary.slice(0, 8)) {
            starterCards.push(createNewVocabCard(repo.ownerId, lex.id, 'recall', 'curriculum', now));
            starterCards.push(createNewVocabCard(repo.ownerId, lex.id, 'recognition', 'curriculum', now));
          }
          await repo.bulkPutVocabCards(starterCards);
        }

        await refreshAll();
        if (active) setReady(true);
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Failed to initialize Retoma.');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [repo, refreshAll]);

  // Apply light/dark theme to document root
  useEffect(() => {
    if (!profile) return;
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const resolved = profile.theme === 'system' ? (prefersDark ? 'dark' : 'light') : profile.theme;
    document.documentElement.dataset.theme = resolved;
  }, [profile]);

  const allLexemes = useMemo<Lexeme[]>(() => {
    if (!curriculum) return customLexemes;
    return [...curriculum.vocabulary, ...customLexemes];
  }, [curriculum, customLexemes]);

  const allPassages = useMemo<ReadingPassage[]>(() => {
    if (!curriculum) return importedPassages;
    return [...curriculum.passages, ...importedPassages];
  }, [curriculum, importedPassages]);

  const skillEstimates = useMemo<SkillEstimate[]>(
    () => computeSkillEstimatesFromEvents(events),
    [events],
  );

  const inactivityStatus = useMemo<InactivityStatus>(() => {
    if (!profile) {
      return {
        daysInactive: 0,
        isRusty: false,
        severity: 'active',
        headline: 'Active rhythm',
        guidance: '',
      };
    }
    return detectInactivity(profile);
  }, [profile]);

  const analytics = useMemo<AnalyticsSnapshot | null>(() => {
    if (!curriculum) return null;
    return computeAnalyticsSnapshot({
      events,
      vocabCards,
      grammarMastery,
      grammarConcepts: curriculum.grammar,
      errors,
      sessions,
      inactivityPeriods,
    });
  }, [curriculum, events, vocabCards, grammarMastery, errors, sessions, inactivityPeriods]);

  const updateProfile = useCallback(
    async (patch: Partial<LearnerProfile>) => {
      const current = await repo.getOrCreateProfile();
      const updated = await repo.saveProfile({ ...current, ...patch, id: repo.ownerId });
      setProfile(updated);
    },
    [repo],
  );

  const recordLearningEvent = useCallback(
    async (
      partial: Omit<LearningEvent, 'id' | 'ownerId' | 'timestamp'> & { timestamp?: string },
    ): Promise<LearningEvent> => {
      const ev: LearningEvent = {
        ...partial,
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ownerId: repo.ownerId,
        timestamp: partial.timestamp ?? new Date().toISOString(),
      };
      await repo.appendEvent(ev);
      await repo.touchActivity();
      const nextEvents = await repo.listEvents();
      setEvents(nextEvents);

      if (curriculum && ev.conceptId) {
        const recomputed = recomputeGrammarMasteryFromEvents(
          repo.ownerId,
          curriculum.grammar,
          nextEvents,
        );
        await repo.replaceAllGrammarMastery(recomputed);
        setGrammarMastery(recomputed);
      }

      const prof = await repo.getOrCreateProfile();
      setProfile(prof);
      return ev;
    },
    [repo, curriculum],
  );

  const recordError = useCallback(
    async (err: Omit<ErrorRecord, 'id' | 'ownerId' | 'timestamp'>) => {
      await repo.appendError({
        ...err,
        id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ownerId: repo.ownerId,
        timestamp: new Date().toISOString(),
      });
      setErrors(await repo.listErrors());
    },
    [repo],
  );

  const reviewVocabCard = useCallback(
    async (
      lexemeId: string,
      facet: VocabFacet,
      rating: FsrsRatingValue,
      latencyMs?: number,
      verification?: {
        verifiedCorrect?: boolean | null;
        verifiedScore?: number;
        audioPlayed?: boolean;
      },
    ) => {
      const now = new Date();
      const cardId = makeVocabCardId(repo.ownerId, lexemeId, facet);
      const existing =
        (await repo.getVocabCard(cardId)) ??
        createNewVocabCard(repo.ownerId, lexemeId, facet, 'curriculum', now);
      const prevElapsed = existing.lastReview
        ? (now.getTime() - new Date(existing.lastReview).getTime()) / (1000 * 60 * 60 * 24)
        : 0;

      const { updatedCard, nextIntervalDays } = scheduleVocabReview(existing, rating, now);
      await repo.putVocabCard(updatedCard);

      const lex = allLexemes.find((l) => l.id === lexemeId);
      const hasVerifiedCheck =
        verification?.verifiedCorrect !== undefined && verification?.verifiedCorrect !== null;

      // Separate self-rated FSRS recall from verified answer accuracy!
      const selfRatedScore = rating === 1 ? 0 : rating === 2 ? 0.65 : rating === 3 ? 0.9 : 1;
      const score = hasVerifiedCheck
        ? (verification?.verifiedScore ?? (verification?.verifiedCorrect ? 1 : 0))
        : selfRatedScore;
      const correct = hasVerifiedCheck ? Boolean(verification?.verifiedCorrect) : rating >= 2;
      const evidenceType = hasVerifiedCheck ? 'verified_response' : 'self_rated_fsrs';

      const skill =
        facet === 'listening'
          ? 'listening'
          : facet === 'recognition'
            ? 'vocab_recognition'
            : 'vocab_production';

      await recordLearningEvent({
        kind: 'vocab_review',
        skill,
        receptiveOrProductive:
          facet === 'recognition' || facet === 'listening' ? 'receptive' : 'productive',
        evidenceType,
        completed: true,
        verifiedCorrect: hasVerifiedCheck ? Boolean(verification?.verifiedCorrect) : null,
        itemId: cardId,
        lexemeId,
        cefr: lex?.cefr ?? 'B1',
        score,
        correct,
        latencyMs,
        fsrsRating: rating,
        metadata: {
          facet,
          elapsedDays: Number(prevElapsed.toFixed(2)),
          nextIntervalDays,
          audioPlayed: Boolean(verification?.audioPlayed),
        },
      });

      setVocabCards(await repo.listVocabCards());
    },
    [repo, allLexemes, recordLearningEvent],
  );

  const ensureVocabTracked = useCallback(
    async (
      lexemeId: string,
      facets: VocabFacet[] = ALL_VOCAB_FACETS,
      source: VocabCardRecord['source'] = 'reading',
    ): Promise<number> => {
      const existing = await repo.listVocabCards();
      const existingIds = new Set(existing.map((c) => c.id));
      const toAdd: VocabCardRecord[] = [];
      const now = new Date();

      for (const facet of facets) {
        const id = makeVocabCardId(repo.ownerId, lexemeId, facet);
        if (!existingIds.has(id)) {
          toAdd.push(createNewVocabCard(repo.ownerId, lexemeId, facet, source, now));
        }
      }

      if (toAdd.length > 0) {
        await repo.bulkPutVocabCards(toAdd);
        setVocabCards(await repo.listVocabCards());
      }
      return toAdd.length;
    },
    [repo],
  );

  const addCustomVocabulary = useCallback(
    async (input: {
      lemma: string;
      english: string;
      exampleEs: string;
      gender?: 'm' | 'f' | 'n/a';
      partOfSpeech?: Lexeme['partOfSpeech'];
      cefr?: Lexeme['cefr'];
      source?: VocabCardRecord['source'];
    }) => {
      const lemma = sanitizeUntrustedText(input.lemma, 80);
      const english = sanitizeUntrustedText(input.english, 160);
      const exampleEs = sanitizeUntrustedText(input.exampleEs, 280);
      if (!lemma || !english) {
        return { added: false, duplicate: false, message: 'Both Spanish lemma and English gloss are required.' };
      }
      const norm = normalizeSpanish(lemma);

      // Deduplicate against both built-in curriculum and existing custom lexemes
      const existingCurriculum = curriculum?.vocabulary.find((v) => v.normalizedLemma === norm);
      if (existingCurriculum) {
        const created = await ensureVocabTracked(
          existingCurriculum.id,
          ['recognition', 'recall', 'production', 'listening'],
          input.source ?? 'user_import',
        );
        return {
          added: created > 0,
          duplicate: true,
          message:
            created > 0
              ? `"${existingCurriculum.lemma}" is already in the curriculum — activated ${created} remaining FSRS facet(s) without duplicating the entry.`
              : `"${existingCurriculum.lemma}" is already tracked across all 4 FSRS knowledge facets.`,
        };
      }

      const id = `lex-custom-${norm.replace(/\s+/g, '-')}-${Date.now().toString(36)}`;
      const sentence = exampleEs || `Uso "${lemma}" en una oración natural en español.`;
      const clozePromptEs = sentence.toLowerCase().includes(lemma.toLowerCase())
        ? sentence.replace(new RegExp(lemma, 'i'), '___')
        : `Completa con la palabra para «${english}»: ___`;

      const record: CustomLexemeRecord = {
        id,
        ownerId: repo.ownerId,
        lemma,
        normalizedLemma: norm,
        partOfSpeech: input.partOfSpeech ?? 'noun',
        gender: input.gender ?? 'n/a',
        cefr: input.cefr ?? 'B2',
        topics: ['travel_daily'],
        english,
        inflectedForms: [lemma],
        exampleEs: sentence,
        exampleEn: english,
        clozePromptEs,
        clozeAnswer: lemma,
        acceptedAnswers: [lemma],
        collocations: [],
        register: 'neutral',
        source: input.source ?? 'user_import',
        createdAt: new Date().toISOString(),
      };

      const res = await repo.addCustomLexeme(record);
      if (res.duplicate) {
        return { added: false, duplicate: true, message: `"${lemma}" already exists in your custom lexicon.` };
      }

      await ensureVocabTracked(id, ['recognition', 'recall', 'production', 'listening'], input.source ?? 'user_import');
      setCustomLexemes(await repo.listCustomLexemes());
      return {
        added: true,
        duplicate: false,
        message: `Added "${lemma}" and scheduled all 4 FSRS knowledge facets.`,
      };
    },
    [repo, curriculum, ensureVocabTracked],
  );

  const importUserPassage = useCallback(
    async (input: { title: string; cefr: ReadingPassage['cefr']; textEs: string }) => {
      const title = sanitizeUntrustedText(input.title, 120) || 'Texto importado';
      const cleanedText = sanitizeUntrustedText(input.textEs, 6000);
      const rawSentences = cleanedText
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const sentences = (rawSentences.length ? rawSentences : [cleanedText]).map((es, idx) => ({
        id: `u-${idx + 1}`,
        es,
        en: 'User-imported text (no pre-generated translation). Click words to add them to your FSRS deck.',
      }));

      const wordCount = cleanedText.split(/\s+/).filter(Boolean).length;
      const passage: ImportedPassageRecord = {
        id: `pas-user-${Date.now().toString(36)}`,
        ownerId: repo.ownerId,
        title,
        subtitle: 'User-imported Spanish passage',
        cefr: input.cefr,
        lengthBand: wordCount < 90 ? 'short' : wordCount < 200 ? 'medium' : 'long',
        wordCount,
        topics: ['travel_daily'],
        provenance: 'user_imported',
        provenanceNote: 'Imported by learner locally; treated as untrusted text and sanitized before display.',
        sentences,
        glossary: [],
        questions: [],
        summaryPromptEs: 'Escribe un breve resumen de 2 o 3 oraciones con las ideas principales del texto que importaste.',
        summaryPromptEn: 'Write a brief 2–3 sentence summary of the main ideas in your imported passage.',
        keySummaryTerms: [],
        createdAt: new Date().toISOString(),
      };

      await repo.addImportedPassage(passage);
      setImportedPassages(await repo.listImportedPassages());
      return passage;
    },
    [repo],
  );

  const logPracticeSession = useCallback(
    async (session: Omit<PracticeSessionRecord, 'id' | 'ownerId'>) => {
      await repo.putSession({
        ...session,
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ownerId: repo.ownerId,
      });
      await repo.touchActivity();
      setSessions(await repo.listSessions());
      setProfile(await repo.getOrCreateProfile());
    },
    [repo],
  );

  const recomputeFromRawEvents = useCallback(async () => {
    if (!curriculum) return;
    const rawEvents = await repo.listEvents();
    const recomputed = recomputeGrammarMasteryFromEvents(repo.ownerId, curriculum.grammar, rawEvents);
    await repo.replaceAllGrammarMastery(recomputed);
    setEvents(rawEvents);
    setGrammarMastery(recomputed);
  }, [repo, curriculum]);

  const value: RetomaContextValue = {
    ready,
    loadError,
    repo,
    curriculum,
    profile,
    events,
    vocabCards,
    customLexemes,
    allLexemes,
    allPassages,
    grammarMastery,
    errors,
    sessions,
    diagnosticRuns,
    conversations,
    inactivityPeriods,
    aiUsageLogs,
    skillEstimates,
    inactivityStatus,
    analytics,
    activeTab,
    setActiveTab,
    practiceSubmode,
    setPracticeSubmode,
    selectedConceptId,
    setSelectedConceptId,
    selectedPassageId,
    setSelectedPassageId,
    selectedListeningId,
    setSelectedListeningId,
    selectedScenarioId,
    setSelectedScenarioId,
    activeDailySession,
    startDailySession,
    updateActiveDailySession,
    clearActiveDailySession,
    sessionApiKey,
    setSessionApiKey,
    refreshAll,
    updateProfile,
    recordLearningEvent,
    recordError,
    reviewVocabCard,
    ensureVocabTracked,
    addCustomVocabulary,
    importUserPassage,
    logPracticeSession,
    recomputeFromRawEvents,
    isOffline,
  };

  return <RetomaContext.Provider value={value}>{children}</RetomaContext.Provider>;
};

export function useRetoma(): RetomaContextValue {
  const ctx = useContext(RetomaContext);
  if (!ctx) throw new Error('useRetoma must be used inside RetomaProvider');
  return ctx;
}
