import type {
  DialectPreference,
  ErrorCategory,
  FeedbackIssue,
} from '../types/domain';
import { normalizePreserveAccents } from './spanishText';

export interface AnalysisResult {
  issues: FeedbackIssue[];
  objectiveErrorCount: number;
  regionalVariantCount: number;
  recastEs?: string;
}

interface RuleDefinition {
  id: string;
  pattern: RegExp;
  category: ErrorCategory;
  penalized: boolean;
  conceptId?: string;
  voiceOnly?: boolean;
  suggestion: (match: RegExpMatchArray) => string | undefined;
  explanationEn: string;
}

const RULES: RuleDefinition[] = [
  // ---- Valid regional variations (NEVER penalized) ----
  {
    id: 'reg-voseo',
    pattern: /\b(?:vos\s+(?:sos|ten[eé]s|sab[eé]s|pod[eé]s|quer[eé]s|hac[eé]s|ven[ií]s|habl[aá]s)|che\b)/i,
    category: 'regional_variation',
    penalized: false,
    suggestion: () => undefined,
    explanationEn: 'Valid Rioplatense / voseo Spanish. Recognized and accepted without penalty.',
  },
  {
    id: 'reg-vosotros',
    pattern: /\b(?:vosotros|vosotras|[a-zñáéíóú]+(?:[aá]is|[eé]is)|ordenador)\b/i,
    category: 'regional_variation',
    penalized: false,
    suggestion: () => undefined,
    explanationEn: 'Valid Peninsular (Spain) Spanish morphology/lexicon. Accepted without penalty.',
  },
  {
    id: 'reg-mexico',
    pattern: /\b(?:ahorita|platicar|computadora|renta|camión|camion)\b/i,
    category: 'regional_variation',
    penalized: false,
    suggestion: () => undefined,
    explanationEn: 'Valid Mexican / North-Central Latin American lexical usage. Accepted without penalty.',
  },
  {
    id: 'reg-colombia',
    pattern: /\b(?:ch[eé]vere|arriendo|tinto|parce)\b/i,
    category: 'regional_variation',
    penalized: false,
    suggestion: () => undefined,
    explanationEn: 'Valid Colombian / Andean lexical usage. Accepted without penalty.',
  },

  // ---- Possible speech-to-text homophone transcription slips (voice channel) ----
  {
    id: 'stt-haber-aver',
    pattern: /\bhaber\s+si\b/i,
    category: 'transcription_possible',
    penalized: false,
    voiceOnly: true,
    suggestion: () => 'a ver si',
    explanationEn: 'Likely speech-to-text homophone ("haber si" vs. "a ver si"). Not counted as an objective speaking error.',
  },
  {
    id: 'stt-he-echo',
    pattern: /\b(?:he|has|ha|hemos|han|había|habia)\s+echo\b/i,
    category: 'transcription_possible',
    penalized: false,
    voiceOnly: true,
    suggestion: (m) => m[0].replace(/\becho\b/i, 'hecho'),
    explanationEn: 'Likely speech-to-text homophone ("echo" vs. past participle "hecho").',
  },
  {
    id: 'stt-valla-vaya',
    pattern: /\b(?:que|ojal[aá]\s+que?)\s+valla\b/i,
    category: 'transcription_possible',
    penalized: false,
    voiceOnly: true,
    suggestion: (m) => m[0].replace(/\bvalla\b/i, 'vaya'),
    explanationEn: 'Likely speech-to-text homophone ("valla" fence vs. subjunctive "vaya").',
  },

  // ---- Objective Grammar: Ser vs Estar ----
  {
    id: 'ser-estar-state',
    pattern: /\b(soy|eres|es|somos|son)\s+(?:muy\s+|bastante\s+|un\s+poco\s+)?(cansad[oa]s?|agotad[oa]s?|enferm[oa]s?|preocupad[oa]s?|ocupad[oa]s?|content[oa]s?|tristes?\s+hoy)\b/i,
    category: 'objective_grammar',
    penalized: true,
    conceptId: 'gram-ser-estar',
    suggestion: (m) => {
      const map: Record<string, string> = {
        soy: 'estoy',
        eres: 'estás',
        es: 'está',
        somos: 'estamos',
        son: 'están',
      };
      const replacement = map[m[1].toLowerCase()] ?? 'estoy';
      return m[0].replace(new RegExp(`^${m[1]}`, 'i'), replacement);
    },
    explanationEn: 'Physical and temporary emotional states (cansado, agotado, enfermo, ocupado) use "estar", not "ser".',
  },
  {
    id: 'ser-estar-event',
    pattern: /\b(la\s+(?:reuni[oó]n|fiesta|conferencia|clase|boda|presentaci[oó]n)|el\s+(?:evento|seminario|concierto|partido))\s+est[aá]\s+en\b/i,
    category: 'objective_grammar',
    penalized: true,
    conceptId: 'gram-ser-estar',
    suggestion: (m) => m[0].replace(/\best[aá]\b/i, 'es'),
    explanationEn: 'Locations of scheduled events ("takes place in") use "ser" (es en), whereas physical objects/buildings use "estar".',
  },

  // ---- Objective Prepositions: Por vs Para & Verb Regimes ----
  {
    id: 'prep-gracias-para',
    pattern: /\bgracias\s+para\b/i,
    category: 'preposition',
    penalized: true,
    conceptId: 'gram-por-para',
    suggestion: () => 'gracias por',
    explanationEn: 'Expressions of gratitude always take "por" (motive/exchange), never "para".',
  },
  {
    id: 'prep-depender-en',
    pattern: /\b(depend\w+)\s+en\b/i,
    category: 'preposition',
    penalized: true,
    conceptId: 'gram-prepositions-regimes',
    suggestion: (m) => `${m[1]} de`,
    explanationEn: '"Depender" governs the preposition "de" (depender de), not "en".',
  },
  {
    id: 'prep-consistir-de',
    pattern: /\b(consist\w+)\s+de\b/i,
    category: 'preposition',
    penalized: true,
    conceptId: 'gram-prepositions-regimes',
    suggestion: (m) => `${m[1]} en`,
    explanationEn: '"Consistir" governs the preposition "en" (consistir en).',
  },
  {
    id: 'prep-sonar-sobre',
    pattern: /\b(sueñ\w+|soñ\w+)\s+(?:sobre|de)\b/i,
    category: 'preposition',
    penalized: true,
    conceptId: 'gram-prepositions-regimes',
    suggestion: (m) => `${m[1]} con`,
    explanationEn: '"Soñar" pairs with "con" (soñar con).',
  },

  // ---- Objective Conjugation & Mood Errors ----
  {
    id: 'conj-sabo',
    pattern: /\bsabo\b/i,
    category: 'conjugation',
    penalized: true,
    conceptId: 'gram-verb-irregular-stems',
    suggestion: () => 'sé',
    explanationEn: 'First-person singular present of "saber" is irregular: "sé" (never *sabo).',
  },
  {
    id: 'conj-poni',
    pattern: /(?<![A-Za-zÁÉÍÓÚáéíóúÑñÜü])pon[ií](?![A-Za-zÁÉÍÓÚáéíóúÑñÜü])/i,
    category: 'conjugation',
    penalized: true,
    conceptId: 'gram-verb-irregular-stems',
    suggestion: () => 'puse',
    explanationEn: '"Poner" uses the strong preterite stem "pus-": "puse" (never *poní).',
  },
  {
    id: 'conj-haci',
    pattern: /(?<![A-Za-zÁÉÍÓÚáéíóúÑñÜü])hac[ií](?![A-Za-zÁÉÍÓÚáéíóúÑñÜü])/i,
    category: 'conjugation',
    penalized: true,
    conceptId: 'gram-verb-irregular-stems',
    suggestion: () => 'hice',
    explanationEn: '"Hacer" uses the strong preterite "hice", not *hací.',
  },
  {
    id: 'conj-escribido',
    pattern: /\bescribido\b/i,
    category: 'conjugation',
    penalized: true,
    conceptId: 'gram-compound-tenses',
    suggestion: () => 'escrito',
    explanationEn: 'Irregular past participle of "escribir" is "escrito".',
  },
  {
    id: 'conj-subj-espero',
    pattern: /\b(espero|ojal[aá]|dudo|no\s+creo|es\s+importante|es\s+imprescindible|es\s+necesario)\s+que\s+(?:t[uú]\s+|usted\s+|él\s+|ella\s+|el\s+\w+\s+|la\s+\w+\s+)?(tienes|vas|haces|puedes|sabes|baja|sube|llega|viene|est[aá]s|eres)\b/i,
    category: 'conjugation',
    penalized: true,
    conceptId: 'gram-subjunctive-triggers',
    suggestion: (m) => {
      const subjMap: Record<string, string> = {
        tienes: 'tengas',
        vas: 'vayas',
        haces: 'hagas',
        puedes: 'puedas',
        sabes: 'sepas',
        baja: 'baje',
        sube: 'sube→suba',
        llega: 'llegue',
        viene: 'venga',
        estás: 'estés',
        estas: 'estés',
        eres: 'seas',
      };
      const fixed = subjMap[m[2].toLowerCase()] ?? m[2];
      return m[0].replace(new RegExp(`\\b${m[2]}\\b`, 'i'), fixed.includes('→') ? fixed.split('→')[1] : fixed);
    },
    explanationEn: 'Expressions of desire, doubt, or value judgment + "que" require the subjunctive mood.',
  },
  {
    id: 'conj-si-conditional',
    pattern: /\bsi\s+(?:yo\s+|t[uú]\s+|él\s+|ella\s+|nosotros\s+)?(tendr[ií]a|podr[ií]a|har[ií]a|ser[ií]a|estar[ií]a|sabr[ií]a|vendr[ií]a)\b/i,
    category: 'conjugation',
    penalized: true,
    conceptId: 'gram-conditionals',
    suggestion: (m) => {
      const impSubj: Record<string, string> = {
        tendría: 'tuviera',
        tendria: 'tuviera',
        podría: 'pudiera',
        podria: 'pudiera',
        haría: 'hiciera',
        haria: 'hiciera',
        sería: 'fuera',
        seria: 'fuera',
        estaría: 'estuviera',
        estaria: 'estuviera',
        sabría: 'supiera',
        sabria: 'supiera',
        vendría: 'viniera',
        vendria: 'viniera',
      };
      const target = impSubj[m[1].toLowerCase()] ?? m[1];
      return m[0].replace(new RegExp(`\\b${m[1]}\\b`, 'i'), target);
    },
    explanationEn: 'Counterfactual "si" clauses require the imperfect subjunctive (-ra/-se), not the conditional.',
  },

  // ---- Objective Agreement & Pronouns ----
  {
    id: 'agr-greek-ma',
    pattern: /\b(la|una|esta|esa|mucha)\s+(problema|sistema|programa|tema|clima|idioma|dilema)\b/i,
    category: 'objective_grammar',
    penalized: true,
    conceptId: 'gram-agreement-exceptions',
    suggestion: (m) => {
      const artMap: Record<string, string> = {
        la: 'el',
        una: 'un',
        esta: 'este',
        esa: 'ese',
        mucha: 'mucho',
      };
      return `${artMap[m[1].toLowerCase()] ?? 'el'} ${m[2]}`;
    },
    explanationEn: 'Greek-origin nouns ending in -ma (problema, sistema, tema, programa) are masculine.',
  },
  {
    id: 'agr-le-lo',
    pattern: /\b(le|les)\s+(lo|la|los|las)\b/i,
    category: 'objective_grammar',
    penalized: true,
    conceptId: 'gram-object-pronouns',
    suggestion: (m) => `se ${m[2].toLowerCase()}`,
    explanationEn: 'When third-person indirect "le/les" precedes direct "lo/la/los/las", it changes to "se".',
  },

  // ---- Objective False Friends / Lexical Mistakes ----
  {
    id: 'lex-embarazada',
    pattern: /\b(?:muy|tan|un\s+poco|bastante)\s+embarazad[oa]\b/i,
    category: 'vocabulary',
    penalized: true,
    suggestion: () => 'avergonzado/a (o "me dio vergüenza")',
    explanationEn: '"Embarazada" means pregnant (false friend); for embarrassed, use "avergonzado/a" or "me dio pena/vergüenza".',
  },
  {
    id: 'lex-soportar-support',
    pattern: /\bsoportar\s+(?:a\s+mi\s+familia|el\s+proyecto|la\s+propuesta)\b/i,
    category: 'vocabulary',
    penalized: true,
    suggestion: (m) => m[0].replace(/\bsoportar\b/i, 'apoyar'),
    explanationEn: '"Soportar" usually means to tolerate/endure; to support a person or proposal, use "apoyar".',
  },

  // ---- Unnatural but understandable (non-penalized coaching) ----
  {
    id: 'unnat-hacer-sentido',
    pattern: /\b(hace|hacen|hizo|hac[ií]a)\s+(?:mucho\s+|bastante\s+|poco\s+)?sentido\b/i,
    category: 'unnatural_expression',
    penalized: false,
    suggestion: (m) => m[0].replace(/^(hace|hacen|hizo|hac[ií]a)/i, 'tiene'),
    explanationEn: '"Hacer sentido" is completely understood (and heard in contact varieties), though "tener sentido" is more idiomatic across Spanish.',
  },
  {
    id: 'style-para-duration',
    pattern: /\bestoy\s+\w+ando\s+[\w\s]{0,20}\bpara\s+\w+\s+(?:a[ñn]os|meses|semanas|horas)\b/i,
    category: 'stylistic_optional',
    penalized: false,
    conceptId: 'gram-idiomatic-periphrasis',
    suggestion: () => 'Llevo [tiempo] + gerundio',
    explanationEn: 'For an action started in the past and continuing now, "llevar + tiempo + gerundio" sounds much more natural.',
  },
];

export function analyzeSpanishText(
  text: string,
  options: {
    dialect?: DialectPreference;
    inputChannel?: 'text' | 'voice';
  } = {},
): AnalysisResult {
  const inputChannel = options.inputChannel ?? 'text';
  const cleaned = text.trim();
  if (!cleaned) {
    return { issues: [], objectiveErrorCount: 0, regionalVariantCount: 0 };
  }

  const issues: FeedbackIssue[] = [];
  let recast = cleaned;
  let recastChanged = false;

  for (const rule of RULES) {
    if (rule.voiceOnly && inputChannel !== 'voice') {
      // In typed text, "haber si" or "he echo" is treated as objective spelling/grammar
      if (rule.id === 'stt-haber-aver' && rule.pattern.test(cleaned)) {
        const match = cleaned.match(rule.pattern)!;
        issues.push({
          category: 'objective_grammar',
          penalized: true,
          span: match[0],
          suggestion: 'a ver si',
          explanationEn: 'Distinguish "a ver" (let’s see) from the auxiliary verb "haber".',
        });
      }
      continue;
    }

    const match = cleaned.match(rule.pattern);
    if (!match) continue;

    const suggestion = rule.suggestion(match);
    issues.push({
      category: rule.category,
      penalized: rule.penalized,
      span: match[0],
      suggestion,
      explanationEn: rule.explanationEn,
      conceptId: rule.conceptId,
    });

    if (rule.penalized && suggestion && !suggestion.includes('(')) {
      recast = recast.replace(match[0], suggestion);
      recastChanged = true;
    }
  }

  // Deduplicate regional notes if multiple dialect words occur in one sentence
  const seenKey = new Set<string>();
  const deduped = issues.filter((issue) => {
    const key = `${issue.category}:${normalizePreserveAccents(issue.span)}`;
    if (seenKey.has(key)) return false;
    seenKey.add(key);
    return true;
  });

  const objectiveErrorCount = deduped.filter((i) => i.penalized).length;
  const regionalVariantCount = deduped.filter((i) => i.category === 'regional_variation').length;

  return {
    issues: deduped,
    objectiveErrorCount,
    regionalVariantCount,
    recastEs: recastChanged ? recast : undefined,
  };
}
