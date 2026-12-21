import React, { useMemo, useState } from 'react';
import { Plus, Search, Upload, Volume2 } from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import type { CefrLevel, VocabFacet } from '../types/domain';
import { ALL_VOCAB_FACETS, estimateRetrievability } from '../engine/fsrs';
import { speakSpanish } from '../speech/speechService';

export const LibraryView: React.FC = () => {
  const {
    allLexemes,
    vocabCards,
    profile,
    ensureVocabTracked,
    addCustomVocabulary,
    setActiveTab,
    setPracticeSubmode,
  } = useRetoma();

  const [query, setQuery] = useState('');
  const [cefrFilter, setCefrFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [lemmaInput, setLemmaInput] = useState('');
  const [englishInput, setEnglishInput] = useState('');
  const [exampleInput, setExampleInput] = useState('');
  const [genderInput, setGenderInput] = useState<'m' | 'f' | 'n/a'>('n/a');
  const [bulkCsv, setBulkCsv] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const cardsByLexeme = useMemo(() => {
    const map = new Map<string, Map<VocabFacet, (typeof vocabCards)[number]>>();
    for (const c of vocabCards) {
      const inner = map.get(c.lexemeId) ?? new Map();
      inner.set(c.facet, c);
      map.set(c.lexemeId, inner);
    }
    return map;
  }, [vocabCards]);

  const filteredLexemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allLexemes.filter((l) => {
      if (cefrFilter !== 'ALL' && l.cefr !== cefrFilter) return false;
      if (!q) return true;
      return (
        l.lemma.toLowerCase().includes(q) ||
        l.english.toLowerCase().includes(q) ||
        l.topics.some((t) => t.includes(q))
      );
    });
  }, [allLexemes, query, cefrFilter]);

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await addCustomVocabulary({
      lemma: lemmaInput,
      english: englishInput,
      exampleEs: exampleInput,
      gender: genderInput,
      source: 'user_import',
    });
    setStatusMsg(res.message);
    if (res.added) {
      setLemmaInput('');
      setEnglishInput('');
      setExampleInput('');
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkCsv
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 25); // Cap per import to prevent excessive card creation
    let added = 0;
    let skipped = 0;
    for (const line of lines) {
      const [lemma, english, exampleEs = ''] = line.split(',').map((s) => s.trim());
      if (!lemma || !english) {
        skipped += 1;
        continue;
      }
      const res = await addCustomVocabulary({
        lemma,
        english,
        exampleEs,
        source: 'user_import',
      });
      if (res.added) added += 1;
      else skipped += 1;
    }
    setStatusMsg(
      `Imported ${added} new lexeme(s), skipped ${skipped} duplicate or invalid line(s) (capped at 25 per batch to prevent FSRS card overload).`,
    );
    setBulkCsv('');
    setShowBulk(false);
  };

  return (
    <div className="space-y-6">
      <header className="pb-2 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
            Lexicon & 4-Facet FSRS Deck
          </p>
          <h1 className="text-3xl font-semibold mt-1">Spanish Library</h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            {allLexemes.length} contextual entries · {vocabCards.length} tracked FSRS facet cards
            (recognition, recall, production, listening).
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('practice');
              setPracticeSubmode('vocab_review');
            }}
            className="retoma-btn-primary px-4 py-2 text-xs"
          >
            Review Due Cards →
          </button>
          <button
            type="button"
            onClick={() => setShowBulk((v) => !v)}
            className="retoma-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>CSV Import</span>
          </button>
        </div>
      </header>

      {/* Add Single Custom Word */}
      <form onSubmit={handleAddWord} className="retoma-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Add Contextual Vocabulary (Deduplicated)</h2>
          <span className="text-[11px] text-[var(--ink-muted)]">
            Duplicates merge automatically without creating redundant cards
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            id="lib-add-lemma"
            type="text"
            value={lemmaInput}
            onChange={(e) => setLemmaInput(e.target.value)}
            placeholder="Spanish lemma (e.g. desenlace)"
            className="retoma-input sm:col-span-3 text-sm"
            required
          />
          <input
            id="lib-add-english"
            type="text"
            value={englishInput}
            onChange={(e) => setEnglishInput(e.target.value)}
            placeholder="English meaning"
            className="retoma-input sm:col-span-3 text-sm"
            required
          />
          <input
            id="lib-add-example"
            type="text"
            value={exampleInput}
            onChange={(e) => setExampleInput(e.target.value)}
            placeholder="Spanish example sentence (preferred)"
            className="retoma-input sm:col-span-4 text-sm"
          />
          <select
            aria-label="Grammatical gender"
            value={genderInput}
            onChange={(e) => setGenderInput(e.target.value as 'm' | 'f' | 'n/a')}
            className="retoma-input sm:col-span-2 text-sm"
          >
            <option value="n/a">Gender: n/a</option>
            <option value="m">Masculine (el)</option>
            <option value="f">Feminine (la)</option>
          </select>
        </div>
        <div className="flex items-center justify-between gap-3">
          <button
            id="lib-add-submit"
            type="submit"
            className="retoma-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add & Schedule FSRS</span>
          </button>
          {statusMsg && <p className="text-xs text-[var(--accent)]">{statusMsg}</p>}
        </div>
      </form>

      {showBulk && (
        <form onSubmit={handleBulkImport} className="retoma-card p-5 space-y-3">
          <h2 className="text-lg font-semibold">Import CSV List (max 25 per batch)</h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Format one per line: <code>lemma, english meaning, optional Spanish example sentence</code>
          </p>
          <textarea
            rows={4}
            value={bulkCsv}
            onChange={(e) => setBulkCsv(e.target.value)}
            placeholder="matizar, to nuance or qualify, Conviene matizar esa afirmación."
            className="retoma-input w-full text-sm font-stat"
          />
          <button type="submit" className="retoma-btn-primary px-4 py-2 text-xs">
            Validate & Import Batch
          </button>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Spanish lemma, English gloss, or topic (e.g. economics, astronomy)..."
            className="retoma-input w-full pl-10 text-sm"
          />
        </div>
        <select
          aria-label="Filter vocabulary by CEFR"
          value={cefrFilter}
          onChange={(e) => setCefrFilter(e.target.value as 'ALL' | CefrLevel)}
          className="retoma-input text-sm sm:w-36"
        >
          <option value="ALL">All CEFR</option>
          <option value="B1">B1</option>
          <option value="B2">B2</option>
          <option value="C1">C1</option>
        </select>
      </div>

      {/* Lexeme Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredLexemes.map((lex) => {
          const facetsMap = cardsByLexeme.get(lex.id);
          const trackedCount = facetsMap?.size ?? 0;

          return (
            <article key={lex.id} className="retoma-card p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-editorial text-xl font-semibold">{lex.lemma}</h3>
                    {lex.gender !== 'n/a' && (
                      <span className="font-stat text-[11px] text-[var(--ink-muted)]">
                        ({lex.gender}.)
                      </span>
                    )}
                    <span className="font-stat text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                      {lex.cefr}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-muted)]">{lex.english}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Listen to ${lex.lemma}`}
                  onClick={() =>
                    speakSpanish(lex.exampleEs, { dialect: profile?.dialect ?? 'es-419' })
                  }
                  className="p-2 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs leading-relaxed">{lex.exampleEs}</p>
              {lex.collocations.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {lex.collocations.slice(0, 3).map((c) => (
                    <span
                      key={c}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              {/* 4-Facet Status Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                <div className="flex flex-wrap gap-1">
                  {ALL_VOCAB_FACETS.map((facet) => {
                    const card = facetsMap?.get(facet);
                    const rPct = card && card.reps > 0 ? Math.round(estimateRetrievability(card) * 100) : null;
                    return (
                      <span
                        key={facet}
                        className={`font-stat text-[10px] px-2 py-0.5 rounded ${
                          card
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {facet.slice(0, 4)}
                        {rPct !== null ? ` ${rPct}%` : card ? ' •' : ''}
                      </span>
                    );
                  })}
                </div>
                {trackedCount < 4 && (
                  <button
                    type="button"
                    onClick={async () => {
                      const added = await ensureVocabTracked(lex.id, ALL_VOCAB_FACETS, 'curriculum');
                      setStatusMsg(`Tracked ${added} additional facet(s) for "${lex.lemma}".`);
                    }}
                    className="text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    + Track all 4 facets
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
