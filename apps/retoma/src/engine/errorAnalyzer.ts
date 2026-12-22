import type {
  AbstainedRuleNote,
  DialectPreference,
  ErrorCategory,
  FeedbackIssue,
} from '../types/domain';
import { normalizePreserveAccents } from './spanishText';

export interface AnalysisResult {
  issues: FeedbackIssue[];
  abstainedRules: AbstainedRuleNote[];
  objectiveErrorCount: number;
  regionalVariantCount: number;
  recastEs?: string;
}

const WORD_START = '(?<![A-Za-zÁÉÍÓÚáéíóúÑñÜü])';
const WORD_END = '(?![A-Za-zÁÉÍÓÚáéíóúÑñÜü])';

// Epistemic / interrogative predicates that govern embedded yes-no "si" ("whether"),
// where the conditional is 100% grammatical (e.g., "No sé si podría ir mañana").
const EMBEDDED_SI_GOVERNORS = new RegExp(
  `${WORD_START}(?:no\\s+)?(?:s[eé]|sabes|sabe|sabemos|saben|sab[ií]a\\w*|saber|pregunt[oóae]\\w*|dud[oóae]\\w*|ver|veo|vemos|averigu\\w*|ignor\\w*|confirm\\w*|comprob\\w*|decid\\w*|dec[ií]r|dime|diga\\w*|pens\\w*|imagin\\w*|depende\\s+de|importa|cuestion\\w*)${WORD_END}\\s*$`,
  'i',
);

// Spanish adverbial "en"-phrases that legally intervene between "depender" and "de/del"
// (e.g., "Depende en gran medida del precio", "Depende en parte de la muestra").
const INTERVENING_EN_ADVERBIALS = new RegExp(
  `^en\\s+(?:gran\\s+medida|buena\\s+medida|mayor\\s+medida|menor\\s+medida|parte|realidad|general|principio|teor[ií]a|esencia|efecto|[uú]ltima\\s+instancia|muchos\\s+casos|todo\\s+caso|cierto\\s+modo|cierta\\s+forma|su\\s+mayor[ií]a|definitiva|concreto|el\\s+fondo|esencia|particular|especial)${WORD_END}`,
  'i',
);

// Determiners / noun modifiers that indicate a following noun ("un poni", "mi poni") rather than a verb
const NOUN_DETERMINERS_BEFORE = new RegExp(
  `${WORD_START}(?:un|el|mi|tu|su|este|ese|aquel|otro|alg[uú]n|ning[uú]n|cada|buen|peque[ñn]o|gran|al|del|de\\s+un|con\\s+un|para\\s+un)${WORD_END}\\s*$`,
  'i',
);

// Unambiguously feminine singular nouns (excluding stressed initial /a/ nouns like agua/área/aula/arma/alma/águila
// and excluding dual-gender nouns like capital/orden/frente/cometa/guía/policía/modelo/colega/analista)
const UNAMBIGUOUS_FEMININE_NOUNS = new Set([
  'tienda', 'casa', 'escuela', 'oficina', 'ciudad', 'playa', 'universidad', 'biblioteca',
  'estación', 'estacion', 'mesa', 'silla', 'puerta', 'ventana', 'comida', 'cena', 'tarde',
  'noche', 'semana', 'persona', 'empresa', 'película', 'pelicula', 'pregunta', 'respuesta',
  'historia', 'familia', 'calle', 'plaza', 'iglesia', 'montaña', 'montana', 'cocina',
  'habitación', 'habitacion', 'información', 'informacion', 'decisión', 'decision',
  'situación', 'situacion', 'reunión', 'reunion', 'solución', 'solucion', 'opinión', 'opinion',
  'conversación', 'conversacion', 'inversión', 'inversion', 'inflación', 'inflacion',
  'vivienda', 'muestra', 'ventaja', 'trayectoria', 'autonomía', 'autonomia', 'avería', 'averia',
  'infraestructura', 'incertidumbre', 'escasez', 'coyuntura', 'órbita', 'orbita',
  'atmósfera', 'atmosfera', 'tarea', 'ropa', 'gente', 'mano', 'mujer', 'madre', 'hija',
  'hermana', 'amiga', 'carretera', 'ruta', 'maleta', 'carta', 'hoja', 'carpeta', 'llave',
  'tasa', 'hipótesis', 'hipotesis', 'conclusión', 'conclusion', 'estrategia', 'novela',
]);

// Unambiguously masculine singular nouns (including Greek -ma nouns & core masculine lexicon)
const UNAMBIGUOUS_MASCULINE_NOUNS = new Set([
  'problema', 'sistema', 'programa', 'tema', 'clima', 'idioma', 'dilema', 'planeta',
  'mapa', 'día', 'dia', 'sofá', 'sofa', 'libro', 'trabajo', 'tiempo', 'dinero', 'año',
  'mundo', 'país', 'pais', 'lugar', 'hombre', 'padre', 'hijo', 'hermano', 'amigo',
  'coche', 'auto', 'automóvil', 'automovil', 'tren', 'vuelo', 'aeropuerto', 'hotel',
  'restaurante', 'mercado', 'edificio', 'barrio', 'precio', 'costo', 'dato', 'análisis',
  'analisis', 'proyecto', 'informe', 'contrato', 'alquiler', 'acuerdo', 'sesgo', 'matiz',
  'umbral', 'entorno', 'desenlace', 'espectro', 'imprevisto', 'presupuesto', 'telescopio',
  'poni', 'archivo', 'correo', 'equipo', 'banco', 'gobierno', 'pueblo', 'viaje', 'curso',
]);

// Collective singular nouns where plural agreement can arise via synesis (abstain!)
const COLLECTIVE_SINGULAR_NOUNS = new Set([
  'gente', 'mayoría', 'mayoria', 'minoría', 'minoria', 'familia', 'equipo', 'grupo',
  'público', 'publico', 'personal', 'mitad', 'resto', 'parte', 'serie', 'cantidad',
  'multitud', 'pueblo', 'gobierno', 'audiencia', 'comunidad', 'clase', 'pareja', 'docena',
]);

// Singular 3rd-person finite verbs (unambiguously 3sg) -> plural 3rd-person correction
const SINGULAR_TO_PLURAL_VERB: Record<string, string> = {
  está: 'están',
  esta: 'están',
  es: 'son',
  tiene: 'tienen',
  va: 'van',
  hace: 'hacen',
  puede: 'pueden',
  quiere: 'quieren',
  sabe: 'saben',
  debe: 'deben',
  ha: 'han',
  trabaja: 'trabajan',
  vive: 'viven',
  habla: 'hablan',
  llega: 'llegan',
  viene: 'vienen',
  sale: 'salen',
  cree: 'creen',
  piensa: 'piensan',
  necesita: 'necesitan',
};

const PLURAL_TO_SINGULAR_VERB: Record<string, string> = {
  están: 'está',
  estan: 'está',
  son: 'es',
  tienen: 'tiene',
  van: 'va',
  hacen: 'hace',
  pueden: 'puede',
  quieren: 'quiere',
  saben: 'sabe',
  deben: 'debe',
  han: 'ha',
  trabajan: 'trabaja',
  viven: 'vive',
  hablan: 'habla',
  llegan: 'llega',
  vienen: 'viene',
  salen: 'sale',
};

// Prepositions that mark a following NP as a PP modifier rather than clause subject
const PREPOSITIONS_BEFORE_NP = new Set([
  'de', 'del', 'en', 'con', 'por', 'para', 'sobre', 'entre', 'hacia', 'desde', 'sin',
  'tras', 'contra', 'según', 'segun', 'mediante', 'durante', 'a', 'al', 'ante', 'bajo',
]);

// Clause boundary starters where an NP is reliably the grammatical subject
const CLAUSE_BOUNDARY_PRECEDING = new RegExp(
  `(?:^|[.!?;:,]\\s*|(?:^|\\s)(?:que|porque|aunque|cuando|mientras|pero|sino|adem[aá]s|entonces|luego|donde|si)\\s+)$`,
  'i',
);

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
    return { issues: [], abstainedRules: [], objectiveErrorCount: 0, regionalVariantCount: 0 };
  }

  const issues: FeedbackIssue[] = [];
  const abstainedRules: AbstainedRuleNote[] = [];
  let recast = cleaned;
  let recastChanged = false;

  const pushIssue = (issue: FeedbackIssue, applyRecast = true) => {
    issues.push(issue);
    if (applyRecast && issue.penalized && issue.suggestion && !issue.suggestion.includes('(')) {
      recast = recast.replace(issue.span, issue.suggestion);
      recastChanged = true;
    }
  };

  // ==========================================================================
  // 1. VALID REGIONAL VARIATIONS (Informational only — NEVER penalized)
  // ==========================================================================
  const regionalPatterns: Array<{ pattern: RegExp; note: string }> = [
    {
      pattern: new RegExp(
        `${WORD_START}(?:vos\\s+(?:sos|ten[eé]s|sab[eé]s|pod[eé]s|quer[eé]s|hac[eé]s|ven[ií]s|habl[aá]s)|che)${WORD_END}`,
        'i',
      ),
      note: 'Valid Rioplatense / voseo Spanish. Recognized and accepted without penalty.',
    },
    {
      pattern: new RegExp(
        `${WORD_START}(?:vosotros|vosotras|[a-zñáéíóú]+(?:[aá]is|[eé]is)|ordenador)${WORD_END}`,
        'i',
      ),
      note: 'Valid Peninsular (Spain) Spanish morphology/lexicon. Accepted without penalty.',
    },
    {
      pattern: new RegExp(`${WORD_START}(?:ahorita|platicar|computadora|renta|cami[oó]n)${WORD_END}`, 'i'),
      note: 'Valid Mexican / North-Central Latin American lexical usage. Accepted without penalty.',
    },
    {
      pattern: new RegExp(`${WORD_START}(?:ch[eé]vere|arriendo|tinto|parce)${WORD_END}`, 'i'),
      note: 'Valid Colombian / Andean lexical usage. Accepted without penalty.',
    },
  ];

  for (const reg of regionalPatterns) {
    const m = cleaned.match(reg.pattern);
    if (m) {
      pushIssue(
        {
          category: 'regional_variation',
          penalized: false,
          span: m[0],
          explanationEn: reg.note,
        },
        false,
      );
    }
  }

  // ==========================================================================
  // 2. HOMOPHONE ERRORS (Text = objective error; Voice = transcription_possible)
  // ==========================================================================
  const homophoneChecks: Array<{
    pattern: RegExp;
    fix: (m: RegExpMatchArray) => string;
    conceptId?: string;
    textCategory: ErrorCategory;
    textExplanation: string;
    voiceExplanation: string;
  }> = [
    {
      pattern: new RegExp(`${WORD_START}haber\\s+si${WORD_END}`, 'i'),
      fix: () => 'a ver si',
      textCategory: 'objective_grammar',
      textExplanation: 'Distinguish "a ver si" (let’s see if) from the auxiliary verb "haber".',
      voiceExplanation: 'Likely speech-to-text homophone ("haber si" vs. "a ver si"). Not counted as an objective speaking error.',
    },
    {
      pattern: new RegExp(
        `${WORD_START}(he|has|ha|hemos|hab[eé]is|han|hab[ií]a\\w*|habr[aáeé]\\w*|habr[ií]a\\w*|haya\\w*|hubiera\\w*|hubiese\\w*)\\s+echo${WORD_END}`,
        'i',
      ),
      fix: (m) => `${m[1]} hecho`,
      conceptId: 'gram-compound-tenses',
      textCategory: 'conjugation',
      textExplanation: 'After auxiliary "haber", use the past participle "hecho" (from hacer), not "echo" (from echar).',
      voiceExplanation: 'Likely speech-to-text homophone ("echo" vs. past participle "hecho").',
    },
    {
      pattern: new RegExp(`${WORD_START}(que|ojal[aá]\\s+que?)\\s+valla${WORD_END}`, 'i'),
      fix: (m) => `${m[1]} vaya`,
      conceptId: 'gram-subjunctive-triggers',
      textCategory: 'conjugation',
      textExplanation: 'Use the subjunctive "vaya" (from ir), not the noun "valla" (fence/billboard).',
      voiceExplanation: 'Likely speech-to-text homophone ("valla" vs. subjunctive "vaya").',
    },
  ];

  for (const hc of homophoneChecks) {
    const m = cleaned.match(hc.pattern);
    if (!m) continue;
    if (inputChannel === 'voice') {
      pushIssue(
        {
          category: 'transcription_possible',
          penalized: false,
          span: m[0],
          suggestion: hc.fix(m),
          explanationEn: hc.voiceExplanation,
          conceptId: hc.conceptId,
        },
        false,
      );
    } else {
      pushIssue({
        category: hc.textCategory,
        penalized: true,
        span: m[0],
        suggestion: hc.fix(m),
        explanationEn: hc.textExplanation,
        conceptId: hc.conceptId,
      });
    }
  }

  // ==========================================================================
  // 3. SER vs. ESTAR (With principled animacy / activity-subject abstention)
  // ==========================================================================
  const serStateRegex = new RegExp(
    `${WORD_START}(soy|eres|es|somos|sois|son)\\s+(?:muy\\s+|bastante\\s+|un\\s+poco\\s+|demasiado\\s+)?(cansad[oa]s?|agotad[oa]s?|enferm[oa]s?|preocupad[oa]s?|ocupad[oa]s?|content[oa]s?|tristes?\\s+hoy)${WORD_END}`,
    'ig',
  );
  for (const m of cleaned.matchAll(serStateRegex)) {
    const verb = m[1].toLowerCase();
    const adj = m[2].toLowerCase();
    const matchIndex = m.index ?? 0;
    const before = cleaned.slice(0, matchIndex);

    // 1st/2nd person subjects are always human experiencers (soy/eres/somos/sois)
    const isPersonalVerb = verb === 'soy' || verb === 'eres' || verb === 'somos' || verb === 'sois';
    // Explicit personal subject pronoun immediately before es/son
    const hasExplicitHumanPronoun = new RegExp(
      `${WORD_START}(?:[eé]l|ella|usted|ellos|ellas|ustedes)\\s+(?:hoy\\s+|ya\\s+|ahora\\s+|siempre\\s+|no\\s+)?$`,
      'i',
    ).test(before);

    // For 3rd-person "es/son + cansado/agotado" without explicit human pronoun:
    // Activity/infinitive/inanimate subjects ("Subir escaleras es cansado", "El viaje es cansado")
    // are completely grammatical in Spanish -> ABSTAIN rather than falsely penalizing!
    if (!isPersonalVerb && !hasExplicitHumanPronoun && /^(?:cansad|agotad)/.test(adj)) {
      abstainedRules.push({
        ruleId: 'ser-estar-state',
        span: m[0],
        reasonEn:
          'Abstained: 3rd-person "ser cansado/agotado" is valid in Spanish when describing an activity, event, or inanimate subject (e.g., "Subir escaleras es cansado").',
      });
      continue;
    }

    if (!isPersonalVerb && !hasExplicitHumanPronoun) {
      abstainedRules.push({
        ruleId: 'ser-estar-state',
        span: m[0],
        reasonEn:
          'Abstained: subject animacy in 3rd-person "ser + adjective" could not be established unambiguously.',
      });
      continue;
    }

    const estarMap: Record<string, string> = {
      soy: 'estoy',
      eres: 'estás',
      es: 'está',
      somos: 'estamos',
      sois: 'estáis',
      son: 'están',
    };
    const replacement = estarMap[verb] ?? 'estoy';
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: m[0],
      suggestion: m[0].replace(new RegExp(`^${m[1]}`, 'i'), replacement),
      explanationEn:
        'Physical and temporary emotional states of a person (cansado, agotado, enfermo, ocupado) use "estar", not "ser".',
      conceptId: 'gram-ser-estar',
    });
  }

  // Event location with estar instead of ser:
  // ONLY flag when the complement after "en" is an unambiguous physical venue/building/place
  // (e.g., "La fiesta está en casa", "La reunión está en el hotel").
  // For figurative/state/calendar/media/abstract complements ("en marcha", "en silencio",
  // "en mi calendario", "en Spotify", "en pausa", "en curso"), semantic context justifies "estar" -> ABSTAIN!
  const PHYSICAL_VENUE_COMPLEMENT =
    '(?:(?:mi|tu|su|nuestra|vuestra|la|esta|esa)\\s+casa|casa|(?:el|la|un|una|este|esta|ese|esa)\\s+(?:hotel|auditorio|sala|sal[oó]n|teatro|estadio|museo|restaurante|caf[eé]|edificio|parque|plaza|universidad|campus|oficina|planetario|centro|barrio|gimnasio|iglesia|biblioteca|piso|cuarto|patio|jard[ií]n|calle|avenida))';

  const eventEstarEnRegex = new RegExp(
    `${WORD_START}(la\\s+(?:reuni[oó]n|fiesta|conferencia|clase|boda|presentaci[oó]n|ceremonia|charla)|el\\s+(?:evento|seminario|concierto|partido|taller|festival))\\s+(est[aá])\\s+en\\s+([^.!?;,]+)`,
    'ig',
  );
  const physicalVenueRegex = new RegExp(`^${PHYSICAL_VENUE_COMPLEMENT}${WORD_END}`, 'i');

  for (const evLoc of cleaned.matchAll(eventEstarEnRegex)) {
    const subjectNp = evLoc[1];
    const copula = evLoc[2];
    const complementTail = evLoc[3].trim();
    const venueMatch = complementTail.match(physicalVenueRegex);

    if (!venueMatch) {
      abstainedRules.push({
        ruleId: 'ser-estar-event',
        span: `${subjectNp} ${copula} en ${complementTail.split(/\s+/).slice(0, 3).join(' ')}`,
        reasonEn:
          'Abstained: "[event] está en ..." is grammatical for status/state ("en marcha", "en silencio"), calendar/listing ("en mi calendario"), or recorded media ("en Spotify"); only unambiguous physical venues require "ser".',
      });
      continue;
    }

    const venueSpan = venueMatch[0];
    const exactSpan = `${subjectNp} ${copula} en ${venueSpan}`;
    // Construct replacement from explicit capture groups so "fiesta" is NEVER mangled to "fies"!
    const exactSuggestion = `${subjectNp} es en ${venueSpan}`;
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: exactSpan,
      suggestion: exactSuggestion,
      explanationEn:
        'Physical venues where a scheduled event takes place use "ser" ("es en"), whereas physical buildings themselves or figurative/media states use "estar".',
      conceptId: 'gram-ser-estar',
    });
  }

  // ==========================================================================
  // 4. PREPOSITIONS: POR/PARA & VERB REGIMES (With adverbial-PP abstention)
  // ==========================================================================
  const graciasPara = cleaned.match(new RegExp(`${WORD_START}gracias\\s+para${WORD_END}`, 'i'));
  if (graciasPara) {
    pushIssue({
      category: 'preposition',
      penalized: true,
      span: graciasPara[0],
      suggestion: 'gracias por',
      explanationEn: 'Expressions of gratitude always take "por" (motive/exchange), never "para".',
      conceptId: 'gram-por-para',
    });
  }

  // "depender en" — MUST abstain when "en" opens an intervening adverbial PP ("en gran medida", "en parte")
  // rather than governing a concrete complement NP like "depende en la calidad de los datos"!
  const dependerEnRegex = new RegExp(`${WORD_START}(depend[a-zñáéíóú]*)\\s+(en\\b[^.!?;,]*)`, 'ig');
  for (const m of cleaned.matchAll(dependerEnRegex)) {
    const verbForm = m[1];
    const tail = m[2];
    const hasInterveningAdverbial = INTERVENING_EN_ADVERBIALS.test(tail);

    if (hasInterveningAdverbial) {
      abstainedRules.push({
        ruleId: 'prep-depender-en',
        span: `${verbForm} en`,
        reasonEn:
          'Abstained: "en" introduces an intervening adverbial modifier (e.g., "en gran medida", "en parte") before the governed "de/del" complement.',
      });
      continue;
    }

    pushIssue({
      category: 'preposition',
      penalized: true,
      span: `${verbForm} en`,
      suggestion: `${verbForm} de`,
      explanationEn: '"Depender" governs the preposition "de" (depender de), not "en".',
      conceptId: 'gram-prepositions-regimes',
    });
  }

  const consistirDe = cleaned.match(new RegExp(`${WORD_START}(consist[a-zñáéíóú]*)\\s+de${WORD_END}`, 'i'));
  if (consistirDe) {
    pushIssue({
      category: 'preposition',
      penalized: true,
      span: consistirDe[0],
      suggestion: `${consistirDe[1]} en`,
      explanationEn: '"Consistir" governs the preposition "en" (consistir en).',
      conceptId: 'gram-prepositions-regimes',
    });
  }

  const sonarSobre = cleaned.match(
    new RegExp(`${WORD_START}(sueñ[a-zñáéíóú]*|soñ[a-zñáéíóú]*)\\s+(?:sobre|de)${WORD_END}`, 'i'),
  );
  if (sonarSobre) {
    pushIssue({
      category: 'preposition',
      penalized: true,
      span: sonarSobre[0],
      suggestion: `${sonarSobre[1]} con`,
      explanationEn: '"Soñar" pairs with "con" (soñar con).',
      conceptId: 'gram-prepositions-regimes',
    });
  }

  // ==========================================================================
  // 5. CONJUGATION & MOOD ERRORS (With noun-context & embedded-"si" guards)
  // ==========================================================================
  const saboMatch = cleaned.match(new RegExp(`${WORD_START}sabo${WORD_END}`, 'i'));
  if (saboMatch) {
    pushIssue({
      category: 'conjugation',
      penalized: true,
      span: saboMatch[0],
      suggestion: 'sé',
      explanationEn: 'First-person singular present of "saber" is irregular: "sé" (never *sabo).',
      conceptId: 'gram-verb-irregular-stems',
    });
  }

  // Accented "poní" is ALWAYS an invalid overregularized preterite;
  // unaccented "poni" is a valid Spanish noun ("pony") after determiners -> ABSTAIN in noun context!
  const poniRegex = new RegExp(`${WORD_START}(pon[ií])${WORD_END}`, 'ig');
  for (const m of cleaned.matchAll(poniRegex)) {
    const token = m[1];
    const idx = m.index ?? 0;
    const before = cleaned.slice(0, idx);

    if (token.toLowerCase() === 'poní') {
      pushIssue({
        category: 'conjugation',
        penalized: true,
        span: token,
        suggestion: 'puse',
        explanationEn: '"Poner" uses the strong preterite stem "pus-": "puse" (never *poní).',
        conceptId: 'gram-verb-irregular-stems',
      });
    } else if (NOUN_DETERMINERS_BEFORE.test(before)) {
      abstainedRules.push({
        ruleId: 'conj-poni',
        span: token,
        reasonEn: 'Abstained: "poni" preceded by a determiner is the valid Spanish noun "poni" (pony).',
      });
    } else if (new RegExp(`${WORD_START}(?:yo|no|ayer|lo|la|le|me|te|se)${WORD_END}\\s*$`, 'i').test(before)) {
      pushIssue({
        category: 'conjugation',
        penalized: true,
        span: token,
        suggestion: 'puse',
        explanationEn: 'In verb position, "poner" takes the strong preterite "puse" (not *poni/*poní).',
        conceptId: 'gram-verb-irregular-stems',
      });
    } else {
      abstainedRules.push({
        ruleId: 'conj-poni',
        span: token,
        reasonEn: 'Abstained: unaccented "poni" is a valid noun and verb context is ambiguous.',
      });
    }
  }

  const haciMatch = cleaned.match(new RegExp(`${WORD_START}hac[ií]${WORD_END}`, 'i'));
  if (haciMatch) {
    pushIssue({
      category: 'conjugation',
      penalized: true,
      span: haciMatch[0],
      suggestion: 'hice',
      explanationEn: '"Hacer" uses the strong preterite "hice", not *hací.',
      conceptId: 'gram-verb-irregular-stems',
    });
  }

  const escribidoMatch = cleaned.match(new RegExp(`${WORD_START}escribido${WORD_END}`, 'i'));
  if (escribidoMatch) {
    pushIssue({
      category: 'conjugation',
      penalized: true,
      span: escribidoMatch[0],
      suggestion: 'escrito',
      explanationEn: 'Irregular past participle of "escribir" is "escrito".',
      conceptId: 'gram-compound-tenses',
    });
  }

  // Subjunctive triggers followed by clearly indicative verb
  const subjRegex = new RegExp(
    `${WORD_START}(espero|ojal[aá]|dudo|no\\s+creo|es\\s+importante|es\\s+imprescindible|es\\s+necesario)\\s+que\\s+(?:t[uú]\\s+|usted\\s+|él\\s+|ella\\s+|el\\s+[a-zñáéíóú]+\\s+|la\\s+[a-zñáéíóú]+\\s+)?(tienes|vas|haces|puedes|sabes|baja|sube|llega|viene|est[aá]s|eres)${WORD_END}`,
    'i',
  );
  const subjMatch = cleaned.match(subjRegex);
  if (subjMatch) {
    const subjMap: Record<string, string> = {
      tienes: 'tengas',
      vas: 'vayas',
      haces: 'hagas',
      puedes: 'puedas',
      sabes: 'sepas',
      baja: 'baje',
      sube: 'suba',
      llega: 'llegue',
      viene: 'venga',
      estás: 'estés',
      estas: 'estés',
      eres: 'seas',
    };
    const fixed = subjMap[subjMatch[2].toLowerCase()] ?? subjMatch[2];
    pushIssue({
      category: 'conjugation',
      penalized: true,
      span: subjMatch[0],
      suggestion: subjMatch[0].replace(new RegExp(`${WORD_START}${subjMatch[2]}${WORD_END}`, 'i'), fixed),
      explanationEn: 'Expressions of desire, doubt, or value judgment + "que" require the subjunctive mood.',
      conceptId: 'gram-subjunctive-triggers',
    });
  }

  // Conditional inside counterfactual "si"-clause — MUST distinguish from embedded interrogative "si" ("whether")!
  const siCondRegex = new RegExp(
    `${WORD_START}si\\s+(?:yo\\s+|t[uú]\\s+|él\\s+|ella\\s+|nosotros\\s+|ellas\\s+|ellos\\s+)?(tendr[ií]a|podr[ií]a|har[ií]a|ser[ií]a|estar[ií]a|sabr[ií]a|vendr[ií]a)${WORD_END}`,
    'ig',
  );
  for (const m of cleaned.matchAll(siCondRegex)) {
    const idx = m.index ?? 0;
    const before = cleaned.slice(0, idx);

    if (EMBEDDED_SI_GOVERNORS.test(before)) {
      abstainedRules.push({
        ruleId: 'conj-si-conditional',
        span: m[0],
        reasonEn:
          'Abstained: "si" here is an embedded interrogative ("whether") governed by a cognitive/reporting verb, where the conditional is grammatical.',
      });
      continue;
    }

    // Only assert an objective error when "si" clearly starts a conditional protasis
    const isConditionalProtasis = /(?:^|[.!?;,]\s*|\b(?:pero|y|aunque)\s+)$/i.test(before);
    if (!isConditionalProtasis) {
      abstainedRules.push({
        ruleId: 'conj-si-conditional',
        span: m[0],
        reasonEn: 'Abstained: syntactic role of "si" (protasis vs. indirect interrogative) is ambiguous.',
      });
      continue;
    }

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
    pushIssue({
      category: 'conjugation',
      penalized: true,
      span: m[0],
      suggestion: m[0].replace(new RegExp(`${WORD_START}${m[1]}${WORD_END}`, 'i'), target),
      explanationEn: 'Counterfactual "si" clauses require the imperfect subjunctive (-ra/-se), not the conditional.',
      conceptId: 'gram-conditionals',
    });
  }

  // ==========================================================================
  // 6. DETERMINER–NOUN GENDER AGREEMENT & DOUBLE PRONOUNS
  // ==========================================================================
  // Masculine determiner/contraction + unambiguously feminine noun (e.g., "al tienda", "un casa", "el mesa")
  const mascDetRegex = new RegExp(
    `${WORD_START}(al|del|el|un|este|ese|aquel|otro|mucho|poco)\\s+([a-zñáéíóú]+)${WORD_END}`,
    'ig',
  );
  for (const m of cleaned.matchAll(mascDetRegex)) {
    const det = m[1].toLowerCase();
    const noun = m[2].toLowerCase();
    if (!UNAMBIGUOUS_FEMININE_NOUNS.has(noun)) continue;

    const femMap: Record<string, string> = {
      al: 'a la',
      del: 'de la',
      el: 'la',
      un: 'una',
      este: 'esta',
      ese: 'esa',
      aquel: 'aquella',
      otro: 'otra',
      mucho: 'mucha',
      poco: 'poca',
    };
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: m[0],
      suggestion: `${femMap[det] ?? 'la'} ${m[2]}`,
      explanationEn: `"${m[2]}" is a feminine noun and requires a feminine determiner/contraction (${femMap[det] ?? 'la'} ${m[2]}).`,
      conceptId: 'gram-agreement-exceptions',
    });
  }

  // Feminine determiner + unambiguously masculine noun (including Greek -ma nouns like "la problema")
  const femDetRegex = new RegExp(
    `${WORD_START}(la|una|esta|esa|aquella|otra|mucha|poca)\\s+([a-zñáéíóú]+)${WORD_END}`,
    'ig',
  );
  for (const m of cleaned.matchAll(femDetRegex)) {
    const det = m[1].toLowerCase();
    const noun = m[2].toLowerCase();
    if (!UNAMBIGUOUS_MASCULINE_NOUNS.has(noun)) continue;

    const mascMap: Record<string, string> = {
      la: 'el',
      una: 'un',
      esta: 'este',
      esa: 'ese',
      aquella: 'aquel',
      otra: 'otro',
      mucha: 'mucho',
      poca: 'poco',
    };
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: m[0],
      suggestion: `${mascMap[det] ?? 'el'} ${m[2]}`,
      explanationEn: `"${m[2]}" is a masculine noun and requires masculine agreement (${mascMap[det] ?? 'el'} ${m[2]}).`,
      conceptId: 'gram-agreement-exceptions',
    });
  }

  // Stressed initial /a/ feminine nouns take "el" singular article, but adjectives stay feminine
  const stressedAFemAdj = cleaned.match(
    new RegExp(`${WORD_START}(el\\s+(?:agua|área|area|aula|arma|alma|águila|aguila))\\s+(fr[ií]o|metropolitano|urbano|p[uú]blico|limpio|abierto|nuevo)${WORD_END}`, 'i'),
  );
  if (stressedAFemAdj) {
    const adjFem = stressedAFemAdj[2].replace(/o$/i, 'a');
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: stressedAFemAdj[0],
      suggestion: `${stressedAFemAdj[1]} ${adjFem}`,
      explanationEn: 'Feminine nouns with stressed initial a- (agua, área, aula) take singular "el" for phonetics, but adjectives remain feminine.',
      conceptId: 'gram-agreement-exceptions',
    });
  }

  // Third-person le/les + lo/la/los/las -> se lo/la/los/las
  const leLo = cleaned.match(new RegExp(`${WORD_START}(le|les)\\s+(lo|la|los|las)${WORD_END}`, 'i'));
  if (leLo) {
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: leLo[0],
      suggestion: `se ${leLo[2].toLowerCase()}`,
      explanationEn: 'When third-person indirect "le/les" precedes direct "lo/la/los/las", it changes to "se".',
      conceptId: 'gram-object-pronouns',
    });
  }

  // ==========================================================================
  // 7. SUBJECT–VERB NUMBER AGREEMENT (Clause-onset aware, PP-safe)
  // ==========================================================================
  // Plural subject NP at clause onset followed by unambiguously 3rd-person singular verb
  const pluralSubjSingVerb = new RegExp(
    `${WORD_START}(mis|tus|sus|nuestros|nuestras|los|las|estos|estas|esos|esas|aquellos|aquellas|muchos|muchas|varios|varias|todos|todas)\\s+([a-zñáéíóú]{3,}s)\\s+(?:(no|ya|siempre|todav[ií]a|tambi[eé]n|nunca|a[uú]n)\\s+)?(est[aá]|es|tiene|va|hace|puede|quiere|sabe|debe|ha|trabaja|vive|habla|llega|viene|sale|cree|piensa|necesita)${WORD_END}`,
    'ig',
  );
  for (const m of cleaned.matchAll(pluralSubjSingVerb)) {
    const idx = m.index ?? 0;
    const before = cleaned.slice(0, idx);
    const prevWordMatch = before.trim().match(/([a-zñáéíóú]+)$/i);
    const prevWord = prevWordMatch ? prevWordMatch[1].toLowerCase() : '';

    // CRITICAL PP-guard: never fire on "El precio de los alimentos está alto"
    if (PREPOSITIONS_BEFORE_NP.has(prevWord)) {
      abstainedRules.push({
        ruleId: 'agr-subject-verb-number',
        span: m[0],
        reasonEn: `Abstained: plural NP follows preposition "${prevWord}" and likely modifies a preceding head noun.`,
      });
      continue;
    }

    if (!CLAUSE_BOUNDARY_PRECEDING.test(before)) {
      abstainedRules.push({
        ruleId: 'agr-subject-verb-number',
        span: m[0],
        reasonEn: 'Abstained: plural NP is not unambiguously at clause subject position.',
      });
      continue;
    }

    const verbKey = m[4].toLowerCase();
    const pluralVerb = SINGULAR_TO_PLURAL_VERB[verbKey];
    if (!pluralVerb) continue;
    const advPart = m[3] ? `${m[3]} ` : '';
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: m[0],
      suggestion: `${m[1]} ${m[2]} ${advPart}${pluralVerb}`,
      explanationEn: `Plural subject "${m[1]} ${m[2]}" requires plural verb agreement ("${pluralVerb}", not "${m[4]}").`,
      conceptId: 'gram-agreement-exceptions',
    });
  }

  // Plural pronoun subject + 3sg verb ("Ellos está...", "Ustedes tiene...")
  const pluralPronSingVerb = new RegExp(
    `${WORD_START}(ellos|ellas|ustedes)\\s+(?:(no|ya|siempre|tambi[eé]n)\\s+)?(est[aá]|es|tiene|va|hace|puede|quiere|sabe|debe|ha)${WORD_END}`,
    'ig',
  );
  for (const m of cleaned.matchAll(pluralPronSingVerb)) {
    const pluralVerb = SINGULAR_TO_PLURAL_VERB[m[3].toLowerCase()];
    if (!pluralVerb) continue;
    const advPart = m[2] ? `${m[2]} ` : '';
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: m[0],
      suggestion: `${m[1]} ${advPart}${pluralVerb}`,
      explanationEn: `Plural subject pronoun "${m[1]}" requires plural verb "${pluralVerb}".`,
      conceptId: 'gram-agreement-exceptions',
    });
  }

  // Singular non-collective subject NP at clause onset + 3pl verb ("Mi amigo están aquí")
  const singSubjPluralVerb = new RegExp(
    `${WORD_START}(mi|tu|su|el|la|este|esta|ese|esa)\\s+([a-zñáéíóú]{3,})\\s+(?:(no|ya|siempre|tambi[eé]n)\\s+)?(est[aá]n|son|tienen|van|hacen|pueden|quieren|saben|deben|han|trabajan|viven|hablan|llegan|vienen|salen)${WORD_END}`,
    'ig',
  );
  for (const m of cleaned.matchAll(singSubjPluralVerb)) {
    const noun = m[2].toLowerCase();
    const idx = m.index ?? 0;
    const before = cleaned.slice(0, idx);
    if (noun.endsWith('s') || COLLECTIVE_SINGULAR_NOUNS.has(noun)) {
      abstainedRules.push({
        ruleId: 'agr-subject-verb-number',
        span: m[0],
        reasonEn: `Abstained: "${noun}" may be plural or a collective noun permitting synesis.`,
      });
      continue;
    }
    if (!CLAUSE_BOUNDARY_PRECEDING.test(before)) continue;
    const singVerb = PLURAL_TO_SINGULAR_VERB[m[4].toLowerCase()];
    if (!singVerb) continue;
    const advPart = m[3] ? `${m[3]} ` : '';
    pushIssue({
      category: 'objective_grammar',
      penalized: true,
      span: m[0],
      suggestion: `${m[1]} ${m[2]} ${advPart}${singVerb}`,
      explanationEn: `Singular subject "${m[1]} ${m[2]}" requires singular verb agreement ("${singVerb}", not "${m[4]}").`,
      conceptId: 'gram-agreement-exceptions',
    });
  }

  // ==========================================================================
  // 8. LEXICAL FALSE FRIENDS & NON-PENALIZED COACHING NOTES
  // ==========================================================================
  const embarazada = cleaned.match(
    new RegExp(`${WORD_START}(?:muy|tan|un\\s+poco|bastante)\\s+embarazad[oa]${WORD_END}`, 'i'),
  );
  if (embarazada) {
    pushIssue({
      category: 'vocabulary',
      penalized: true,
      span: embarazada[0],
      suggestion: 'avergonzado/a (o "me dio vergüenza")',
      explanationEn:
        '"Embarazada" means pregnant (false friend); for embarrassed, use "avergonzado/a" or "me dio pena/vergüenza".',
    });
  }

  const soportar = cleaned.match(
    new RegExp(`${WORD_START}soportar\\s+(?:a\\s+mi\\s+familia|el\\s+proyecto|la\\s+propuesta)${WORD_END}`, 'i'),
  );
  if (soportar) {
    pushIssue({
      category: 'vocabulary',
      penalized: true,
      span: soportar[0],
      suggestion: soportar[0].replace(/soportar/i, 'apoyar'),
      explanationEn: '"Soportar" usually means to tolerate/endure; to support a person or proposal, use "apoyar".',
    });
  }

  const hacerSentido = cleaned.match(
    new RegExp(`${WORD_START}(hace|hacen|hizo|hac[ií]a)\\s+(?:mucho\\s+|bastante\\s+|poco\\s+)?sentido${WORD_END}`, 'i'),
  );
  if (hacerSentido) {
    pushIssue(
      {
        category: 'unnatural_expression',
        penalized: false,
        span: hacerSentido[0],
        suggestion: hacerSentido[0].replace(/^(hace|hacen|hizo|hac[ií]a)/i, 'tiene'),
        explanationEn:
          '"Hacer sentido" is completely understood (and heard in contact varieties), though "tener sentido" is more idiomatic across Spanish.',
      },
      false,
    );
  }

  const paraDuration = cleaned.match(
    new RegExp(`${WORD_START}estoy\\s+[a-zñáéíóú]+ando\\s+[a-zñáéíóú\\s]{0,20}${WORD_START}para\\s+[a-zñáéíóú]+\\s+(?:a[ñn]os|meses|semanas|horas)${WORD_END}`, 'i'),
  );
  if (paraDuration) {
    pushIssue(
      {
        category: 'stylistic_optional',
        penalized: false,
        span: paraDuration[0],
        suggestion: 'Llevo [tiempo] + gerundio',
        explanationEn:
          'For an action started in the past and continuing now, "llevar + tiempo + gerundio" sounds much more natural.',
        conceptId: 'gram-idiomatic-periphrasis',
      },
      false,
    );
  }

  // Deduplicate identical category+span hits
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
    abstainedRules,
    objectiveErrorCount,
    regionalVariantCount,
    recastEs: recastChanged ? recast : undefined,
  };
}
