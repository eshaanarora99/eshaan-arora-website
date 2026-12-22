import type {
  ConversationScenario,
  CurriculumBundle,
  DiagnosticItem,
  GrammarConcept,
  Lexeme,
  ListeningActivity,
  ReadingPassage,
} from '../types/domain';

let cachedBundle: CurriculumBundle | null = null;

async function fetchJson<T>(relativePath: string): Promise<T> {
  const base = import.meta.env.BASE_URL || '/lab/retoma/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const response = await fetch(`${normalizedBase}${relativePath}`);
  if (!response.ok) {
    throw new Error(`Failed to load curriculum asset ${relativePath} (HTTP ${response.status})`);
  }
  return (await response.json()) as T;
}

export async function loadCurriculumBundle(): Promise<CurriculumBundle> {
  if (cachedBundle) return cachedBundle;

  const [manifest, vocabulary, grammar, passages, listeningActivities, diagnosticItems, scenarios] =
    await Promise.all([
      fetchJson<{ version: string; generatedAt: string }>('content/curriculum-manifest.json'),
      fetchJson<Lexeme[]>('content/vocabulary.json'),
      fetchJson<GrammarConcept[]>('content/grammar.json'),
      fetchJson<ReadingPassage[]>('content/passages.json'),
      fetchJson<ListeningActivity[]>('content/listening.json'),
      fetchJson<DiagnosticItem[]>('content/diagnostic-items.json'),
      fetchJson<ConversationScenario[]>('content/conversation-scenarios.json'),
    ]);

  cachedBundle = {
    version: manifest.version,
    generatedAt: manifest.generatedAt,
    vocabulary,
    grammar,
    passages,
    listeningActivities,
    diagnosticItems,
    scenarios,
    // Benchmark suite is loaded directly by automated tests/QA scripts, not needed on browser boot
    benchmark: [],
  };
  return cachedBundle;
}
