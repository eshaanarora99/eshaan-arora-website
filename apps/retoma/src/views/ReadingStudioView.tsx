import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Languages,
  Mic,
  Plus,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { CefrLevel, PassageGlossaryItem } from '../types/domain';
import { analyzeSpanishText } from '../engine/errorAnalyzer';
import { evaluateShortSpanishAnswer, normalizeSpanish } from '../engine/spanishText';
import {
  isSpeechRecognitionSupported,
  speakSpanish,
  startSpanishDictation,
  stopSpeaking,
  type RecognitionHandle,
} from '../speech/speechService';

const SPEED_OPTIONS = [0.75, 0.9, 1.0, 1.15, 1.25];

export const ReadingStudioView: React.FC = () => {
  const {
    allPassages,
    profile,
    selectedPassageId,
    setSelectedPassageId,
    setPracticeSubmode,
    ensureVocabTracked,
    addCustomVocabulary,
    importUserPassage,
    recordLearningEvent,
    recordError,
  } = useRetoma();

  const [cefrFilter, setCefrFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [lengthFilter, setLengthFilter] = useState<'ALL' | 'short' | 'medium' | 'long'>('ALL');
  const [showTranslations, setShowTranslations] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(0.95);
  const [selectedGlossary, setSelectedGlossary] = useState<PassageGlossaryItem | null>(null);
  const [vocabToast, setVocabToast] = useState<string | null>(null);
  const [qAnswers, setQAnswers] = useState<Record<string, string>>({});
  const [qResults, setQResults] = useState<Record<string, { correct: boolean; note: string }>>({});
  const [summaryText, setSummaryText] = useState('');
  const [summaryMode, setSummaryMode] = useState<'written' | 'spoken'>('written');
  const [summaryFeedback, setSummaryFeedback] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importTitle, setImportTitle] = useState('');
  const [importCefr, setImportCefr] = useState<CefrLevel>('B2');
  const [importText, setImportText] = useState('');
  const micRef = useRef<RecognitionHandle | null>(null);

  const filteredPassages = useMemo(
    () =>
      allPassages.filter(
        (p) =>
          (cefrFilter === 'ALL' || p.cefr === cefrFilter) &&
          (lengthFilter === 'ALL' || p.lengthBand === lengthFilter),
      ),
    [allPassages, cefrFilter, lengthFilter],
  );

  const activePassage =
    allPassages.find((p) => p.id === selectedPassageId) ?? filteredPassages[0] ?? null;

  if (!profile) return null;

  const handlePlayAll = () => {
    if (!activePassage) return;
    const full = activePassage.sentences.map((s) => s.es).join(' ');
    speakSpanish(full, { dialect: profile.dialect, rate: playbackRate });
  };

  const handleExtractGlossaryItem = async (item: PassageGlossaryItem) => {
    if (item.lexemeId) {
      const added = await ensureVocabTracked(item.lexemeId, undefined, 'reading');
      setVocabToast(
        added > 0
          ? `Added "${item.lemma}" to FSRS (${added} knowledge facet(s) scheduled).`
          : `"${item.lemma}" is already tracked across all 4 FSRS facets (no duplicate created).`,
      );
    } else {
      const res = await addCustomVocabulary({
        lemma: item.lemma,
        english: item.english,
        exampleEs: activePassage?.sentences[0]?.es ?? '',
        gender: item.gender,
        cefr: activePassage?.cefr ?? 'B2',
        source: 'reading',
      });
      setVocabToast(res.message);
    }
  };

  const handleAnswerQuestion = async (qId: string, override?: string) => {
    if (!activePassage) return;
    const q = activePassage.questions.find((item) => item.id === qId);
    if (!q) return;
    const raw = (override ?? qAnswers[qId] ?? '').trim();
    if (!raw) return;

    let correct = false;
    let score = 0;
    if (q.kind === 'choice') {
      const res = evaluateShortSpanishAnswer(raw, q.expectedAnswerEs);
      correct = res.correct;
      score = res.score;
    } else {
      const norm = normalizeSpanish(raw);
      const hits = q.acceptedKeywords.filter((k) => norm.includes(normalizeSpanish(k))).length;
      const ratio = q.acceptedKeywords.length > 0 ? hits / Math.min(2, q.acceptedKeywords.length) : 1;
      score = Number(Math.min(1, Math.max(0.2, ratio)).toFixed(2));
      correct = score >= 0.65;
    }

    await recordLearningEvent({
      kind: 'reading_comp',
      skill: 'reading',
      receptiveOrProductive: 'receptive',
      evidenceType: q.kind === 'choice' ? 'verified_response' : 'limited_heuristic',
      completed: true,
      verifiedCorrect: q.kind === 'choice' ? correct : null,
      itemId: q.id,
      cefr: activePassage.cefr,
      score,
      correct,
    });

    setQResults((prev) => ({
      ...prev,
      [q.id]: {
        correct,
        note: correct
          ? `Strong comprehension. ${q.explanationEn}`
          : `Model answer: “${q.expectedAnswerEs}”. ${q.explanationEn}`,
      },
    }));
  };

  const handleSubmitSummary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePassage || !summaryText.trim()) return;
    const analysis = analyzeSpanishText(summaryText, {
      dialect: profile.dialect,
      inputChannel: summaryMode === 'spoken' ? 'voice' : 'text',
    });
    const norm = normalizeSpanish(summaryText);
    const words = summaryText.trim().split(/\s+/).length;
    const termHits = activePassage.keySummaryTerms.filter((t) =>
      norm.includes(normalizeSpanish(t)),
    ).length;
    const coverage =
      activePassage.keySummaryTerms.length > 0
        ? Math.min(1, termHits / Math.min(3, activePassage.keySummaryTerms.length))
        : words >= 12
          ? 0.85
          : 0.6;
    const score = Number(
      Math.max(0.2, Math.min(0.85, coverage * 0.6 + (words >= 15 ? 0.25 : 0.15) - analysis.objectiveErrorCount * 0.15)).toFixed(2),
    );

    await recordLearningEvent({
      kind: summaryMode === 'spoken' ? 'speaking_summary' : 'writing_summary',
      skill: summaryMode === 'spoken' ? 'speaking' : 'writing',
      receptiveOrProductive: 'productive',
      evidenceType: 'limited_heuristic',
      completed: words >= 8,
      verifiedCorrect: null,
      itemId: `summary-${activePassage.id}`,
      cefr: activePassage.cefr,
      score,
      correct: score >= 0.65 && analysis.objectiveErrorCount === 0,
      errorCategories: analysis.issues.map((i) => i.category),
    });

    for (const issue of analysis.issues) {
      if (issue.penalized) {
        await recordError({
          category: issue.category,
          penalized: true,
          conceptId: issue.conceptId,
          learnerText: summaryText,
          correctedText: issue.suggestion,
          explanationEn: issue.explanationEn,
          source: 'writing',
        });
      }
    }

    setSummaryFeedback(
      `Saved ${summaryMode} summary (${words} words, key-concept coverage ${Math.round(coverage * 100)}%, objective errors flagged: ${analysis.objectiveErrorCount}).`,
    );
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText.trim()) return;
    const created = await importUserPassage({
      title: importTitle,
      cefr: importCefr,
      textEs: importText,
    });
    setSelectedPassageId(created.id);
    setImportTitle('');
    setImportText('');
    setShowImport(false);
  };

  const toggleDictation = () => {
    if (isDictating) {
      micRef.current?.stop();
      setIsDictating(false);
      return;
    }
    setSummaryMode('spoken');
    const handle = startSpanishDictation({
      dialect: profile.dialect,
      onTranscript: (text) => setSummaryText(text),
      onEnd: () => setIsDictating(false),
      onError: (err) => {
        setIsDictating(false);
        setSummaryFeedback(err);
      },
    });
    if (handle) {
      micRef.current = handle;
      setIsDictating(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setPracticeSubmode('hub');
          }}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Practice</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter passages by CEFR level"
            value={cefrFilter}
            onChange={(e) => setCefrFilter(e.target.value as 'ALL' | CefrLevel)}
            className="retoma-input text-xs py-1.5 min-h-[38px]"
          >
            <option value="ALL">All CEFR</option>
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
          </select>
          <select
            aria-label="Filter passages by length"
            value={lengthFilter}
            onChange={(e) => setLengthFilter(e.target.value as 'ALL' | 'short' | 'medium' | 'long')}
            className="retoma-input text-xs py-1.5 min-h-[38px]"
          >
            <option value="ALL">All lengths</option>
            <option value="short">Short</option>
            <option value="medium">Medium</option>
            <option value="long">Long</option>
          </select>
          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Passage</span>
          </button>
        </div>
      </div>

      {showImport && (
        <form onSubmit={handleImportSubmit} className="retoma-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Import Your Own Spanish Text</h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Imported text is sanitized locally as untrusted input and clearly labeled “User Imported”.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={importTitle}
              onChange={(e) => setImportTitle(e.target.value)}
              placeholder="Passage title"
              className="retoma-input sm:col-span-2 text-sm"
            />
            <select
              value={importCefr}
              onChange={(e) => setImportCefr(e.target.value as CefrLevel)}
              className="retoma-input text-sm"
            >
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
            </select>
          </div>
          <textarea
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Paste Spanish article excerpt here..."
            className="retoma-input w-full text-sm"
          />
          <button type="submit" className="retoma-btn-primary px-4 py-2 text-sm">
            Save & Open Passage
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Passage List */}
        <aside className="lg:col-span-4 retoma-card p-3 space-y-1.5">
          <div className="px-2 py-1 text-xs font-stat uppercase tracking-wider text-[var(--ink-muted)]">
            Passages ({filteredPassages.length})
          </div>
          {filteredPassages.map((p) => {
            const active = activePassage?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setSelectedPassageId(p.id);
                  setSelectedGlossary(null);
                  setVocabToast(null);
                  setSummaryFeedback(null);
                }}
                className={`w-full text-left p-3 rounded-xl border cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'border-transparent hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold leading-snug">{p.title}</span>
                  <span className="font-stat text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] shrink-0">
                    {p.cefr}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-1 flex items-center justify-between">
                  <span>{p.topics[0]?.replace('_', ' ')}</span>
                  <span className="font-stat">{p.wordCount}w</span>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Passage Reader & Audio Controls */}
        {activePassage && (
          <article className="lg:col-span-8 retoma-card p-5 sm:p-7 space-y-6">
            <header className="space-y-2 border-b border-[var(--border)] pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-stat">
                <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                  {activePassage.cefr}
                </span>
                <span className="px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                  {activePassage.provenance === 'curated_original'
                    ? 'Curated Original'
                    : activePassage.provenance === 'user_imported'
                      ? 'User Imported'
                      : 'Sourced Reference'}
                </span>
                <span className="text-[var(--ink-muted)]">{activePassage.wordCount} words</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold leading-tight">
                {activePassage.title}
              </h1>
              <p className="text-sm text-[var(--ink-muted)]">{activePassage.subtitle}</p>
              <p className="text-[11px] text-[var(--ink-muted)] italic">
                Provenance: {activePassage.provenanceNote}
              </p>
            </header>

            {/* Audio Narration & Translation Controls */}
            <div className="retoma-subtle p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="reading-play-audio-btn"
                  type="button"
                  onClick={handlePlayAll}
                  className="retoma-btn-primary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen</span>
                </button>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="retoma-btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1 min-h-[38px]"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop</span>
                </button>
                <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
                  {SPEED_OPTIONS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackRate(rate)}
                      className={`px-2 py-1 rounded text-xs font-stat cursor-pointer min-h-[34px] ${
                        playbackRate === rate
                          ? 'bg-[var(--accent)] text-white dark:text-[#082026]'
                          : 'text-[var(--ink-muted)] hover:bg-[var(--surface)]'
                      }`}
                    >
                      {rate}×
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="reading-toggle-translations-btn"
                type="button"
                onClick={() => setShowTranslations((v) => !v)}
                className="retoma-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{showTranslations ? 'Hide translations' : 'Sentence translations'}</span>
              </button>
            </div>

            {/* Passage Sentences */}
            <div className="space-y-4">
              {activePassage.sentences.map((sent) => (
                <div key={sent.id} className="space-y-1 group">
                  <div className="flex items-start gap-2">
                    <p className="font-editorial text-lg sm:text-[1.22rem] leading-relaxed flex-1">
                      {sent.es}
                    </p>
                    <button
                      type="button"
                      aria-label="Listen to sentence"
                      onClick={() =>
                        speakSpanish(sent.es, { dialect: profile.dialect, rate: playbackRate })
                      }
                      className="p-2 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] hover:bg-[var(--surface-subtle)] cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  {showTranslations && (
                    <p className="text-sm text-[var(--ink-muted)] pl-3 border-l-2 border-[var(--border)]">
                      {sent.en}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Interactive Vocabulary Chips */}
            {activePassage.glossary.length > 0 && (
              <div className="border-t border-[var(--border)] pt-4 space-y-3">
                <h2 className="text-sm font-stat uppercase tracking-wider text-[var(--ink-muted)]">
                  Interactive Vocabulary — Tap to inspect & extract to FSRS
                </h2>
                <div className="flex flex-wrap gap-2">
                  {activePassage.glossary.map((g) => (
                    <button
                      key={g.lemma}
                      type="button"
                      onClick={() => {
                        setSelectedGlossary(g);
                        setVocabToast(null);
                      }}
                      className={`px-3 py-1.5 rounded-full text-sm border cursor-pointer min-h-[38px] ${
                        selectedGlossary?.lemma === g.lemma
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      {g.surface}
                    </button>
                  ))}
                </div>

                {selectedGlossary && (
                  <div className="retoma-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-base">
                        {selectedGlossary.lemma}{' '}
                        {selectedGlossary.gender !== 'n/a' && (
                          <span className="font-stat text-xs text-[var(--ink-muted)]">
                            ({selectedGlossary.gender}.)
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[var(--ink-muted)]">{selectedGlossary.english}</p>
                    </div>
                    <button
                      id="extract-vocab-fsrs-btn"
                      type="button"
                      onClick={() => void handleExtractGlossaryItem(selectedGlossary)}
                      className="retoma-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Track in FSRS</span>
                    </button>
                  </div>
                )}

                {vocabToast && (
                  <p className="text-xs text-[var(--accent)] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>{vocabToast}</span>
                  </p>
                )}
              </div>
            )}

            {/* Comprehension Questions */}
            {activePassage.questions.length > 0 && (
              <div className="border-t border-[var(--border)] pt-5 space-y-4">
                <h2 className="text-xl font-semibold">Comprehension Check</h2>
                {activePassage.questions.map((q) => {
                  const res = qResults[q.id];
                  return (
                    <div key={q.id} className="border border-[var(--border)] rounded-xl p-4 space-y-3">
                      <p className="font-medium text-sm sm:text-base">{q.questionEs}</p>
                      {q.kind === 'choice' && q.optionsEs ? (
                        <div className="space-y-2">
                          {q.optionsEs.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => void handleAnswerQuestion(q.id, opt)}
                              className="w-full text-left p-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-sm cursor-pointer min-h-[44px]"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={qAnswers[q.id] ?? ''}
                            onChange={(e) =>
                              setQAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Responde brevemente en español..."
                            className="retoma-input flex-1 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => void handleAnswerQuestion(q.id)}
                            className="retoma-btn-primary px-4 py-2 text-sm shrink-0"
                          >
                            Check
                          </button>
                        </div>
                      )}
                      {res && (
                        <p
                          className={`text-xs p-2.5 rounded-lg ${
                            res.correct ? 'bg-[var(--accent-soft)]' : 'bg-[var(--warn-soft)]'
                          }`}
                        >
                          {res.note}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Written & Spoken Summary */}
            <form
              onSubmit={handleSubmitSummary}
              className="border-t border-[var(--border)] pt-5 space-y-3"
            >
              <h2 className="text-xl font-semibold">Written or Spoken Summary</h2>
              <p className="text-sm">{activePassage.summaryPromptEs}</p>
              <p className="text-xs text-[var(--ink-muted)]">{activePassage.summaryPromptEn}</p>
              <textarea
                id="reading-summary-input"
                rows={3}
                value={summaryText}
                onChange={(e) => {
                  setSummaryMode('written');
                  setSummaryText(e.target.value);
                }}
                placeholder="Escribe o dicta tu resumen en español..."
                className="retoma-input w-full text-sm"
              />
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="submit"
                  disabled={!summaryText.trim()}
                  className="retoma-btn-primary px-5 py-2 text-sm"
                >
                  Save & Evaluate Summary
                </button>
                <button
                  type="button"
                  onClick={toggleDictation}
                  className="retoma-btn-secondary px-4 py-2 text-sm inline-flex items-center gap-1.5"
                >
                  <Mic className="w-4 h-4" />
                  <span>
                    {isDictating
                      ? 'Stop Spoken Summary'
                      : isSpeechRecognitionSupported()
                        ? 'Spoken Summary (Mic)'
                        : 'Mic unavailable in browser'}
                  </span>
                </button>
              </div>
              {summaryFeedback && (
                <p className="text-xs text-[var(--accent)]">{summaryFeedback}</p>
              )}
            </form>
          </article>
        )}
      </div>
    </div>
  );
};
