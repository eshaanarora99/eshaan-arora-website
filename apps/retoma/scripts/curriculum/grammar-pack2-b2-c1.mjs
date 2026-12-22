/**
 * Grammar Pack 2 (B2–C1): 18 advanced Spanish grammar lessons (13 B2, 5 C1),
 * 6 exercises per lesson = 108 exercises.
 *
 * Schema matches GrammarConcept & GrammarExercise in src/types/domain.ts
 * and passes deterministic validation via gradeExerciseAnswer() in src/engine/spanishText.ts.
 */

export const grammarPack2 = [
  // =========================================================================
  // B2 LESSONS (13): gram-p2-01 through gram-p2-13
  // =========================================================================
  {
    id: 'gram-p2-01',
    category: 'indicative_subjunctive',
    title: 'Imperfect Subjunctive (-ra/-se) in Past Wishes, Requests & Recommendations',
    cefr: 'B2',
    summary:
      'Forming and deploying the imperfect subjunctive (-ra/-se) when a main clause in the preterite, imperfect, or conditional expresses influence, doubt, or emotion.',
    explanation:
      'When a subjunctive trigger appears in a past tense (pidió, esperaba, dudaba) or in the conditional (recomendaría, preferiría), Spanish sequence of tenses (concordancia temporal) shifts the subordinate verb into the imperfect subjunctive. Derive the stem from the third-person plural preterite minus -ron (tuvieron → tuviera/tuviese; hicieron → hiciera/hiciese; pidieron → pidiera/pidiese; fueron → fuera/fuese). Both -ra and -se endings are fully standard, with -ra dominant in contemporary Latin American and peninsular speech. Remember the written accent on the nosotros form (habláramos, tuviéramos, pudiésemos).',
    examples: [
      {
        es: 'La directora del observatorio pidió que calibráramos los espectrómetros antes del amanecer.',
        en: 'The observatory director asked us to calibrate the spectrometers before dawn.',
        note: 'Past request (pidió que) requires imperfect subjunctive; nosotros takes an accent (calibráramos).',
      },
      {
        es: 'El comité dudaba de que la reforma fiscal redujera el déficit en el primer año.',
        en: 'The committee doubted that the tax reform would reduce the deficit in the first year.',
        note: 'Irregular preterite stem reduj- (from redujeron) produces redujera / redujese.',
      },
      {
        es: 'Sería prudente que los ingenieros revisaran los permisos de acceso antes del despliegue.',
        en: 'It would be prudent for the engineers to review access permissions before deployment.',
        note: 'Conditional main clause (sería prudente que) also governs the imperfect subjunctive.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Mi jefa me pidió que entrego el presupuesto actualizado el lunes.',
        correctedEs: 'Mi jefa me pidió que entregara el presupuesto actualizado el lunes.',
        reasonEn:
          'A past-tense request (pidió que) triggers the imperfect subjunctive (entregara/entregase), not the present indicative.',
      },
      {
        incorrectEs: 'Nos recomendaron que pondríamos un límite de latencia más estricto.',
        correctedEs: 'Nos recomendaron que pusiéramos un límite de latencia más estricto.',
        reasonEn:
          'After recomendar que in the past, use imperfect subjunctive from pusieron (pusiéramos/pusiésemos), never the conditional.',
      },
    ],
    communicativePromptEs:
      'Describe una decisión difícil en tu trabajo o estudios y explica qué te pidieron o recomendaron otras personas usando al menos dos verbos en imperfecto de subjuntivo.',
    communicativePromptEn:
      'Describe a tough decision at work or in your studies and explain what others asked or recommended using at least two imperfect subjunctive verbs.',
    exercises: [
      {
        id: 'gex-p2-01-1',
        conceptId: 'gram-p2-01',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'El banco central sugirió que las entidades financieras ___ (mantener) reservas adicionales durante el trimestre.',
        instructionEn:
          'Supply the third-person plural imperfect subjunctive of "mantener".',
        expectedAnswer: 'mantuvieran',
        acceptedAnswers: ['mantuvieran', 'mantuviesen'],
        requiredTargets: ['mantuvieran'],
        forbiddenTargets: ['mantienen', 'mantenían', 'mantendrían'],
        accentSensitive: false,
        hintEn: 'Start from third-person plural preterite "mantuvieron" and drop -ron.',
        explanationEn:
          'Mantener follows tener: mantuvieron → mantuvieran (or mantuviesen) after past suggestion "sugirió que".',
      },
      {
        id: 'gex-p2-01-2',
        conceptId: 'gram-p2-01',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'La arquitecta nos pidió que ___ (revisar, nosotros) los planos de ventilación antes de solicitar la licencia.',
        instructionEn:
          'Conjugate "revisar" in the nosotros imperfect subjunctive (watch the written accent).',
        expectedAnswer: 'revisáramos',
        acceptedAnswers: ['revisáramos', 'revisásemos'],
        requiredTargets: ['revisáramos'],
        forbiddenTargets: ['revisamos', 'revisaríamos', 'revisaramos'],
        accentSensitive: true,
        hintEn: 'Nosotros imperfect subjunctive is always esdrújula and requires an accent on the stem vowel.',
        explanationEn:
          'Nosotros imperfect subjunctive of revisar is revisáramos (or revisásemos), with mandatory accent on á.',
      },
      {
        id: 'gex-p2-01-3',
        conceptId: 'gram-p2-01',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'El auditor exigió que el equipo ___ (hacer) una copia cifrada y que ___ (ir) documentando cada cambio.',
        instructionEn:
          'Fill in both imperfect subjunctive forms (hacer, ir) separated by a comma.',
        expectedAnswer: 'hiciera, fuera',
        acceptedAnswers: [
          'hiciera, fuera',
          'hiciese, fuese',
          'hiciera, fuese',
          'hiciese, fuera',
        ],
        expectedBlanks: [
          ['hiciera', 'hiciese'],
          ['fuera', 'fuese'],
        ],
        accentSensitive: false,
        hintEn: 'Hicieron → hiciera/hiciese; fueron → fuera/fuese.',
        explanationEn:
          'Both coordinated clauses depend on "exigió que", requiring irregular imperfect subjunctive forms hiciera and fuera.',
      },
      {
        id: 'gex-p2-01-4',
        conceptId: 'gram-p2-01',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'El editor pide que los autores verifiquen las citas históricas. → (Pasa la oración completa al pasado usando "pidió")',
        instructionEn:
          'Shift the entire sentence to the past by changing "pide" to "pidió" and adjusting the subordinate verb.',
        expectedAnswer:
          'El editor pidió que los autores verificaran las citas históricas.',
        acceptedAnswers: [
          'El editor pidió que los autores verificaran las citas históricas.',
          'El editor pidió que los autores verificasen las citas históricas.',
        ],
        requiredTargets: ['pidió que los autores'],
        forbiddenTargets: ['verifiquen', 'verificaron', 'verificarían'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Change pide → pidió and present subjunctive verifiquen → imperfect subjunctive.',
        explanationEn:
          'Shifting the main verb to preterite (pidió) triggers sequence of tenses: verifiquen → verificaran/verificasen.',
      },
      {
        id: 'gex-p2-01-5',
        conceptId: 'gram-p2-01',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Me habría gustado que el tren nocturno llegue media hora antes a Milán.',
        instructionEn:
          'Rewrite the sentence replacing the wrong subjunctive tense with the imperfect subjunctive.',
        expectedAnswer:
          'Me habría gustado que el tren nocturno llegara media hora antes a Milán.',
        acceptedAnswers: [
          'Me habría gustado que el tren nocturno llegara media hora antes a Milán.',
          'Me habría gustado que el tren nocturno llegase media hora antes a Milán.',
        ],
        requiredTargets: ['habría gustado que el tren nocturno'],
        forbiddenTargets: ['llegue', 'llegó', 'llegaría'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'After conditional perfect "me habría gustado que", use imperfect subjunctive of llegar.',
        explanationEn:
          'Past/conditional wishes (me habría gustado que) govern the imperfect subjunctive (llegara/llegase), not present subjunctive (llegue).',
      },
      {
        id: 'gex-p2-01-6',
        conceptId: 'gram-p2-01',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Nadie esperaba que la sonda espacial ___ (poder) transmitir imágenes desde esa distancia.',
        instructionEn:
          'Supply the third-person singular imperfect subjunctive of "poder".',
        expectedAnswer: 'pudiera',
        acceptedAnswers: ['pudiera', 'pudiese'],
        requiredTargets: ['pudiera'],
        forbiddenTargets: ['puede', 'podía', 'podría', 'pueda'],
        accentSensitive: false,
        hintEn: 'Third-person plural preterite is "pudieron".',
        explanationEn:
          'Negative expectation in the past (nadie esperaba que) triggers imperfect subjunctive: pudiera/pudiese.',
      },
    ],
  },

  {
    id: 'gram-p2-02',
    category: 'indicative_subjunctive',
    title: 'Subjunctive vs. Indicative in Adjective Clauses (Specific vs. Non-Existent Antecedents)',
    cefr: 'B2',
    summary:
      'Selecting indicative for known, specific antecedents vs. subjunctive for sought, hypothetical, or negated antecedents in relative clauses.',
    explanation:
      'In Spanish adjective (relative) clauses, mood encodes whether the speaker presupposes the existence of a specific referent. Use the indicative when the antecedent is known and concrete (Tengo un colega que habla japonés; Conocemos una herramienta que detecta anomalías). Use the subjunctive when the antecedent is unknown, merely sought, hypothetical, or denied (Busco un apartamento que tenga luz natural; No hay ningún algoritmo que garantice cero errores; ¿Conoces a alguien que sepa reparar lentes?). Note also the personal "a": it is kept with specific known people (Busco a un traductor que vive aquí) and commonly dropped with non-specific ones (Busco un traductor que domine derecho mercantil).',
    examples: [
      {
        es: 'Contratamos a una consultora que conoce a fondo la normativa europea de inteligencia artificial.',
        en: 'We hired a consultant who thoroughly knows European AI regulation.',
        note: 'Specific, real person already hired → indicative (conoce) + personal "a".',
      },
      {
        es: 'Buscamos una plataforma que procese pagos locales sin comisiones ocultas.',
        en: 'We are looking for a platform that processes local payments without hidden fees.',
        note: 'Sought, not yet identified antecedent → present subjunctive (procese).',
      },
      {
        es: 'No existe ningún satélite comercial que capte esa frecuencia con total claridad.',
        en: 'There is no commercial satellite that captures that frequency with complete clarity.',
        note: 'Negated existence (no existe ningún...) → mandatory subjunctive (capte).',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'No hay nadie en la oficina que sabe configurar ese servidor antiguo.',
        correctedEs: 'No hay nadie en la oficina que sepa configurar ese servidor antiguo.',
        reasonEn:
          'Negated antecedents (no hay nadie que) always require the subjunctive (sepa), never the indicative.',
      },
      {
        incorrectEs: 'Necesitamos un barrio que tiene buen metro y parques tranquilos.',
        correctedEs: 'Necesitamos un barrio que tenga buen metro y parques tranquilos.',
        reasonEn:
          'When describing desired criteria for an unspecified neighborhood, use the subjunctive (tenga).',
      },
    ],
    communicativePromptEs:
      'Compara una herramienta o lugar que ya conoces (indicativo) con uno ideal que todavía buscas (subjuntivo) en dos oraciones.',
    communicativePromptEn:
      'Contrast a tool or place you already know (indicative) with an ideal one you are still looking for (subjunctive) in two sentences.',
    exercises: [
      {
        id: 'gex-p2-02-1',
        conceptId: 'gram-p2-02',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Necesitamos un modelo de lenguaje que ___ (consumir) menos memoria en dispositivos móviles.',
        instructionEn:
          'Supply the correct mood of "consumir" for a sought, unspecified model.',
        expectedAnswer: 'consuma',
        acceptedAnswers: ['consuma'],
        requiredTargets: ['consuma'],
        forbiddenTargets: ['consume', 'consumirá'],
        accentSensitive: false,
        hintEn: 'The model has not been identified yet → present subjunctive.',
        explanationEn:
          'An unspecified antecedent after "necesitamos un modelo que" takes the present subjunctive: consuma.',
      },
      {
        id: 'gex-p2-02-2',
        conceptId: 'gram-p2-02',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Ya instalamos el sensor que ___ (medir) la humedad del suelo cada diez minutos.',
        instructionEn:
          'Supply the correct present-tense mood of "medir" for a specific installed sensor.',
        expectedAnswer: 'mide',
        acceptedAnswers: ['mide'],
        requiredTargets: ['mide'],
        forbiddenTargets: ['mida'],
        accentSensitive: false,
        hintEn: 'The sensor already exists and is identified ("el sensor") → indicative.',
        explanationEn:
          'A concrete, definite antecedent ("el sensor" already installed) takes the indicative: mide.',
      },
      {
        id: 'gex-p2-02-3',
        conceptId: 'gram-p2-02',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Tengo un socio que ___ (dominar) estadística bayesiana, pero todavía no conocemos a nadie que ___ (saber) programar en Rust.',
        instructionEn:
          'Provide the indicative for the known partner and subjunctive for the negated antecedent (comma-separated).',
        expectedAnswer: 'domina, sepa',
        acceptedAnswers: ['domina, sepa'],
        expectedBlanks: [['domina'], ['sepa']],
        accentSensitive: false,
        hintEn: 'Known antecedent (tengo un socio) → indicative; negated (nadie) → irregular subjunctive of saber.',
        explanationEn:
          'Domina asserts a fact about a known colleague; sepa is required after the negated antecedent "nadie".',
      },
      {
        id: 'gex-p2-02-4',
        conceptId: 'gram-p2-02',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Hay un corredor ciclista que conecta ambos distritos. → (Niega la existencia empezando con "No hay ningún corredor ciclista que...")',
        instructionEn:
          'Negate the sentence using "No hay ningún corredor ciclista que..." and adjust the verb mood.',
        expectedAnswer:
          'No hay ningún corredor ciclista que conecte ambos distritos.',
        acceptedAnswers: [
          'No hay ningún corredor ciclista que conecte ambos distritos.',
        ],
        requiredTargets: ['no hay ningún corredor ciclista que conecte'],
        forbiddenTargets: ['conecta'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Negated existence shifts conecta → conecte.',
        explanationEn:
          'Negating the antecedent ("no hay ningún...") requires switching the relative clause to subjunctive (conecte).',
      },
      {
        id: 'gex-p2-02-5',
        conceptId: 'gram-p2-02',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: ¿Conoces algún café cerca de la estación que tiene enchufes en todas las mesas?',
        instructionEn:
          'Fix the mood error in this question asking about an unknown place.',
        expectedAnswer:
          '¿Conoces algún café cerca de la estación que tenga enchufes en todas las mesas?',
        acceptedAnswers: [
          '¿Conoces algún café cerca de la estación que tenga enchufes en todas las mesas?',
        ],
        requiredTargets: ['algún café cerca de la estación que tenga'],
        forbiddenTargets: ['que tiene'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Questions with "algún" when the speaker does not know if such a place exists use subjunctive.',
        explanationEn:
          'Because the speaker does not know whether such a café exists, "algún café que" triggers the subjunctive (tenga).',
      },
      {
        id: 'gex-p2-02-6',
        conceptId: 'gram-p2-02',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'El archivo histórico buscaba un restaurador que ___ (poder) recuperar los mapas del siglo XVIII sin dañar la tinta.',
        instructionEn:
          'Supply the imperfect subjunctive of "poder" for an unspecified antecedent in a past search.',
        expectedAnswer: 'pudiera',
        acceptedAnswers: ['pudiera', 'pudiese'],
        requiredTargets: ['pudiera'],
        forbiddenTargets: ['podía', 'puede', 'pueda', 'podría'],
        accentSensitive: false,
        hintEn: 'Past search (buscaba) + unknown referent → imperfect subjunctive.',
        explanationEn:
          'When seeking an unspecified referent in the past ("buscaba un restaurador que"), use imperfect subjunctive: pudiera/pudiese.',
      },
    ],
  },

  {
    id: 'gram-p2-03',
    category: 'indicative_subjunctive',
    title: 'Adverbial Temporal & Concessive Clauses (antes de que, en cuanto, hasta que, aunque)',
    cefr: 'B2',
    summary:
      'Controlling mood in adverbial clauses: obligatory subjunctive (antes de que, sin que), future-oriented temporals (en cuanto, hasta que), and factual vs. hypothetical aunque.',
    explanation:
      'Adverbial conjunctions fall into three key B2 patterns: (1) Always subjunctive: antes de que, sin que, para que, a menos que, con tal de que (Salimos antes de que cierre el mercado; antes de + infinitive if subjects match). (2) Time-dependent temporals (cuando, en cuanto, tan pronto como, hasta que, después de que): use subjunctive for unrealized future events (Te aviso en cuanto llegue el informe), but indicative for habitual or completed past events (Siempre me avisa en cuanto llega; Me avisó en cuanto llegó). (3) Aunque: indicative states a known real obstacle (Aunque llueve, vamos), whereas subjunctive frames a hypothetical, uncertain, or dismissed concession (Aunque llueva mañana, saldremos igual).',
    examples: [
      {
        es: 'En cuanto publiquen las cifras de inflación, ajustaremos las proyecciones del fondo.',
        en: 'As soon as they publish the inflation figures, we will adjust the fund projections.',
        note: 'Unrealized future time clause after "en cuanto" requires present subjunctive (publiquen).',
      },
      {
        es: 'Enviamos el borrador antes de que el consejo cerrara el orden del día.',
        en: 'We sent the draft before the board closed the agenda.',
        note: '"Antes de que" ALWAYS requires subjunctive—even for completed past events (cerrara/cerrase).',
      },
      {
        es: 'Aunque el telescopio cueste más de lo previsto, su precisión justificará la inversión.',
        en: 'Even if the telescope costs more than projected, its precision will justify the investment.',
        note: 'Hypothetical future cost after "aunque" → subjunctive (cueste).',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Firmamos el contrato antes de que cambió la normativa municipal.',
        correctedEs: 'Firmamos el contrato antes de que cambiara la normativa municipal.',
        reasonEn:
          '"Antes de que" always triggers the subjunctive—even in the past (cambiara/cambiase), never the preterite indicative.',
      },
      {
        incorrectEs: 'Te escribiré tan pronto como aterrizo en Bogotá.',
        correctedEs: 'Te escribiré tan pronto como aterrice en Bogotá.',
        reasonEn:
          'Future-referring temporal clauses (tan pronto como) require the present subjunctive (aterrice), not present indicative.',
      },
    ],
    communicativePromptEs:
      'Explica un plan para la próxima semana combinando "en cuanto" o "antes de que" con una cláusula concesiva con "aunque".',
    communicativePromptEn:
      'Explain a plan for next week combining "en cuanto" or "antes de que" with a concessive "aunque" clause.',
    exercises: [
      {
        id: 'gex-p2-03-1',
        conceptId: 'gram-p2-03',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'No publicaremos la actualización hasta que el equipo de seguridad ___ (aprobar) la auditoría.',
        instructionEn:
          'Supply the correct mood of "aprobar" in this future temporal clause.',
        expectedAnswer: 'apruebe',
        acceptedAnswers: ['apruebe'],
        requiredTargets: ['apruebe'],
        forbiddenTargets: ['aprueba', 'aprobará'],
        accentSensitive: false,
        hintEn: 'Stem-changing o→ue in present subjunctive (aprobar → apruebe).',
        explanationEn:
          '"Hasta que" referring to an unrealized future milestone triggers present subjunctive: apruebe.',
      },
      {
        id: 'gex-p2-03-2',
        conceptId: 'gram-p2-03',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Todos los viernes, en cuanto ___ (cerrar) la bolsa, el analista envía su resumen semanal.',
        instructionEn:
          'Supply the correct form of "cerrar" for a habitual present action.',
        expectedAnswer: 'cierra',
        acceptedAnswers: ['cierra'],
        requiredTargets: ['cierra'],
        forbiddenTargets: ['cierre'],
        accentSensitive: false,
        hintEn: '"Todos los viernes" signals a habitual fact → indicative.',
        explanationEn:
          'Temporal clauses describing habitual actions ("todos los viernes") use the indicative: cierra.',
      },
      {
        id: 'gex-p2-03-3',
        conceptId: 'gram-p2-03',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Respaldaron los datos antes de que ___ (empezar) la tormenta y no reanudaron las pruebas hasta que ___ (volver) la corriente.',
        instructionEn:
          'Supply imperfect subjunctive after "antes de que" and preterite indicative after completed "hasta que" (comma-separated).',
        expectedAnswer: 'empezara, volvió',
        acceptedAnswers: ['empezara, volvió', 'empezase, volvió'],
        expectedBlanks: [
          ['empezara', 'empezase'],
          ['volvió'],
        ],
        accentSensitive: false,
        hintEn: '"Antes de que" always takes subjunctive; completed past "hasta que" takes preterite indicative.',
        explanationEn:
          '"Antes de que" mandates subjunctive even in the past (empezara), whereas completed "hasta que" uses preterite indicative (volvió).',
      },
      {
        id: 'gex-p2-03-4',
        conceptId: 'gram-p2-03',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Aunque los tipos de interés suben ahora, mantendremos el proyecto. → (Reescribe presentando la subida como hipótesis futura: "Aunque los tipos de interés...")',
        instructionEn:
          'Rewrite "Aunque los tipos de interés suben ahora, mantendremos el proyecto." as a hypothetical future concession (dropping "ahora").',
        expectedAnswer:
          'Aunque los tipos de interés suban, mantendremos el proyecto.',
        acceptedAnswers: [
          'Aunque los tipos de interés suban, mantendremos el proyecto.',
        ],
        requiredTargets: ['aunque los tipos de interés suban'],
        forbiddenTargets: ['suben', 'subirán'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Change indicative "suben ahora" to present subjunctive "suban".',
        explanationEn:
          'Hypothetical future concession with "aunque" shifts the verb from indicative (suben) to present subjunctive (suban).',
      },
      {
        id: 'gex-p2-03-5',
        conceptId: 'gram-p2-03',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Saldremos hacia el aeropuerto en cuanto recibimos la confirmación del conductor.',
        instructionEn:
          'Fix the mood error in the future temporal clause.',
        expectedAnswer:
          'Saldremos hacia el aeropuerto en cuanto recibamos la confirmación del conductor.',
        acceptedAnswers: [
          'Saldremos hacia el aeropuerto en cuanto recibamos la confirmación del conductor.',
        ],
        requiredTargets: ['en cuanto recibamos'],
        forbiddenTargets: ['en cuanto recibimos', 'en cuanto recibiremos'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Unrealized future action after "en cuanto" takes present subjunctive of recibir (nosotros).',
        explanationEn:
          'With a future main clause ("saldremos"), "en cuanto" triggers present subjunctive: recibamos.',
      },
      {
        id: 'gex-p2-03-6',
        conceptId: 'gram-p2-03',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'No firmes el contrato de alquiler sin que un abogado ___ (leer) las cláusulas de rescisión.',
        instructionEn:
          'Supply the present subjunctive of "leer" after "sin que".',
        expectedAnswer: 'lea',
        acceptedAnswers: ['lea'],
        requiredTargets: ['lea'],
        forbiddenTargets: ['lee', 'leerá'],
        accentSensitive: false,
        hintEn: '"Sin que" always requires subjunctive.',
        explanationEn:
          '"Sin que" (when the two clauses have different subjects) obligatorily takes the subjunctive: lea.',
      },
    ],
  },

  {
    id: 'gram-p2-04',
    category: 'compound_tenses',
    title: 'Pluperfect Indicative (había + participio) & Narrative Flashback',
    cefr: 'B2',
    summary:
      'Anchoring prior past events relative to another past reference point using había + invariable past participle, including high-frequency irregular participles.',
    explanation:
      'The pluperfect indicative (pluscuamperfecto: había, habías, había, habíamos, habían + participio) locates an action strictly prior to another past moment (preterite or imperfect). It pairs naturally with ya, todavía no, nunca antes, and para cuando. The participle never changes for gender or number with haber, and B2 mastery requires automatic recall of irregular participles and their prefixed derivatives: abrir → abierto, cubrir → cubierto, descubrir → descubierto, resolver → resuelto, disolver → disuelto, devolver → devuelto, poner → puesto, proponer → propuesto, prever → previsto, escribir → escrito, romper → roto.',
    examples: [
      {
        es: 'Cuando los astrónomos revisaron la placa antigua, descubrieron que ya habían registrado el cometa diez años antes.',
        en: 'When the astronomers reviewed the old plate, they discovered they had already recorded the comet ten years earlier.',
        note: 'Habían registrado happened prior to the past discovery (descubrieron).',
      },
      {
        es: 'Para cuando llegamos a la estación de Kioto, el último tren rápido ya había partido.',
        en: 'By the time we reached Kyoto station, the last express train had already departed.',
        note: 'Para cuando + preterite classically pairs with ya + pluperfect.',
      },
      {
        es: 'El municipio todavía no había resuelto el cuello de botella en la red eléctrica.',
        en: 'The municipality still had not resolved the bottleneck in the power grid.',
        note: 'Irregular participle: resolver → resuelto (never *resolvido).',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Antes de la auditoría, el equipo ya había resolvido el fallo crítico.',
        correctedEs: 'Antes de la auditoría, el equipo ya había resuelto el fallo crítico.',
        reasonEn:
          'Resolver has an irregular past participle (resuelto), never *resolvido.',
      },
      {
        incorrectEs: 'Nunca había abrido una cuenta en divisas extranjeras.',
        correctedEs: 'Nunca había abierto una cuenta en divisas extranjeras.',
        reasonEn:
          'Abrir uses the irregular past participle abierto (and its derivatives cubierto, descubierto).',
      },
    ],
    communicativePromptEs:
      'Cuenta una ocasión en la que llegaste a un lugar o a una reunión cuando algo importante ya había ocurrido, usando al menos dos verbos en pluscuamperfecto.',
    communicativePromptEn:
      'Tell about a time you arrived somewhere or joined a meeting after something important had already happened, using at least two pluperfect verbs.',
    exercises: [
      {
        id: 'gex-p2-04-1',
        conceptId: 'gram-p2-04',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Al revisar los archivos de 1978, la historiadora confirmó que ningún colega había ___ (descubrir) aquella carta.',
        instructionEn:
          'Supply the irregular past participle of "descubrir".',
        expectedAnswer: 'descubierto',
        acceptedAnswers: ['descubierto'],
        requiredTargets: ['descubierto'],
        forbiddenTargets: ['descubrido'],
        accentSensitive: false,
        hintEn: 'Compounds of cubrir follow cubierto.',
        explanationEn:
          'Descubrir takes the irregular past participle descubierto (invariable after había).',
      },
      {
        id: 'gex-p2-04-2',
        conceptId: 'gram-p2-04',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'La aseguradora rechazó el reclamo porque el modelo de riesgo no había ___ (prever) una sequía tan prolongada.',
        instructionEn:
          'Supply the irregular past participle of "prever".',
        expectedAnswer: 'previsto',
        acceptedAnswers: ['previsto'],
        requiredTargets: ['previsto'],
        forbiddenTargets: ['prevido', 'preveído'],
        accentSensitive: false,
        hintEn: 'Prever is a compound of ver (visto).',
        explanationEn:
          'Prever derives from ver, so its past participle is previsto.',
      },
      {
        id: 'gex-p2-04-3',
        conceptId: 'gram-p2-04',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Cuando ___ (abrir, nosotros) el panel de control, el sistema ya ___ (devolver) tres alertas críticas.',
        instructionEn:
          'Fill in the preterite of "abrir" and the pluperfect of "devolver" (comma-separated).',
        expectedAnswer: 'abrimos, había devuelto',
        acceptedAnswers: ['abrimos, había devuelto'],
        expectedBlanks: [['abrimos'], ['había devuelto']],
        accentSensitive: false,
        hintEn: 'First event (background prior action) = había + irregular participle of devolver (devuelto).',
        explanationEn:
          'Abrimos marks the reference point in the past; había devuelto places the alerts earlier (volver → vuelto, devolver → devuelto).',
      },
      {
        id: 'gex-p2-04-4',
        conceptId: 'gram-p2-04',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Primero propusieron una ruta alternativa; luego cancelaron el vuelo. → (Combina con "Cuando cancelaron el vuelo, ya...")',
        instructionEn:
          'Combine both events using "Cuando cancelaron el vuelo, ya..." and the pluperfect of "proponer".',
        expectedAnswer:
          'Cuando cancelaron el vuelo, ya habían propuesto una ruta alternativa.',
        acceptedAnswers: [
          'Cuando cancelaron el vuelo, ya habían propuesto una ruta alternativa.',
        ],
        requiredTargets: ['ya habían propuesto'],
        forbiddenTargets: ['propusieron', 'habían proponido'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Proponer follows poner → puesto → propuesto.',
        explanationEn:
          'The earlier action shifts to pluperfect: habían propuesto (irregular participle of proponer).',
      },
      {
        id: 'gex-p2-04-5',
        conceptId: 'gram-p2-04',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Para cuando terminó la reunión, los ingenieros todavía no habían rompido la dependencia antigua.',
        instructionEn:
          'Fix the past participle error in the pluperfect verb.',
        expectedAnswer:
          'Para cuando terminó la reunión, los ingenieros todavía no habían roto la dependencia antigua.',
        acceptedAnswers: [
          'Para cuando terminó la reunión, los ingenieros todavía no habían roto la dependencia antigua.',
        ],
        requiredTargets: ['habían roto'],
        forbiddenTargets: ['habían rompido', 'rompido'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Romper has an irregular past participle: roto.',
        explanationEn:
          'The past participle of romper is roto (never *rompido), giving "habían roto".',
      },
      {
        id: 'gex-p2-04-6',
        conceptId: 'gram-p2-04',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Antes de mudarme a Valencia, nunca ___ (vivir, yo) en una ciudad con tanto carril bici.',
        instructionEn:
          'Supply the first-person singular pluperfect indicative of "vivir".',
        expectedAnswer: 'había vivido',
        acceptedAnswers: ['había vivido'],
        requiredTargets: ['había vivido'],
        forbiddenTargets: ['viví', 'he vivido'],
        accentSensitive: false,
        hintEn: 'Imperfect of haber (yo = había) + regular participle vivido.',
        explanationEn:
          'An experience (or lack of one) prior to a past move uses the pluperfect: nunca había vivido.',
      },
    ],
  },

  {
    id: 'gram-p2-05',
    category: 'compound_tenses',
    title: 'Future Perfect (habrá + participio) for Future Milestones & Past Conjecture',
    cefr: 'B2',
    summary:
      'Using the future perfect to project completed actions by a future deadline and to express natural Spanish conjecture ("must have") about the recent past.',
    explanation:
      'The future perfect (habré, habrás, habrá, habremos, habrán + participio) serves two distinct functions at B2. First, temporal projection: an action completed prior to a future deadline, typically introduced by para + future date or dentro de + time (Para finales de año habremos reducido las emisiones un 20%). Second—and uniquely idiomatic in Spanish—epistemic conjecture about a completed past event (often corresponding to English "must have" or "I wonder if"): ¿Por qué no responde Elena? —Habrá perdido el enlace del tren (She must have missed the train connection). Avoid translating English "must have" with *debe haber every time; habrá + participio is often more natural and concise.',
    examples: [
      {
        es: 'Para 2029, el observatorio habrá cartografiado más de veinte mil millones de galaxias.',
        en: 'By 2029, the observatory will have mapped over twenty billion galaxies.',
        note: 'Future milestone introduced by "para + future year".',
      },
      {
        es: 'Las luces del laboratorio están apagadas; los técnicos ya habrán terminado las pruebas.',
        en: 'The lab lights are off; the technicians must have already finished the tests.',
        note: 'Epistemic conjecture about a recent completed event.',
      },
      {
        es: '¿Cuánto habrá costado rehabilitar esa antigua estación ferroviaria?',
        en: 'I wonder how much it must have cost to renovate that old train station?',
        note: 'Interrogative conjecture about a past fact.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Para el próximo lunes, ya terminaremos el informe hace horas.',
        correctedEs: 'Para el próximo lunes, ya habremos terminado el informe.',
        reasonEn:
          'An action completed before a future deadline ("para el próximo lunes") calls for the future perfect (habremos terminado).',
      },
      {
        incorrectEs: '¿Dónde están mis apuntes? Los habré ponido en la mochila.',
        correctedEs: '¿Dónde están mis apuntes? Los habré puesto en la mochila.',
        reasonEn:
          'Poner keeps its irregular past participle puesto in all compound tenses.',
      },
    ],
    communicativePromptEs:
      'Escribe una predicción con "para 2030 habremos..." y una conjetura sobre algo que probablemente ya pasó hoy usando futuro compuesto.',
    communicativePromptEn:
      'Write one prediction with "para 2030 habremos..." and one conjecture about something that probably already happened today using the future perfect.',
    exercises: [
      {
        id: 'gex-p2-05-1',
        conceptId: 'gram-p2-05',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Para el cierre del ejercicio fiscal, la cooperativa ___ (amortizar) casi toda la deuda inicial.',
        instructionEn:
          'Supply the third-person singular future perfect of "amortizar".',
        expectedAnswer: 'habrá amortizado',
        acceptedAnswers: ['habrá amortizado'],
        requiredTargets: ['habrá amortizado'],
        forbiddenTargets: ['amortizará', 'había amortizado'],
        accentSensitive: true,
        hintEn: 'Future of haber (habrá, with accent) + amortizado.',
        explanationEn:
          '"Para el cierre..." sets a future deadline for a completed milestone: habrá amortizado.',
      },
      {
        id: 'gex-p2-05-2',
        conceptId: 'gram-p2-05',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'No veo el archivo en la carpeta compartida; alguien lo ___ (mover) por error a otra ruta.',
        instructionEn:
          'Express conjecture ("must have moved") using the future perfect of "mover".',
        expectedAnswer: 'habrá movido',
        acceptedAnswers: ['habrá movido'],
        requiredTargets: ['habrá movido'],
        forbiddenTargets: ['movió', 'ha movido', 'había movido'],
        accentSensitive: true,
        hintEn: 'Conjecture about the recent past uses habrá + participio.',
        explanationEn:
          'Spanish uses the future perfect (habrá movido) idiomatically to deduce a probable past action.',
      },
      {
        id: 'gex-p2-05-3',
        conceptId: 'gram-p2-05',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Dentro de seis meses, ___ (migrar, nosotros) todas las bases de datos y ___ (reducir, nosotros) los costos de cómputo.',
        instructionEn:
          'Provide both nosotros future perfect forms (migrar, reducir) separated by a comma.',
        expectedAnswer: 'habremos migrado, habremos reducido',
        acceptedAnswers: [
          'habremos migrado, habremos reducido',
          'habremos migrado, reducido',
        ],
        expectedBlanks: [
          ['habremos migrado'],
          ['habremos reducido', 'reducido'],
        ],
        accentSensitive: false,
        hintEn: 'Nosotros future of haber = habremos (no accent).',
        explanationEn:
          'Both completed future milestones take habremos + past participle: habremos migrado, (habremos) reducido.',
      },
      {
        id: 'gex-p2-05-4',
        conceptId: 'gram-p2-05',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Probablemente el comité ya ha dicho su última palabra. → (Reescribe usando futuro compuesto de conjetura sin "probablemente")',
        instructionEn:
          'Rewrite removing "probablemente" and replacing "ha dicho" with the future perfect of conjecture.',
        expectedAnswer: 'El comité ya habrá dicho su última palabra.',
        acceptedAnswers: [
          'El comité ya habrá dicho su última palabra.',
          'Ya habrá dicho el comité su última palabra.',
        ],
        requiredTargets: ['habrá dicho'],
        forbiddenTargets: ['probablemente', 'ha dicho', 'habrá decido'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Replace "probablemente ... ha dicho" with "habrá dicho".',
        explanationEn:
          'The future perfect (habrá dicho) natively encodes epistemic probability without needing "probablemente".',
      },
      {
        id: 'gex-p2-05-5',
        conceptId: 'gram-p2-05',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: ¿Por qué no llegó el paquete? Lo habrán devolvido al almacén central.',
        instructionEn:
          'Correct the irregular past participle in the conjecture sentence.',
        expectedAnswer:
          '¿Por qué no llegó el paquete? Lo habrán devuelto al almacén central.',
        acceptedAnswers: [
          '¿Por qué no llegó el paquete? Lo habrán devuelto al almacén central.',
          'Lo habrán devuelto al almacén central.',
        ],
        requiredTargets: ['habrán devuelto'],
        forbiddenTargets: ['devolvido', 'habrán devolvido'],
        preservePolarity: false,
        accentSensitive: false,
        hintEn: 'Devolver has the irregular participle devuelto.',
        explanationEn:
          'Devolver forms its participle like volver: devuelto → "Lo habrán devuelto".',
      },
      {
        id: 'gex-p2-05-6',
        conceptId: 'gram-p2-05',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          '¿Cuántos artículos ___ (escribir, tú) para cuando termines el doctorado en junio?',
        instructionEn:
          'Supply the tú future perfect of "escribir".',
        expectedAnswer: 'habrás escrito',
        acceptedAnswers: ['habrás escrito'],
        requiredTargets: ['habrás escrito'],
        forbiddenTargets: ['habrás escribido', 'escribirás'],
        accentSensitive: true,
        hintEn: 'Tú future of haber = habrás (accent on á) + irregular participle escrito.',
        explanationEn:
          'Future completion before "para cuando termines" requires habrás + irregular participle escrito.',
      },
    ],
  },

  {
    id: 'gram-p2-06',
    category: 'compound_tenses',
    title: 'Conditional Perfect (habría + participio) for Unfulfilled Past & Hindsight',
    cefr: 'B2',
    summary:
      'Expressing unfulfilled past outcomes, polite hindsight advice, and past-in-the-past conjecture with habría + participio.',
    explanation:
      'The conditional perfect (habría, habrías, habría, habríamos, habrían + participio) expresses what would have happened under different past circumstances. Beyond full Type 3 si-clauses, B2 speakers constantly use it independently with implied conditions: Con otro proveedor habríamos ahorrado semanas (With another vendor we would have saved weeks); Yo en tu lugar habría pedido una segunda opinión (In your shoes I would have asked for a second opinion); Habría sido mejor reservar antes (It would have been better to book earlier). It also expresses conjecture about a past-before-past event: Para las diez ya habrían cerrado la biblioteca (By ten they had probably already closed the library).',
    examples: [
      {
        es: 'Sin el subsidio municipal, el proyecto solar habría resultado inviable.',
        en: 'Without the municipal subsidy, the solar project would have turned out unviable.',
        note: '"Sin + noun" provides an implicit counterfactual condition for habría resultado.',
      },
      {
        es: 'Yo en tu lugar habría negociado una cláusula de revisión salarial a los seis meses.',
        en: 'In your place, I would have negotiated a six-month salary review clause.',
        note: 'Hindsight advice using "yo en tu lugar + conditional perfect".',
      },
      {
        es: 'Habría convenido probar el algoritmo con datos rurales antes del lanzamiento nacional.',
        en: 'It would have been advisable to test the algorithm on rural data before the national launch.',
        note: 'Impersonal evaluation of a missed past opportunity.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Con más presupuesto, nosotros habríamos hacido una encuesta nacional.',
        correctedEs: 'Con más presupuesto, nosotros habríamos hecho una encuesta nacional.',
        reasonEn:
          'Hacer uses the irregular past participle hecho, never *hacido.',
      },
      {
        incorrectEs: 'Si me avisabas antes, habría venido; pero nunca habría podiendo adivinarlo.',
        correctedEs: 'Si me hubieras avisado antes, habría venido; pero nunca habría podido adivinarlo.',
        reasonEn:
          'Haber is always followed by a past participle (podido), never a gerund (*podiendo).',
      },
    ],
    communicativePromptEs:
      'Reflexiona sobre una decisión pasada (un viaje, una compra o un proyecto) y explica qué habrías hecho distinto con la información que tienes hoy.',
    communicativePromptEn:
      'Reflect on a past decision (a trip, purchase, or project) and explain what you would have done differently with what you know today.',
    exercises: [
      {
        id: 'gex-p2-06-1',
        conceptId: 'gram-p2-06',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Con un sistema de alerta temprana, la aerolínea ___ (evitar) la cancelación en cadena.',
        instructionEn:
          'Supply the third-person singular conditional perfect of "evitar".',
        expectedAnswer: 'habría evitado',
        acceptedAnswers: ['habría evitado'],
        requiredTargets: ['habría evitado'],
        forbiddenTargets: ['evitaría', 'había evitado'],
        accentSensitive: true,
        hintEn: 'Conditional of haber (habría) + past participle.',
        explanationEn:
          'An unfulfilled past outcome conditioned by "con un sistema..." takes habría evitado.',
      },
      {
        id: 'gex-p2-06-2',
        conceptId: 'gram-p2-06',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'A mi parecer, ___ (ser) más prudente esperar los datos definitivos del censo.',
        instructionEn:
          'Supply the conditional perfect of "ser" for a hindsight evaluation.',
        expectedAnswer: 'habría sido',
        acceptedAnswers: ['habría sido'],
        requiredTargets: ['habría sido'],
        forbiddenTargets: ['sería', 'había sido', 'fue'],
        accentSensitive: true,
        hintEn: 'Habría + past participle of ser (sido).',
        explanationEn:
          'Hindsight evaluation ("it would have been wiser") uses habría sido.',
      },
      {
        id: 'gex-p2-06-3',
        conceptId: 'gram-p2-06',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Sin esa pista en el archivo, nosotros nunca ___ (ver) la conexión ni ___ (proponer) la hipótesis correcta.',
        instructionEn:
          'Fill in both nosotros conditional perfect forms (ver, proponer) separated by a comma.',
        expectedAnswer: 'habríamos visto, habríamos propuesto',
        acceptedAnswers: [
          'habríamos visto, habríamos propuesto',
          'habríamos visto, propuesto',
        ],
        expectedBlanks: [
          ['habríamos visto'],
          ['habríamos propuesto', 'propuesto'],
        ],
        accentSensitive: false,
        hintEn: 'Irregular participles: ver → visto, proponer → propuesto.',
        explanationEn:
          'Both counterfactual past results require habríamos + irregular participles visto and propuesto.',
      },
      {
        id: 'gex-p2-06-4',
        conceptId: 'gram-p2-06',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Yo en tu lugar acepto la beca en Zúrich. → (Sitúa el consejo en el pasado usando condicional compuesto)',
        instructionEn:
          'Shift the advice into past hindsight using the conditional perfect of "aceptar".',
        expectedAnswer: 'Yo en tu lugar habría aceptado la beca en Zúrich.',
        acceptedAnswers: [
          'Yo en tu lugar habría aceptado la beca en Zúrich.',
          'En tu lugar yo habría aceptado la beca en Zúrich.',
        ],
        requiredTargets: ['habría aceptado'],
        forbiddenTargets: ['acepto', 'aceptaría', 'había aceptado'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Change acepto → habría aceptado.',
        explanationEn:
          'Past hindsight advice ("I would have accepted") uses habría + participio.',
      },
      {
        id: 'gex-p2-06-5',
        conceptId: 'gram-p2-06',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Sin el retraso en aduanas, los componentes habrían llegados el martes pasado.',
        instructionEn:
          'Fix the participle agreement error in the conditional perfect.',
        expectedAnswer:
          'Sin el retraso en aduanas, los componentes habrían llegado el martes pasado.',
        acceptedAnswers: [
          'Sin el retraso en aduanas, los componentes habrían llegado el martes pasado.',
        ],
        requiredTargets: ['habrían llegado'],
        forbiddenTargets: ['habrían llegados', 'llegados'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Past participles after haber are ALWAYS invariable masculine singular (-o).',
        explanationEn:
          'With auxiliary haber, the participle never agrees in gender or number: habrían llegado (not *llegados).',
      },
      {
        id: 'gex-p2-06-6',
        conceptId: 'gram-p2-06',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          '¿Por qué no contestó Diego ayer por la noche? Para esa hora ya se ___ (quedar) dormido tras el vuelo transatlántico.',
        instructionEn:
          'Supply the conditional perfect of "quedar" (after "se") for past-in-the-past conjecture.',
        expectedAnswer: 'habría quedado',
        acceptedAnswers: ['habría quedado'],
        requiredTargets: ['habría quedado'],
        forbiddenTargets: ['quedó', 'habrá quedado', 'había quedado'],
        accentSensitive: true,
        hintEn: 'Conjecture about an event already completed before a past reference point ("para esa hora ayer") uses habría + participio.',
        explanationEn:
          'Just as future perfect conjectures about the present-past, conditional perfect conjectures about a past-before-past moment: se habría quedado.',
      },
    ],
  },

  {
    id: 'gram-p2-07',
    category: 'reflexive_constructions',
    title: 'Accidental & Unplanned "se" Constructions (se me olvidó, se le rompió, se nos acabó)',
    cefr: 'B2',
    summary:
      'Framing unintended mishaps neutrally with se + indirect object pronoun + third-person verb agreeing with the affected item.',
    explanation:
      'When an event happens accidentally or without deliberate intent, Spanish distances the affected person from active agency using [se] + [indirect object pronoun: me, te, le, nos, les] + [3rd-person verb]. Crucially, the thing lost, dropped, broken, or forgotten is the grammatical subject, so the verb agrees with IT in number: Se me cayó el adaptador (singular) vs. Se me cayeron los lentes (plural). Common verbs include olvidarse, romperse, caerse, perderse, acabarse, borrarse, quemarse, quedarse (leaving something behind), and estropearse. If the affected person is named explicitly, add "a + person" (A Sofía se le borró el borrador).',
    examples: [
      {
        es: 'Durante la mudanza se nos rompieron dos copas antiguas que trajimos de Lisboa.',
        en: 'During the move, two antique glasses we brought from Lisbon broke on us.',
        note: 'Grammatical subject is "dos copas antiguas" (plural) → se nos rompieron.',
      },
      {
        es: 'A Mateo se le borró la tabla de métricas al cerrar la pestaña sin guardar.',
        en: 'Mateo accidentally lost the metrics table when closing the tab without saving.',
        note: 'Explicit "A Mateo" doubles the indirect pronoun "le"; verb agrees with singular "la tabla".',
      },
      {
        es: 'En pleno experimento se les acabó el nitrógeno líquido antes de enfriar el detector.',
        en: 'In the middle of the experiment, they ran out of liquid nitrogen before cooling the detector.',
        note: 'Acabarse + accidental se frames running out as an unplanned event.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Se me cayó los boletos del tren al sacar el pasaporte.',
        correctedEs: 'Se me cayeron los boletos del tren al sacar el pasaporte.',
        reasonEn:
          'The grammatical subject is plural ("los boletos"), so the verb must be plural (cayeron).',
      },
      {
        incorrectEs: 'Me rompió la pantalla del teléfono en el metro.',
        correctedEs: 'Se me rompió la pantalla del teléfono en el metro.',
        reasonEn:
          'Accidental constructions require the initial "se" before the indirect object pronoun (se me rompió).',
      },
    ],
    communicativePromptEs:
      'Cuenta dos contratiempos domésticos o laborales recientes usando el "se" accidental (uno en singular y otro en plural).',
    communicativePromptEn:
      'Describe two recent mishaps at home or work using accidental "se" (one with a singular subject and one with a plural subject).',
    exercises: [
      {
        id: 'gex-p2-07-1',
        conceptId: 'gram-p2-07',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Al bajar del taxi en Zúrich, ___ (quedar, a mí) los auriculares en el asiento trasero.',
        instructionEn:
          'Complete with the accidental "se" construction in preterite agreeing with "los auriculares" (for "yo").',
        expectedAnswer: 'se me quedaron',
        acceptedAnswers: ['se me quedaron'],
        requiredTargets: ['se me quedaron'],
        forbiddenTargets: ['se me quedó', 'me quedaron', 'me quedó'],
        accentSensitive: false,
        hintEn: 'se + me + 3rd-person plural preterite of quedar.',
        explanationEn:
          '"Los auriculares" is plural, so the verb agrees with it: se me quedaron.',
      },
      {
        id: 'gex-p2-07-2',
        conceptId: 'gram-p2-07',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Al equipo de campo ___ (estropear, a ellos) la batería portátil con el frío del altiplano.',
        instructionEn:
          'Supply the accidental "se" construction in preterite for "ellos" with singular subject "la batería".',
        expectedAnswer: 'se le estropeó',
        acceptedAnswers: ['se le estropeó', 'se les estropeó'],
        requiredTargets: ['estropeó'],
        forbiddenTargets: ['se le estropearon', 'les estropeó', 'le estropeó'],
        accentSensitive: true,
        hintEn: '"Al equipo" is grammatically singular (le), though plural "les" is also heard; "la batería" is singular (estropeó).',
        explanationEn:
          'With singular collective "al equipo" and singular subject "la batería", use "se le estropeó" (plural "les" is also accepted for "a ellos").',
      },
      {
        id: 'gex-p2-07-3',
        conceptId: 'gram-p2-07',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Ayer ___ (perder, a nosotros) la factura del hotel y además ___ (quemar, a nosotros) las tostadas del desayuno.',
        instructionEn:
          'Fill in both accidental "se" phrases for "nosotros" (first singular, second plural) separated by a comma.',
        expectedAnswer: 'se nos perdió, se nos quemaron',
        acceptedAnswers: ['se nos perdió, se nos quemaron'],
        expectedBlanks: [['se nos perdió'], ['se nos quemaron']],
        accentSensitive: false,
        hintEn: 'La factura (singular) → perdió; las tostadas (plural) → quemaron.',
        explanationEn:
          'Agreement tracks each grammatical subject: la factura → se nos perdió; las tostadas → se nos quemaron.',
      },
      {
        id: 'gex-p2-07-4',
        conceptId: 'gram-p2-07',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Rompí accidentalmente los filtros ópticos del laboratorio. → (Reescribe con "se" accidental para quitar intención)',
        instructionEn:
          'Rewrite without "accidentalmente" using the accidental "se" construction (starting with "Se me...").',
        expectedAnswer: 'Se me rompieron los filtros ópticos del laboratorio.',
        acceptedAnswers: [
          'Se me rompieron los filtros ópticos del laboratorio.',
        ],
        requiredTargets: ['se me rompieron'],
        forbiddenTargets: ['rompí', 'se me rompió', 'rompieron accidentalmente'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Shift active "rompí" to "Se me rompieron" agreeing with plural "los filtros ópticos".',
        explanationEn:
          'Replacing active "rompí" with "Se me rompieron" naturally expresses unintentional breakage without an adverb.',
      },
      {
        id: 'gex-p2-07-5',
        conceptId: 'gram-p2-07',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: A Clara le acabó las hojas de cálculo justo antes de exportar el cierre mensual.',
        instructionEn:
          'Fix both errors (missing "se" and singular/plural verb agreement) in the accidental construction.',
        expectedAnswer:
          'A Clara se le acabaron las hojas de cálculo justo antes de exportar el cierre mensual.',
        acceptedAnswers: [
          'A Clara se le acabaron las hojas de cálculo justo antes de exportar el cierre mensual.',
        ],
        requiredTargets: ['se le acabaron'],
        forbiddenTargets: ['le acabó', 'se le acabó'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Add "se" before "le" and agree "acabar" with plural "las hojas de cálculo".',
        explanationEn:
          'Accidental acabarse requires "se le" + plural preterite "acabaron" matching "las hojas de cálculo".',
      },
      {
        id: 'gex-p2-07-6',
        conceptId: 'gram-p2-07',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Ten cuidado con ese café junto al teclado, no vaya a ser que ___ (derramar, a ti) encima del portátil.',
        instructionEn:
          'Supply the accidental "se" construction in present subjunctive for "tú" with singular subject "ese café".',
        expectedAnswer: 'se te derrame',
        acceptedAnswers: ['se te derrame'],
        requiredTargets: ['se te derrame'],
        forbiddenTargets: ['te derrame', 'se te derrama', 'derrames'],
        accentSensitive: false,
        hintEn: '"No vaya a ser que" triggers present subjunctive; se + te + 3rd-person singular subjunctive.',
        explanationEn:
          'Accidental "se" works in the subjunctive too: se + te + derrame (singular for "ese café").',
      },
    ],
  },

  {
    id: 'gram-p2-08',
    category: 'object_pronouns',
    title: 'Double Object Pronouns, Enclisis & Accent Rules on Imperatives, Infinitives & Gerunds',
    cefr: 'B2',
    summary:
      'Attaching double pronouns accurately to affirmative imperatives, infinitives, and gerunds while placing written accents on stressed syllables and shifting back before negative imperatives.',
    explanation:
      'Pronoun placement obeys strict syntactic polarity and stress rules: (1) Affirmative imperatives REQUIRE enclisis (attaching pronouns directly to the verb): dímelo, envíaselo, explíqueselo. (2) Negative imperatives REQUIRE proclisis (pronouns precede the conjugated subjunctive verb): no me lo digas, no se lo envíes. (3) Periphrastic constructions with infinitives or gerunds permit EITHER proclisis before the auxiliary (Te lo estoy revisando; Se lo vamos a entregar) OR enclisis on the non-finite verb (Estoy revisándotelo; Vamos a entregárselo). Whenever adding one or two pronouns pushes the original stressed syllable to the third-to-last (esdrújula) or fourth-to-last (sobresdrújula) position, a written accent becomes mandatory: explica → explícamelo, revisando → revisándoselo, entregar → entregárselo.',
    examples: [
      {
        es: 'Cuando termines el análisis de riesgo, envíaselo al comité sin modificar los anexos.',
        en: 'When you finish the risk analysis, send it to the committee without modifying the appendices.',
        note: 'Affirmative tú command (envía) + se + lo → envíaselo (accent preserved on í).',
      },
      {
        es: 'No se lo confirmes a la prensa todavía; falta validar las cifras de exportación.',
        en: 'Do not confirm it to the press yet; the export figures still need validation.',
        note: 'Negative command moves both pronouns BEFORE the verb (proclisis).',
      },
      {
        es: 'La ingeniera está explicándoselo paso a paso al cliente en la videollamada.',
        en: 'The engineer is explaining it to them step by step on the video call.',
        note: 'Gerund + two enclitic pronouns requires an accent on the original stressed vowel: explicándoselo.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Si encuentras el fallo, me lo avisa o dilo a mí de inmediato.',
        correctedEs: 'Si encuentras el fallo, avísamelo o dímelo de inmediato.',
        reasonEn:
          'Affirmative imperatives require attached pronouns (enclisis) with written accents when stress falls on the antepenultimate syllable.',
      },
      {
        incorrectEs: 'No envíeselo antes de revisar las tablas de amortización.',
        correctedEs: 'No se lo envíes antes de revisar las tablas de amortización.',
        reasonEn:
          'Negative imperatives forbid enclisis; place pronouns between "no" and the verb (no se lo envíes).',
      },
    ],
    communicativePromptEs:
      'Imagina que coordinas un lanzamiento técnico con un colega: dale dos instrucciones afirmativas y una negativa usando pronombres dobles.',
    communicativePromptEn:
      'Imagine coordinating a technical launch with a colleague: give two affirmative commands and one negative command using double object pronouns.',
    exercises: [
      {
        id: 'gex-p2-08-1',
        conceptId: 'gram-p2-08',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'El borrador del contrato ya está firmado; por favor, ___ (mandar + a ella + el borrador, tú afirmativo) antes de las cinco.',
        instructionEn:
          'Form the affirmative tú imperative of "mandar" with double enclitic pronouns (include the written accent).',
        expectedAnswer: 'mándaselo',
        acceptedAnswers: ['mándaselo'],
        requiredTargets: ['mándaselo'],
        forbiddenTargets: ['mandaselo', 'se lo manda', 'mándalelo'],
        accentSensitive: true,
        hintEn: 'manda + le(→se) + lo → sobresdrújula requires accent on first "a".',
        explanationEn:
          'Affirmative command manda + se + lo becomes mándaselo, with mandatory written accent on á.',
      },
      {
        id: 'gex-p2-08-2',
        conceptId: 'gram-p2-08',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Ese dato todavía es confidencial: ___ (no decir + a ellos + el dato, tú negativo) hasta el comunicado oficial.',
        instructionEn:
          'Form the negative tú command of "decir" with double object pronouns.',
        expectedAnswer: 'no se lo digas',
        acceptedAnswers: ['no se lo digas'],
        requiredTargets: ['no se lo digas'],
        forbiddenTargets: ['no dígaselo', 'no le lo digas', 'no lo se digas'],
        accentSensitive: false,
        hintEn: 'Negative commands place pronouns before the subjunctive verb: no + se + lo + digas.',
        explanationEn:
          'Negative tú imperative uses present subjunctive (digas) with proclitic pronouns: no se lo digas.',
      },
      {
        id: 'gex-p2-08-3',
        conceptId: 'gram-p2-08',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Si el cliente pide las facturas de marzo, ___ (entregar, usted afirmativo) hoy mismo, pero ___ (no prometer, usted negativo) un descuento adicional.',
        instructionEn:
          'Supply affirmative usted command with double pronouns ("las facturas" + "al cliente") and negative usted command with "un descuento" + "al cliente" (comma-separated).',
        expectedAnswer: 'entrégueselas, no se lo prometa',
        acceptedAnswers: [
          'entrégueselas, no se lo prometa',
        ],
        expectedBlanks: [
          ['entrégueselas'],
          ['no se lo prometa'],
        ],
        accentSensitive: true,
        hintEn: 'Usted command of entregar = entregue (+ se + las = entrégueselas); negative = no se lo prometa.',
        explanationEn:
          'Affirmative usted command attaches pronouns (entrégueselas, accent on é); negative puts them in front (no se lo prometa).',
      },
      {
        id: 'gex-p2-08-4',
        conceptId: 'gram-p2-08',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Se lo estoy resumiendo al director financiero. → (Reescribe adjuntando ambos pronombres al gerundio)',
        instructionEn:
          'Move both pronouns onto the gerund (enclisis) with the required written accent.',
        expectedAnswer: 'Estoy resumiéndoselo al director financiero.',
        acceptedAnswers: [
          'Estoy resumiéndoselo al director financiero.',
        ],
        requiredTargets: ['estoy resumiéndoselo'],
        forbiddenTargets: ['se lo estoy', 'resumiéndolelo'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'resumiendo + se + lo → resumiéndoselo (accent on é).',
        explanationEn:
          'Attaching se + lo to resumiendo creates a sobresdrújula word requiring an accent: estoy resumiéndoselo.',
      },
      {
        id: 'gex-p2-08-5',
        conceptId: 'gram-p2-08',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Vamos a mostrarlelo a los inversores en la segunda diapositiva.',
        instructionEn:
          'Fix the double pronoun error ("lelo" → "selo") and add the required written accent on the infinitive.',
        expectedAnswer:
          'Vamos a mostrárselo a los inversores en la segunda diapositiva.',
        acceptedAnswers: [
          'Vamos a mostrárselo a los inversores en la segunda diapositiva.',
        ],
        requiredTargets: ['vamos a mostrárselo'],
        forbiddenTargets: ['mostrarlelo', 'le lo'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Third-person indirect le/les becomes "se" before "lo", and two attached pronouns require an accent on the infinitive ending (-ár).',
        explanationEn:
          'Mostrar + le(→se) + lo becomes esdrújula (mos-trár-se-lo), requiring both "se" and the written accent on á.',
      },
      {
        id: 'gex-p2-08-6',
        conceptId: 'gram-p2-08',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Di la verdad al auditor ahora mismo. → (Reemplaza ambos objetos con pronombres en imperativo afirmativo de tú)',
        instructionEn:
          'Replace "la verdad" and "al auditor" with attached double pronouns on the irregular tú command "di".',
        expectedAnswer: 'Dísela ahora mismo.',
        acceptedAnswers: ['Dísela ahora mismo.'],
        requiredTargets: ['dísela'],
        forbiddenTargets: ['se la di', 'dilela', 'dílala'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'di + se + la = dísela (esdrújula → accent on í).',
        explanationEn:
          'Monosyllabic imperative "di" takes an accent once two enclitic pronouns make it esdrújula: dísela.',
      },
    ],
  },

  {
    id: 'gram-p2-09',
    category: 'reflexive_constructions',
    title: 'Verbs of Change (ponerse, volverse, hacerse, llegar a ser, quedarse)',
    cefr: 'B2',
    summary:
      'Choosing the exact Spanish verb of becoming based on duration, volition, effort, and resultant loss rather than overusing a single translation for "become".',
    explanation:
      'English "become / get / turn" splits into five high-precision Spanish verbs of change: (1) ponerse + adj: sudden, temporary emotional or physical shifts (se puso nervioso, el cielo se puso oscuro). (2) volverse + adj/noun: deep, lasting, involuntary transformation of character or nature (el mercado se volvió volátil, se volvió imprescindible). (3) hacerse + noun/adj: voluntary, gradual change of profession, ideology, status, or natural progression (se hizo socia del despacho, se hizo tarde). (4) llegar a ser + noun/adj: hard-won culmination after a long process (llegó a ser directora del instituto). (5) quedarse + adj/participle/sin: permanent or lingering resultant state, especially after a shock or loss (se quedó sin batería, se quedaron perplejos).',
    examples: [
      {
        es: 'Tras la crisis energética, el alquiler en los barrios céntricos se volvió inasequible.',
        en: 'After the energy crisis, rent in central neighborhoods became unaffordable.',
        note: 'Volverse captures a lasting, structural shift not chosen by the subject.',
      },
      {
        es: 'Después de una década en investigación, Elena llegó a ser jefa de misión en la agencia espacial.',
        en: 'After a decade in research, Elena rose to become mission chief at the space agency.',
        note: 'Llegar a ser highlights culmination after sustained effort.',
      },
      {
        es: 'Al apagarse el proyector en plena ponencia, la sala se quedó en silencio absoluto.',
        en: 'When the projector shut off mid-talk, the room fell into complete silence.',
        note: 'Quedarse marks a resultant state triggered by an event.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Mi hermano se puso arquitecto después de seis años en la universidad.',
        correctedEs: 'Mi hermano se hizo arquitecto después de seis años en la universidad.',
        reasonEn:
          'Voluntary career or identity changes take hacerse (never ponerse, which is restricted to involuntary/temporary states).',
      },
      {
        incorrectEs: 'Cuando escuchó la noticia, se hizo muy pálido de repente.',
        correctedEs: 'Cuando escuchó la noticia, se puso muy pálido de repente.',
        reasonEn:
          'Sudden involuntary physical or emotional shifts use ponerse (se puso pálido).',
      },
    ],
    communicativePromptEs:
      'Describe cómo ha cambiado una industria, ciudad o carrera que conoces usando al menos dos verbos de cambio distintos (volverse, hacerse, llegar a ser, quedarse).',
    communicativePromptEn:
      'Describe how an industry, city, or career you know has changed using at least two different verbs of change.',
    exercises: [
      {
        id: 'gex-p2-09-1',
        conceptId: 'gram-p2-09',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Al ver caer las acciones un quince por ciento en diez minutos, varios inversores ___ (ponerse) muy nerviosos.',
        instructionEn:
          'Supply the third-person plural preterite of "ponerse" for a sudden emotional reaction.',
        expectedAnswer: 'se pusieron',
        acceptedAnswers: ['se pusieron'],
        requiredTargets: ['se pusieron'],
        forbiddenTargets: ['se hicieron', 'se volvieron', 'se ponieron'],
        accentSensitive: false,
        hintEn: 'Sudden emotional shift = ponerse (irregular preterite stem pus-).',
        explanationEn:
          'Ponerse captures sudden, temporary emotional shifts: se pusieron muy nerviosos.',
      },
      {
        id: 'gex-p2-09-2',
        conceptId: 'gram-p2-09',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Con la llegada de modelos abiertos ligeros, la inferencia local ___ (volverse) mucho más barata en pocos años.',
        instructionEn:
          'Supply the third-person singular preterite of "volverse" for a lasting structural shift.',
        expectedAnswer: 'se volvió',
        acceptedAnswers: ['se volvió'],
        requiredTargets: ['se volvió'],
        forbiddenTargets: ['se puso', 'se quedó', 'se hizo'],
        accentSensitive: true,
        hintEn: 'Lasting, non-volitional transformation of a market or technology uses volverse.',
        explanationEn:
          'Volverse denotes a durable, involuntary change in quality: se volvió mucho más barata.',
      },
      {
        id: 'gex-p2-09-3',
        conceptId: 'gram-p2-09',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Primero ___ (hacerse) traductora jurada por vocación y, con el tiempo, ___ (llegar a ser) intérprete jefe del parlamento.',
        instructionEn:
          'Supply preterite forms of "hacerse" (voluntary profession) and "llegar a ser" (eventual pinnacle) separated by a comma.',
        expectedAnswer: 'se hizo, llegó a ser',
        acceptedAnswers: ['se hizo, llegó a ser'],
        expectedBlanks: [['se hizo'], ['llegó a ser']],
        accentSensitive: false,
        hintEn: 'Voluntary profession = se hizo; hard-won career milestone = llegó a ser.',
        explanationEn:
          'Hacerse encodes voluntary entry into a profession; llegar a ser marks achieving a prestigious culmination over time.',
      },
      {
        id: 'gex-p2-09-4',
        conceptId: 'gram-p2-09',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'El distrito perdió toda la electricidad tras la tormenta. → (Reescribe usando "quedarse sin")',
        instructionEn:
          'Rewrite using the preterite of "quedarse sin" to express the resulting state of deprivation.',
        expectedAnswer:
          'El distrito se quedó sin electricidad tras la tormenta.',
        acceptedAnswers: [
          'El distrito se quedó sin electricidad tras la tormenta.',
          'El distrito se quedó sin toda la electricidad tras la tormenta.',
        ],
        requiredTargets: ['se quedó sin'],
        forbiddenTargets: ['se puso sin', 'se volvió sin', 'perdió'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Replace "perdió toda la electricidad" with "se quedó sin electricidad".',
        explanationEn:
          '"Quedarse sin + noun" is the idiomatic verb of change for ending up deprived of something.',
      },
      {
        id: 'gex-p2-09-5',
        conceptId: 'gram-p2-09',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Después de leer los resultados de la encuesta, todo el consejo se puso sorprendido.',
        instructionEn:
          'Replace the unnatural verb of change with the idiomatic verb used for astonishment/resultant reactions ("quedarse").',
        expectedAnswer:
          'Después de leer los resultados de la encuesta, todo el consejo se quedó sorprendido.',
        acceptedAnswers: [
          'Después de leer los resultados de la encuesta, todo el consejo se quedó sorprendido.',
        ],
        requiredTargets: ['se quedó sorprendido'],
        forbiddenTargets: ['se puso sorprendido'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Reactions of shock, surprise, or stillness (sorprendido, perplejo, boquiabierto) pair with quedarse.',
        explanationEn:
          'Past participles expressing stunned or lingering reactions (sorprendido, helado, callado) take quedarse, not ponerse.',
      },
      {
        id: 'gex-p2-09-6',
        conceptId: 'gram-p2-09',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'Apuremos el paso hacia la estación que ya ___ tarde y el último ferry sale a las nueve.',
        instructionEn:
          'Supply the idiomatic present-tense verb of change used with "tarde / de noche" (include pronoun).',
        expectedAnswer: 'se hace',
        acceptedAnswers: ['se hace', 'se está haciendo'],
        requiredTargets: ['se hace'],
        forbiddenTargets: ['se pone', 'se vuelve'],
        accentSensitive: false,
        hintEn: 'Natural time transitions (tarde, de noche) use hacerse.',
        explanationEn:
          'Expressions of time progression (hacerse tarde, hacerse de noche) always use hacerse: se hace tarde.',
      },
    ],
  },

  {
    id: 'gram-p2-10',
    category: 'por_para',
    title: 'Advanced "por" vs. "para" Discourse Connectors & Idiomatic Expressions',
    cefr: 'B2',
    summary:
      'Deploying high-register por/para connectors (por lo tanto, por si acaso, por más que, para colmo, estar por vs. estar para) in analytical speech and writing.',
    explanation:
      'At B2, por and para anchor essential discourse connectors and subtle aspectual idioms. Key connectors: por lo tanto / por consiguiente (therefore), por un lado... por otro (on the one hand... on the other), por si acaso (just in case), por más que + subj/ind (no matter how much), por supuesto (of course), para colmo (to make matters worse), para que conste (for the record), para entonces (by then). Notice also the verbal contrast: estar por + infinitive means "to be inclined to" (with people) or "still left to be done" (Quedan dos informes por revisar), whereas estar para + infinitive means "to be about to" or "to be in the mood for" (No estoy para bromas).',
    examples: [
      {
        es: 'La demanda superó las previsiones; por consiguiente, la planta ampliará su turno nocturno.',
        en: 'Demand exceeded forecasts; consequently, the plant will expand its night shift.',
        note: '"Por consiguiente" and "por lo tanto" introduce logical consequences.',
      },
      {
        es: 'El vuelo salió con dos horas de retraso y, para colmo, perdimos el último tren regional.',
        en: 'The flight left two hours late and, to top it all off, we missed the last regional train.',
        note: '"Para colmo" adds a crowning negative complication.',
      },
      {
        es: 'Todavía quedan tres cláusulas por negociar antes de firmar el acuerdo marco.',
        en: 'There are still three clauses left to negotiate before signing the framework agreement.',
        note: '"Quedar / estar por + infinitive" indicates pending, unfinished tasks.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Lleva un cargador extra para si acaso no hay enchufes en el vagón.',
        correctedEs: 'Lleva un cargador extra por si acaso no hay enchufes en el vagón.',
        reasonEn:
          '"Just in case" is always "por si acaso" (never *para si acaso).',
      },
      {
        incorrectEs: 'La muestra era demasiado pequeña; para lo tanto, no podemos generalizar.',
        correctedEs: 'La muestra era demasiado pequeña; por lo tanto, no podemos generalizar.',
        reasonEn:
          'Consecutive "therefore" is "por lo tanto" (causal logic takes por).',
      },
    ],
    communicativePromptEs:
      'Redacta un breve argumento profesional de tres frases que incluya "por un lado... por otro", "por lo tanto" y "para colmo" o "por si acaso".',
    communicativePromptEn:
      'Write a short three-sentence professional argument using "por un lado... por otro", "por lo tanto", and either "para colmo" or "por si acaso".',
    exercises: [
      {
        id: 'gex-p2-10-1',
        conceptId: 'gram-p2-10',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'El telescopio registró una variación inesperada; ___ lo tanto, repetiremos la medición mañana.',
        instructionEn:
          'Fill in "por" or "para" to complete the consecutive connector.',
        expectedAnswer: 'por',
        acceptedAnswers: ['por'],
        accentSensitive: false,
        hintEn: 'Logical consequence ("therefore") uses por.',
        explanationEn:
          '"Por lo tanto" is a fixed consecutive connector meaning "therefore".',
      },
      {
        id: 'gex-p2-10-2',
        conceptId: 'gram-p2-10',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'Nos cancelaron la reserva del hotel y, ___ colmo, empezó una huelga de taxis en toda la ciudad.',
        instructionEn:
          'Fill in "por" or "para" to complete the idiom meaning "to make matters worse".',
        expectedAnswer: 'para',
        acceptedAnswers: ['para'],
        accentSensitive: false,
        hintEn: 'The fixed idiom "to top it off" is "para colmo".',
        explanationEn:
          '"Para colmo" introduces an additional aggravating circumstance.',
      },
      {
        id: 'gex-p2-10-3',
        conceptId: 'gram-p2-10',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Todavía quedan dos módulos ___ probar, así que guarda una copia local ___ si acaso falla la nube.',
        instructionEn:
          'Supply the correct prepositions (pending task; "just in case") separated by a comma.',
        expectedAnswer: 'por, por',
        acceptedAnswers: ['por, por'],
        expectedBlanks: [['por'], ['por']],
        accentSensitive: false,
        hintEn: '"Quedar por + infinitivo" = left to do; "por si acaso" = just in case.',
        explanationEn:
          'Both idioms take "por": quedan dos módulos por probar (pending) and por si acaso (precaution).',
      },
      {
        id: 'gex-p2-10-4',
        conceptId: 'gram-p2-10',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Aunque insistas mucho, el banco no reducirá la comisión. → (Reescribe empezando con "Por más que...")',
        instructionEn:
          'Rewrite replacing "Aunque insistas mucho" with "Por más que..." (dropping "mucho").',
        expectedAnswer:
          'Por más que insistas, el banco no reducirá la comisión.',
        acceptedAnswers: [
          'Por más que insistas, el banco no reducirá la comisión.',
        ],
        requiredTargets: ['por más que insistas'],
        forbiddenTargets: ['para más que', 'aunque'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: '"Por más que + subjunctive" means "no matter how much".',
        explanationEn:
          '"Por más que insistas" conveys emphatic concession ("no matter how much you insist").',
      },
      {
        id: 'gex-p2-10-5',
        conceptId: 'gram-p2-10',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Quiero dejar claro, por que conste en el acta, que nuestra delegación votó en contra.',
        instructionEn:
          'Fix the preposition error in the fixed expression meaning "for the record".',
        expectedAnswer:
          'Quiero dejar claro, para que conste en el acta, que nuestra delegación votó en contra.',
        acceptedAnswers: [
          'Quiero dejar claro, para que conste en el acta, que nuestra delegación votó en contra.',
        ],
        requiredTargets: ['para que conste'],
        forbiddenTargets: ['por que conste'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Purpose clauses ("so that it is recorded") use "para que".',
        explanationEn:
          '"Para que conste" ("for the record / let it be noted") expresses purpose and requires "para".',
      },
      {
        id: 'gex-p2-10-6',
        conceptId: 'gram-p2-10',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'Después de catorce horas depurando el servidor, hoy no estoy ___ bromas.',
        instructionEn:
          'Fill in "por" or "para" in the idiom meaning "not in the mood for".',
        expectedAnswer: 'para',
        acceptedAnswers: ['para'],
        accentSensitive: false,
        hintEn: '"No estar para + noun" means "not to be in the mood/shape for".',
        explanationEn:
          '"No estar para bromas" uses para to indicate readiness or disposition.',
      },
    ],
  },

  {
    id: 'gram-p2-11',
    category: 'relative_clauses',
    title: 'Prepositional Relative Pronouns (en el cual, con la que, por los que) & cuyo',
    cefr: 'B2',
    summary:
      'Building crisp subordinate clauses after simple and compound prepositions with article + que/cual, human quien(es), and gender/number-agreeing cuyo.',
    explanation:
      'In formal and analytical Spanish, prepositions cannot be stranded at the end of a clause (never *"la ley que hablamos sobre"). Instead, place the preposition before the relative pronoun: (1) After short prepositions (en, de, con, a), use el/la/los/las + que (or el/la/los/las + cual in formal prose): la hipótesis en la que confiamos; el motivo por el cual renunció. (2) After multi-syllable or compound prepositions (mediante, según, durante, a través de, gracias a), always include the article (el que / el cual): el tratado mediante el cual se redujeron los aranceles. (3) For human antecedents after a preposition, quien/quienes is clean and natural (la editora con quien trabajé). (4) Cuyo/cuya/cuyos/cuyas ("whose") agrees with the POSSESSED noun that immediately follows it, never with the possessor.',
    examples: [
      {
        es: 'Publicaron el informe según el cual la densidad urbana reduce las emisiones per cápita.',
        en: 'They published the report according to which urban density reduces per-capita emissions.',
        note: 'Multi-syllable preposition "según" takes article + cual/que agreeing with "el informe".',
      },
      {
        es: 'Esa es la historiadora con quien revisamos los manuscritos mercantiles de Sevilla.',
        en: 'That is the historian with whom we reviewed the mercantile manuscripts from Seville.',
        note: '"Con quien" (or "con la que") cleanly links a human antecedent after a preposition.',
      },
      {
        es: 'Invertimos en una empresa energética cuyas baterías resisten temperaturas extremas.',
        en: 'We invested in an energy company whose batteries withstand extreme temperatures.',
        note: '"Cuyas" agrees with feminine plural "baterías", not singular "empresa".',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'El protocolo mediante que transferimos los datos acaba de actualizarse.',
        correctedEs: 'El protocolo mediante el cual transferimos los datos acaba de actualizarse.',
        reasonEn:
          'After multi-syllable prepositions like mediante, Spanish requires the article (el cual / el que), never bare "que".',
      },
      {
        incorrectEs: 'Visitamos un observatorio cuyo cúpula gira en menos de un minuto.',
        correctedEs: 'Visitamos un observatorio cuya cúpula gira en menos de un minuto.',
        reasonEn:
          'Cuyo agrees with the following possessed noun (la cúpula → cuya), not the masculine possessor (observatorio).',
      },
    ],
    communicativePromptEs:
      'Describe una institución, herramienta o libro importante para ti usando una cláusula con preposición + "el cual/la que" y otra con "cuyo/a/os/as".',
    communicativePromptEn:
      'Describe an institution, tool, or book important to you using one clause with preposition + "el cual/la que" and one with "cuyo/a/os/as".',
    exercises: [
      {
        id: 'gex-p2-11-1',
        conceptId: 'gram-p2-11',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'La normativa establece un marco a través ___ ___ los municipios pueden emitir bonos verdes.',
        instructionEn:
          'Supply the two words (contraction + relative pronoun) agreeing with "un marco" after "a través".',
        expectedAnswer: 'del cual',
        acceptedAnswers: ['del cual', 'del que'],
        accentSensitive: false,
        hintEn: 'de + el = del; pair with "cual" or "que" agreeing with masculine singular "marco".',
        explanationEn:
          'After compound preposition "a través de", use del cual (or del que) matching masculine singular "un marco".',
      },
      {
        id: 'gex-p2-11-2',
        conceptId: 'gram-p2-11',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'Analizamos una arquitectura neuronal ___ parámetros se ajustan dinámicamente durante la inferencia.',
        instructionEn:
          'Supply the possessive relative pronoun ("whose") agreeing with "parámetros".',
        expectedAnswer: 'cuyos',
        acceptedAnswers: ['cuyos'],
        accentSensitive: false,
        hintEn: 'Agreement is with the possessed noun "parámetros" (masculine plural).',
        explanationEn:
          'Parámetros is masculine plural, so the possessive relative pronoun is cuyos (even though arquitectura is feminine).',
      },
      {
        id: 'gex-p2-11-3',
        conceptId: 'gram-p2-11',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Es una alianza comercial ___ la que participan doce puertos y ___ tarifas permanecen estables todo el año.',
        instructionEn:
          'Supply the preposition before "la que" ("participar en") and the possessive relative agreeing with "tarifas" (comma-separated).',
        expectedAnswer: 'en, cuyas',
        acceptedAnswers: ['en, cuyas'],
        expectedBlanks: [['en'], ['cuyas']],
        accentSensitive: false,
        hintEn: 'Participar governs "en"; tarifas is feminine plural → cuyas.',
        explanationEn:
          '"Participar en" requires "en la que"; feminine plural "tarifas" requires "cuyas".',
      },
      {
        id: 'gex-p2-11-4',
        conceptId: 'gram-p2-11',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Elegimos una ruta ferroviaria. Por esa ruta cruzan menos trenes de carga. → (Combina en una sola oración usando "por la cual")',
        instructionEn:
          'Combine both sentences into one using "por la cual".',
        expectedAnswer:
          'Elegimos una ruta ferroviaria por la cual cruzan menos trenes de carga.',
        acceptedAnswers: [
          'Elegimos una ruta ferroviaria por la cual cruzan menos trenes de carga.',
        ],
        requiredTargets: ['por la cual cruzan'],
        forbiddenTargets: ['por esa ruta', 'por que cruzan'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Replace ". Por esa ruta" with "por la cual".',
        explanationEn:
          '"Por la cual" agrees with feminine singular "una ruta ferroviaria" and avoids repetition.',
      },
      {
        id: 'gex-p2-11-5',
        conceptId: 'gram-p2-11',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Contratamos una consultora que sus proyecciones acertaron el repunte de la inflación.',
        instructionEn:
          'Eliminate the ungrammatical "que sus" (quesuismo) using the proper possessive relative pronoun.',
        expectedAnswer:
          'Contratamos una consultora cuyas proyecciones acertaron el repunte de la inflación.',
        acceptedAnswers: [
          'Contratamos una consultora cuyas proyecciones acertaron el repunte de la inflación.',
        ],
        requiredTargets: ['cuyas proyecciones'],
        forbiddenTargets: ['que sus', 'cuya proyecciones'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Replace "que sus" with "cuyas" (agreeing with feminine plural "proyecciones").',
        explanationEn:
          'Standard Spanish replaces colloquial "que sus" with "cuyas" agreeing with "proyecciones".',
      },
      {
        id: 'gex-p2-11-6',
        conceptId: 'gram-p2-11',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'Los arquitectos con ___ diseñamos la estación intermodal ganaron el premio nacional.',
        instructionEn:
          'Supply the plural human relative pronoun after "con".',
        expectedAnswer: 'quienes',
        acceptedAnswers: ['quienes', 'los que', 'los cuales'],
        accentSensitive: false,
        hintEn: 'Plural of "quien" for human referents after a preposition.',
        explanationEn:
          'After a preposition with plural human antecedents ("los arquitectos"), use quienes (or los que / los cuales).',
      },
    ],
  },

  {
    id: 'gram-p2-12',
    category: 'agreement',
    title: 'Nominalization with Neuter "lo + Adjective/Participle" & "el hecho de que"',
    cefr: 'B2',
    summary:
      'Turning adjectives, participles, and whole clauses into abstract noun phrases with invariable neuter "lo" and "el hecho de que" + subjunctive/indicative.',
    explanation:
      'Advanced Spanish achieves conciseness by nominalizing qualities and entire propositions. (1) Neuter "lo" + masculine singular adjective/participle creates an abstract noun ("the [adj] thing/part"): lo difícil es coordinar los husos horarios; lo previsto ya se cumplió; lo más llamativo del estudio. Never pair "lo" with a feminine/plural noun (*lo cosa); the adjective stays invariable masculine singular—EXCEPT in the emphatic construction "lo + adj/adv + que", where the adjective DOES agree with the subject of the clause: No sabes lo caras que están las viviendas; Me sorprendió lo rápido que respondió el modelo. (2) "El hecho de que" turns an entire clause into a subject or prepositional object: El hecho de que los costos hayan bajado no garantiza rentabilidad (typically subjunctive when evaluated/presupposed at the start of a sentence; indicative is also possible when asserting a new fact after a main verb).',
    examples: [
      {
        es: 'Lo más complejo de la migración fue preservar la integridad de los registros históricos.',
        en: 'The most complex part of the migration was preserving the integrity of the historical records.',
        note: 'Neuter "lo" + masculine singular adjective "complejo" nominalizes an abstract aspect.',
      },
      {
        es: 'Impresiona lo precisas que son las mediciones interferométricas actuales.',
        en: 'It is impressive how precise current interferometric measurements are.',
        note: 'In "lo + adj + que", the adjective agrees with "las mediciones" (precisas).',
      },
      {
        es: 'El hecho de que el banco central haya pausado las subidas alivió a los mercados.',
        en: 'The fact that the central bank has paused rate hikes relieved the markets.',
        note: 'Clause-initial "el hecho de que" typically takes subjunctive (haya pausado) for an evaluated presupposed fact.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Lo buena de este barrio es la cercanía al transporte público.',
        correctedEs: 'Lo bueno de este barrio es la cercanía al transporte público.',
        reasonEn:
          'Abstract neuter "lo + adjective" always keeps the adjective in the invariable masculine singular form (lo bueno).',
      },
      {
        incorrectEs: 'Nos sorprendió lo caro que resultaron las entradas de la ópera.',
        correctedEs: 'Nos sorprendió lo caras que resultaron las entradas de la ópera.',
        reasonEn:
          'In "lo + adj + que" ("how [adj]"), the adjective must agree with the clause subject (las entradas → caras).',
      },
    ],
    communicativePromptEs:
      'Evalúa un avance tecnológico reciente usando "lo más prometedor", una exclamación indirecta con "lo + adjetivo + que" y una oración con "el hecho de que".',
    communicativePromptEn:
      'Evaluate a recent technological advance using "lo más prometedor", an indirect degree clause with "lo + adj + que", and a clause with "el hecho de que".',
    exercises: [
      {
        id: 'gex-p2-12-1',
        conceptId: 'gram-p2-12',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          '___ más urgente ahora es reducir el tiempo de respuesta en los nodos europeos.',
        instructionEn:
          'Supply the neuter article to nominalize "más urgente" ("the most urgent thing").',
        expectedAnswer: 'Lo',
        acceptedAnswers: ['Lo', 'lo'],
        accentSensitive: false,
        hintEn: 'Abstract neuter article before an adjective without a noun.',
        explanationEn:
          'Neuter "lo" nominalizes adjectives into abstract concepts: Lo más urgente.',
      },
      {
        id: 'gex-p2-12-2',
        conceptId: 'gram-p2-12',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'Al revisar los archivos, comprobamos lo ___ (extenso) que eran las rutas comerciales del Pacífico.',
        instructionEn:
          'Inflect "extenso" to agree with "las rutas comerciales" inside the "lo + adj + que" construction.',
        expectedAnswer: 'extensas',
        acceptedAnswers: ['extensas'],
        accentSensitive: false,
        hintEn: 'Unlike bare "lo extenso", "lo + adj + que" agrees in gender and number with the subject ("las rutas").',
        explanationEn:
          'In "lo + adj + que", the adjective agrees with feminine plural "las rutas": lo extensas que eran.',
      },
      {
        id: 'gex-p2-12-3',
        conceptId: 'gram-p2-12',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          '___ preocupante no es el costo inicial, sino el hecho de que las reservas ___ (disminuir, presente de subjuntivo) cada semestre.',
        instructionEn:
          'Supply the neuter article and the present subjunctive of "disminuir" (comma-separated).',
        expectedAnswer: 'Lo, disminuyan',
        acceptedAnswers: ['Lo, disminuyan', 'lo, disminuyan'],
        expectedBlanks: [
          ['Lo', 'lo'],
          ['disminuyan'],
        ],
        accentSensitive: false,
        hintEn: 'Neuter article = lo; verbs in -uir insert a "y" in subjunctive (disminuyan).',
        explanationEn:
          'Lo nominalizes "preocupante", and "el hecho de que" in an evaluative context triggers subjunctive: disminuyan.',
      },
      {
        id: 'gex-p2-12-4',
        conceptId: 'gram-p2-12',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Las baterías se cargan muy rápido y eso me impresiona. → (Reescribe empezando con "Me impresiona lo...")',
        instructionEn:
          'Nominalize the degree using "Me impresiona lo rápido que se cargan las baterías."',
        expectedAnswer: 'Me impresiona lo rápido que se cargan las baterías.',
        acceptedAnswers: [
          'Me impresiona lo rápido que se cargan las baterías.',
          'Me impresiona lo rápidas que se cargan las baterías.',
        ],
        requiredTargets: ['me impresiona lo'],
        forbiddenTargets: ['muy rápido', 'eso me impresiona'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Use "lo rápido que" (adverbial) before "se cargan las baterías".',
        explanationEn:
          '"Lo + adverb + que" expresses degree ("how fast"): Me impresiona lo rápido que se cargan las baterías.',
      },
      {
        id: 'gex-p2-12-5',
        conceptId: 'gram-p2-12',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Lo importante del contrato son las cláusulas, pero lo difícil de las negociaciones fueron los plazos y el hecho que nadie cedió.',
        instructionEn:
          'Fix the missing preposition "de" in "el hecho de que" (rewrite only the final clause or the full sentence).',
        expectedAnswer:
          'Lo importante del contrato son las cláusulas, pero lo difícil de las negociaciones fueron los plazos y el hecho de que nadie cedió.',
        acceptedAnswers: [
          'Lo importante del contrato son las cláusulas, pero lo difícil de las negociaciones fueron los plazos y el hecho de que nadie cedió.',
          'el hecho de que nadie cedió',
          'el hecho de que nadie cediera',
        ],
        requiredTargets: ['el hecho de que'],
        forbiddenTargets: ['el hecho que'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Never drop "de" before "que" after "el hecho" (avoid queísmo).',
        explanationEn:
          'Standard Spanish requires "el hecho de que" (with "de"), never *el hecho que.',
      },
      {
        id: 'gex-p2-12-6',
        conceptId: 'gram-p2-12',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'El hecho de que un algoritmo ___ (aprobar) una prueba estandarizada no demuestra comprensión real.',
        instructionEn:
          'Supply the present subjunctive of "aprobar" in this clause-initial theme.',
        expectedAnswer: 'apruebe',
        acceptedAnswers: ['apruebe'],
        requiredTargets: ['apruebe'],
        forbiddenTargets: ['aprueba', 'aprobará'],
        accentSensitive: false,
        hintEn: 'Stem-changing o→ue in present subjunctive after clause-initial "el hecho de que".',
        explanationEn:
          'Subject-position "el hecho de que" evaluating a premise takes present subjunctive: apruebe.',
      },
    ],
  },

  {
    id: 'gram-p2-13',
    category: 'prepositions',
    title: 'Concessive & Contrastive Connectors (pese a que, a pesar de, aun cuando, si bien, no obstante)',
    cefr: 'B2',
    summary:
      'Distinguishing nominal concessives (pese a / a pesar de + noun/infinitive) from clausal concessives (pese a que, aun cuando, si bien) and formal adverbial contrast (no obstante, ahora bien).',
    explanation:
      'Moving beyond repetitive "pero" and "aunque" requires matching each concessive connector to its exact syntactic complement: (1) Prepositional (followed by a noun, pronoun, or infinitive—NEVER a conjugated verb directly): pese a, a pesar de (Pese al retraso, entregamos el prototipo; A pesar de contar con poco margen). (2) Clausal (followed by a conjugated verb): pese a que / a pesar de que (indicative for known facts, subjunctive for hypothetical/dismissed facts), aun cuando (strong concession: "even though / even if", often subjunctive for hypotheticals), and si bien ("while / although", strictly indicative, very common in formal essays and journalism). (3) Discourse-level contrast between independent clauses: no obstante, sin embargo, ahora bien ("that said / however"), en cambio ("by contrast").',
    examples: [
      {
        es: 'Pese a la volatilidad cambiaria, el volumen de exportaciones tecnológicas creció un nueve por ciento.',
        en: 'Despite exchange-rate volatility, the volume of technology exports grew nine percent.',
        note: '"Pese a" directly precedes a noun phrase ("la volatilidad cambiaria"), without "que".',
      },
      {
        es: 'Si bien el nuevo tren ligero agiliza los traslados, todavía no cubre los barrios periféricos.',
        en: 'While the new light rail speeds up commutes, it still does not cover the outer neighborhoods.',
        note: '"Si bien" introduces a factual concession and always takes the indicative (agiliza).',
      },
      {
        es: 'Aun cuando surjan objeciones regulatorias, la alianza mantendrá su calendario de pruebas.',
        en: 'Even if regulatory objections arise, the alliance will keep its testing schedule.',
        note: '"Aun cuando" (no accent on "aun" = "even") takes subjunctive for hypothetical obstacles.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Pese a los precios subieron, la demanda turística no disminuyó.',
        correctedEs: 'Pese a que los precios subieron, la demanda turística no disminuyó.',
        reasonEn:
          'Before a conjugated verb ("subieron"), you must include "que": pese a que (or nominalize to "pese a la subida de precios").',
      },
      {
        incorrectEs: 'Si bien el estudio tenga limitaciones, aporta datos inéditos.',
        correctedEs: 'Si bien el estudio tiene limitaciones, aporta datos inéditos.',
        reasonEn:
          'Unlike aunque or aun cuando, "si bien" always takes the indicative (tiene), never the subjunctive.',
      },
    ],
    communicativePromptEs:
      'Redacta una valoración equilibrada de una política urbana o económica usando "si bien", "pese a" + sustantivo y "no obstante".',
    communicativePromptEn:
      'Write a balanced evaluation of an urban or economic policy using "si bien", "pese a" + noun, and "no obstante".',
    exercises: [
      {
        id: 'gex-p2-13-1',
        conceptId: 'gram-p2-13',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          '___ a las nubes altas sobre el desierto de Atacama, el radiotelescopio completó la observación.',
        instructionEn:
          'Supply the formal one-word concessive preposition before "a" ("despite").',
        expectedAnswer: 'Pese',
        acceptedAnswers: ['Pese', 'pese'],
        accentSensitive: false,
        hintEn: 'Formal equivalent of "a pesar de": ___ a + noun.',
        explanationEn:
          '"Pese a" + noun phrase expresses concession cleanly without "de".',
      },
      {
        id: 'gex-p2-13-2',
        conceptId: 'gram-p2-13',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Si bien la inteligencia artificial ___ (acelerar) la revisión documental, no sustituye el criterio jurídico.',
        instructionEn:
          'Supply the correct present-tense mood of "acelerar" after "si bien".',
        expectedAnswer: 'acelera',
        acceptedAnswers: ['acelera'],
        requiredTargets: ['acelera'],
        forbiddenTargets: ['acelere'],
        accentSensitive: false,
        hintEn: '"Si bien" always governs the indicative.',
        explanationEn:
          '"Si bien" introduces a conceded real fact and strictly takes the indicative: acelera.',
      },
      {
        id: 'gex-p2-13-3',
        conceptId: 'gram-p2-13',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'A pesar ___ haber invertido en fibra óptica, la zona rural sigue rezagada; ___ obstante, el plan municipal prevé ampliar la red en otoño.',
        instructionEn:
          'Supply the preposition completing "a pesar ___" and the word completing "___ obstante" (comma-separated).',
        expectedAnswer: 'de, no',
        acceptedAnswers: ['de, no'],
        expectedBlanks: [['de'], ['no']],
        accentSensitive: false,
        hintEn: '"A pesar de + infinitive"; formal contrast "no obstante".',
        explanationEn:
          '"A pesar de" governs an infinitive when subjects match, and "no obstante" introduces the contrasting clause.',
      },
      {
        id: 'gex-p2-13-4',
        conceptId: 'gram-p2-13',
        cefr: 'B2',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Pese a que el presupuesto se redujo, mantuvimos las becas. → (Reescribe nominalizando la concesión con "Pese a la reducción del presupuesto,...")',
        instructionEn:
          'Rewrite converting the clause into a prepositional noun phrase starting with "Pese a la reducción del presupuesto,".',
        expectedAnswer:
          'Pese a la reducción del presupuesto, mantuvimos las becas.',
        acceptedAnswers: [
          'Pese a la reducción del presupuesto, mantuvimos las becas.',
        ],
        requiredTargets: ['pese a la reducción del presupuesto'],
        forbiddenTargets: ['pese a que', 'se redujo'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Drop "que" when switching from a verb clause to a noun phrase.',
        explanationEn:
          'Nominalizing "se redujo" to "la reducción" removes "que": Pese a la reducción del presupuesto, mantuvimos las becas.',
      },
      {
        id: 'gex-p2-13-5',
        conceptId: 'gram-p2-13',
        cefr: 'B2',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: A pesar de que la escasez de agua, la cosecha de aceitunas fue estable.',
        instructionEn:
          'Fix the connector error before the noun phrase "la escasez de agua".',
        expectedAnswer:
          'A pesar de la escasez de agua, la cosecha de aceitunas fue estable.',
        acceptedAnswers: [
          'A pesar de la escasez de agua, la cosecha de aceitunas fue estable.',
          'Pese a la escasez de agua, la cosecha de aceitunas fue estable.',
        ],
        requiredTargets: ['la escasez de agua'],
        forbiddenTargets: ['a pesar de que la escasez', 'pese a que la escasez'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Remove "que" before a noun phrase ("la escasez de agua").',
        explanationEn:
          '"A pesar de" (not "a pesar de que") directly precedes a noun phrase with no verb.',
      },
      {
        id: 'gex-p2-13-6',
        conceptId: 'gram-p2-13',
        cefr: 'B2',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Aun cuando los costos energéticos ___ (duplicarse) el próximo invierno, la fábrica no trasladará su sede.',
        instructionEn:
          'Supply the present subjunctive of "duplicarse" after hypothetical "aun cuando".',
        expectedAnswer: 'se dupliquen',
        acceptedAnswers: ['se dupliquen'],
        requiredTargets: ['se dupliquen'],
        forbiddenTargets: ['se duplican', 'se duplicarán', 'dupliquen'],
        accentSensitive: false,
        hintEn: 'Include reflexive "se" and orthographic c→qu before e: duplicar → se dupliquen.',
        explanationEn:
          'Hypothetical future concession after "aun cuando" takes present subjunctive: se dupliquen.',
      },
    ],
  },

  // =========================================================================
  // C1 LESSONS (5): gram-p2-14 through gram-p2-18
  // =========================================================================
  {
    id: 'gram-p2-14',
    category: 'conditional_sentences',
    title: 'Mixed Conditionals (si hubiera... ahora sería / si tuviera... habría) & "de + infinitivo compuesto"',
    cefr: 'C1',
    summary:
      'Linking past counterfactual causes to present consequences (and permanent traits to past outcomes), plus compact literary conditionals with "de + infinitivo compuesto".',
    explanation:
      'Real analytical arguments rarely stay inside a single time frame. C1 Spanish relies on two mixed conditional patterns: (1) Past counterfactual cause → Present result: Si + pluperfect subjunctive, [hoy/ahora] + simple conditional (Si hubiéramos soterrado el cableado en 2010, hoy sufriríamos menos cortes). (2) Ongoing/general counterfactual state → Past result: Si + imperfect subjunctive, conditional perfect (Si la ciudad tuviera un sistema tarifario integrado, más viajeros habrían usado el metro ayer). In formal writing and executive speech, you can also condense a Type 3 or mixed protasis using "de + haber + participio": De haberlo sabido antes, hoy estaríamos en otra posición (= Si lo hubiéramos sabido antes...).',
    examples: [
      {
        es: 'Si el país hubiera invertido en almacenamiento hidroeléctrico hace veinte años, hoy dependería menos del gas importado.',
        en: 'If the country had invested in hydroelectric storage twenty years ago, today it would depend less on imported gas.',
        note: 'Past counterfactual (hubiera invertido) produces a present result (hoy dependería).',
      },
      {
        es: 'Si el algoritmo fuera más transparente, los reguladores habrían aprobado el piloto el trimestre pasado.',
        en: 'If the algorithm were more transparent (permanent trait), regulators would have approved the pilot last quarter.',
        note: 'General present/ongoing trait (fuera) explains a past outcome (habrían aprobado).',
      },
      {
        es: 'De haber anticipado la congestión portuaria, ahora no tendríamos inventario detenido en Róterdam.',
        en: 'Had we anticipated the port congestion, right now we would not have inventory stuck in Rotterdam.',
        note: '"De + haber + participio" concisely replaces "Si hubiéramos anticipado...".',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Si habríamos modernizado el puerto en 2015, hoy exportaríamos el doble.',
        correctedEs: 'Si hubiéramos modernizado el puerto en 2015, hoy exportaríamos el doble.',
        reasonEn:
          'Never place conditional perfect (habríamos) inside a si-clause; use pluperfect subjunctive (hubiéramos/hubiésemos).',
      },
      {
        incorrectEs: 'De habería sabido el tipo de cambio, habría cerrado la cobertura antes.',
        correctedEs: 'De haber sabido el tipo de cambio, habría cerrado la cobertura antes.',
        reasonEn:
          'The condensed conditional construction strictly takes the infinitive "de haber + participio", never a conjugated form.',
      },
    ],
    communicativePromptEs:
      'Formula dos hipótesis mixtas sobre historia económica, urbanismo o tu propia trayectoria: una de pasado→presente ("Si hubiera..., hoy...") y otra con "De haber...".',
    communicativePromptEn:
      'Write two mixed counterfactual hypotheses about economic history, urbanism, or your own path: one past→present ("Si hubiera..., hoy...") and one using "De haber...".',
    exercises: [
      {
        id: 'gex-p2-14-1',
        conceptId: 'gram-p2-14',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Si la universidad ___ (digitalizar) los planos en 2005, hoy cualquier investigador ___ (poder) consultarlos desde casa.',
        instructionEn:
          'Fill in the pluperfect subjunctive of "digitalizar" and the present-result simple conditional of "poder" (comma-separated).',
        expectedAnswer: 'hubiera digitalizado, podría',
        acceptedAnswers: [
          'hubiera digitalizado, podría',
          'hubiese digitalizado, podría',
        ],
        expectedBlanks: [
          ['hubiera digitalizado', 'hubiese digitalizado'],
          ['podría'],
        ],
        accentSensitive: false,
        hintEn: 'Past cause = hubiera/hubiese + participio; present consequence ("hoy") = simple conditional.',
        explanationEn:
          'Past→present mixed conditional pairs pluperfect subjunctive (hubiera digitalizado) with simple conditional (podría).',
      },
      {
        id: 'gex-p2-14-2',
        conceptId: 'gram-p2-14',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Si esa aerolínea ___ (tener) una política de cambios más flexible, nosotros ___ (reservar) con ellos la semana pasada.',
        instructionEn:
          'Fill in the imperfect subjunctive of "tener" (ongoing trait) and the conditional perfect of "reservar" (past result), comma-separated.',
        expectedAnswer: 'tuviera, habríamos reservado',
        acceptedAnswers: [
          'tuviera, habríamos reservado',
          'tuviese, habríamos reservado',
        ],
        expectedBlanks: [
          ['tuviera', 'tuviese'],
          ['habríamos reservado'],
        ],
        accentSensitive: false,
        hintEn: 'General trait = imperfect subjunctive (tuviera/tuviese); past outcome ("la semana pasada") = conditional perfect.',
        explanationEn:
          'Present-trait→past-result mixed conditional pairs imperfect subjunctive (tuviera) with conditional perfect (habríamos reservado).',
      },
      {
        id: 'gex-p2-14-3',
        conceptId: 'gram-p2-14',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'De ___ (detectar) la fuga térmica a tiempo, el satélite seguiría operativo en órbita polar.',
        instructionEn:
          'Complete the condensed "de + compound infinitive" protasis using "detectar".',
        expectedAnswer: 'haber detectado',
        acceptedAnswers: ['haber detectado'],
        requiredTargets: ['haber detectado'],
        forbiddenTargets: ['habría detectado', 'hubiera detectado', 'había detectado'],
        accentSensitive: false,
        hintEn: '"De + haber + participio" acts as a compact past counterfactual condition.',
        explanationEn:
          '"De haber detectado" replaces "Si hubiéramos/hubieran detectado" before the present conditional result "seguiría".',
      },
      {
        id: 'gex-p2-14-4',
        conceptId: 'gram-p2-14',
        cefr: 'C1',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Si hubiéramos firmado el contrato fijo en enero, hoy pagaríamos menos por kilovatio. → (Condensa la prótasis con "De haber...")',
        instructionEn:
          'Rewrite replacing the si-clause with the compact C1 construction "De haber...".',
        expectedAnswer:
          'De haber firmado el contrato fijo en enero, hoy pagaríamos menos por kilovatio.',
        acceptedAnswers: [
          'De haber firmado el contrato fijo en enero, hoy pagaríamos menos por kilovatio.',
        ],
        requiredTargets: ['de haber firmado', 'hoy pagaríamos'],
        forbiddenTargets: ['si hubiéramos', 'de hubiéramos'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Replace "Si hubiéramos firmado" with "De haber firmado".',
        explanationEn:
          '"De haber + participio" concisely expresses a past counterfactual condition linked to the present result "hoy pagaríamos".',
      },
      {
        id: 'gex-p2-14-5',
        conceptId: 'gram-p2-14',
        cefr: 'C1',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Si los arquitectos habrían respetado el cauce original, el barrio no sufriría inundaciones cada otoño.',
        instructionEn:
          'Fix the verb form inside the counterfactual si-clause.',
        expectedAnswer:
          'Si los arquitectos hubieran respetado el cauce original, el barrio no sufriría inundaciones cada otoño.',
        acceptedAnswers: [
          'Si los arquitectos hubieran respetado el cauce original, el barrio no sufriría inundaciones cada otoño.',
          'Si los arquitectos hubiesen respetado el cauce original, el barrio no sufriría inundaciones cada otoño.',
        ],
        requiredTargets: ['si los arquitectos', 'respetado el cauce original'],
        forbiddenTargets: ['habrían respetado', 'habían respetado'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Replace conditional perfect "habrían respetado" with pluperfect subjunctive.',
        explanationEn:
          'Standard Spanish prohibits conditional forms after "si": use pluperfect subjunctive (hubieran/hubiesen respetado).',
      },
      {
        id: 'gex-p2-14-6',
        conceptId: 'gram-p2-14',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Si el fundador no ___ (vender) la participación mayoritaria en 2021, ahora conservaría el control del consejo.',
        instructionEn:
          'Supply the pluperfect subjunctive of "vender" (3rd-person singular).',
        expectedAnswer: 'hubiera vendido',
        acceptedAnswers: ['hubiera vendido', 'hubiese vendido'],
        requiredTargets: ['vendido'],
        forbiddenTargets: ['habría vendido', 'vendió', 'había vendido'],
        accentSensitive: false,
        hintEn: 'Pluperfect subjunctive = hubiera/hubiese + vendido.',
        explanationEn:
          'A past counterfactual event ("en 2021") with a present consequence ("ahora conservaría") requires hubiera/hubiese vendido.',
      },
    ],
  },

  {
    id: 'gram-p2-15',
    category: 'indicative_subjunctive',
    title: 'Pluperfect Subjunctive (hubiera/hubiese + participio) & "como si" Counterfactual Clauses',
    cefr: 'C1',
    summary:
      'Using the pluperfect subjunctive for contrary-to-fact comparisons with "como si", past regrets with "ojalá", and unrealized prior conditions.',
    explanation:
      'The pluperfect subjunctive (hubiera/hubiese, hubieras/hubieses, hubiera/hubiese, hubiéramos/hubiésemos, hubieran/hubiesen + participio) expresses unrealized or counterfactual actions prior to a reference point. Its most distinctive C1 deployment is after "como si" ("as if / as though"): regardless of whether the main verb is in the present, future, or past, "como si" ALWAYS governs either the imperfect subjunctive (simultaneous counterfactual: Actúa como si no supiera el riesgo) or the pluperfect subjunctive (prior counterfactual: Habla del tratado como si lo hubiera redactado él mismo)—NEVER present indicative or present subjunctive. It also appears after "ojalá" for impossible past regrets (Ojalá hubiéramos salido antes), "sin que" for prior unfulfilled events, and "ni que" for ironic disbelief.',
    examples: [
      {
        es: 'El conferenciante explicó la crisis de 1929 como si la hubiera vivido en primera persona.',
        en: 'The speaker explained the 1929 crisis as if he had lived through it firsthand.',
        note: '"Como si" + pluperfect subjunctive marks a counterfactual prior experience.',
      },
      {
        es: 'El modelo responde con tanta seguridad como si tuviera acceso directo a la base de datos en tiempo real.',
        en: 'The model replies with such confidence as if it had direct access to the real-time database.',
        note: 'Even with a present main verb (responde), "como si" requires imperfect subjunctive (tuviera/tuviese).',
      },
      {
        es: 'Ojalá hubiéramos calibrado el telescopio antes de que apareciera la bruma costera.',
        en: 'If only we had calibrated the telescope before the coastal haze appeared.',
        note: '"Ojalá" + pluperfect subjunctive expresses regret over an unchangeable past.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'El analista opina sobre la reforma como si ha leído todo el expediente.',
        correctedEs: 'El analista opina sobre la reforma como si hubiera leído todo el expediente.',
        reasonEn:
          '"Como si" never takes the indicative or present perfect; use pluperfect subjunctive (hubiera/hubiese leído).',
      },
      {
        incorrectEs: 'Tratan el presupuesto municipal como si sea ilimitado.',
        correctedEs: 'Tratan el presupuesto municipal como si fuera ilimitado.',
        reasonEn:
          'Never use present subjunctive (*sea) after "como si"; it strictly requires imperfect or pluperfect subjunctive (fuera/fuese).',
      },
    ],
    communicativePromptEs:
      'Escribe una observación crítica usando "como si + pluscuamperfecto de subjuntivo" y un lamento retrospectivo con "ojalá hubiera/hubiéramos...".',
    communicativePromptEn:
      'Write one sharp observation using "como si + pluperfect subjunctive" and one retrospective regret with "ojalá hubiera/hubiéramos...".',
    exercises: [
      {
        id: 'gex-p2-15-1',
        conceptId: 'gram-p2-15',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Los mercados reaccionaron al comunicado como si el banco central ___ (anunciar) un recorte inmediato.',
        instructionEn:
          'Supply the pluperfect subjunctive of "anunciar" after "como si".',
        expectedAnswer: 'hubiera anunciado',
        acceptedAnswers: ['hubiera anunciado', 'hubiese anunciado'],
        requiredTargets: ['anunciado'],
        forbiddenTargets: ['anunció', 'había anunciado', 'haya anunciado'],
        accentSensitive: false,
        hintEn: 'Counterfactual prior action after "como si" = hubiera/hubiese + participio.',
        explanationEn:
          '"Como si" + prior unreal event requires pluperfect subjunctive: hubiera/hubiese anunciado.',
      },
      {
        id: 'gex-p2-15-2',
        conceptId: 'gram-p2-15',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Ojalá ___ (reservar, nosotros) los billetes del tren nocturno hace dos semanas, cuando aún quedaban cabinas.',
        instructionEn:
          'Supply the nosotros pluperfect subjunctive of "reservar" (watch the written accent).',
        expectedAnswer: 'hubiéramos reservado',
        acceptedAnswers: ['hubiéramos reservado', 'hubiésemos reservado'],
        requiredTargets: ['reservado'],
        forbiddenTargets: ['habíamos reservado', 'hayamos reservado', 'hubieramos reservado'],
        accentSensitive: true,
        hintEn: 'Nosotros form takes a mandatory accent: hubiéramos / hubiésemos.',
        explanationEn:
          'Past regret after "ojalá" takes pluperfect subjunctive with accent on é: hubiéramos/hubiésemos reservado.',
      },
      {
        id: 'gex-p2-15-3',
        conceptId: 'gram-p2-15',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'El software se comporta como si nadie ___ (poner) límites de memoria y como si el servidor ___ (ser) infinito.',
        instructionEn:
          'Supply pluperfect subjunctive of "poner" (irregular participle) and imperfect subjunctive of "ser" (comma-separated).',
        expectedAnswer: 'hubiera puesto, fuera',
        acceptedAnswers: [
          'hubiera puesto, fuera',
          'hubiese puesto, fuese',
          'hubiera puesto, fuese',
          'hubiese puesto, fuera',
        ],
        expectedBlanks: [
          ['hubiera puesto', 'hubiese puesto'],
          ['fuera', 'fuese'],
        ],
        accentSensitive: false,
        hintEn: 'Poner → puesto (hubiera/hubiese puesto); ser → fuera/fuese.',
        explanationEn:
          'Prior counterfactual takes pluperfect subjunctive (hubiera puesto); simultaneous counterfactual state takes imperfect subjunctive (fuera).',
      },
      {
        id: 'gex-p2-15-4',
        conceptId: 'gram-p2-15',
        cefr: 'C1',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'No escribieron ninguna cláusula de salida, pero el director habla de otro modo. → (Reescribe completando: "El director habla como si...")',
        instructionEn:
          'Complete the sentence using "El director habla como si hubieran escrito una cláusula de salida."',
        expectedAnswer:
          'El director habla como si hubieran escrito una cláusula de salida.',
        acceptedAnswers: [
          'El director habla como si hubieran escrito una cláusula de salida.',
          'El director habla como si hubiesen escrito una cláusula de salida.',
        ],
        requiredTargets: ['como si', 'escrito una cláusula de salida'],
        forbiddenTargets: ['han escrito', 'hayan escrito', 'habían escrito', 'escribido'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Use "como si" + pluperfect subjunctive of escribir (escrito).',
        explanationEn:
          '"Como si" triggers pluperfect subjunctive with irregular participle escrito: hubieran/hubiesen escrito.',
      },
      {
        id: 'gex-p2-15-5',
        conceptId: 'gram-p2-15',
        cefr: 'C1',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Me pareció extraño que ningún periodista haya preguntado por el déficit antes de la votación de ayer.',
        instructionEn:
          'Fix the subordinate verb tense to match the past-before-past sequence ("antes de la votación de ayer").',
        expectedAnswer:
          'Me pareció extraño que ningún periodista hubiera preguntado por el déficit antes de la votación de ayer.',
        acceptedAnswers: [
          'Me pareció extraño que ningún periodista hubiera preguntado por el déficit antes de la votación de ayer.',
          'Me pareció extraño que ningún periodista hubiese preguntado por el déficit antes de la votación de ayer.',
        ],
        requiredTargets: ['que ningún periodista', 'preguntado por el déficit'],
        forbiddenTargets: ['haya preguntado', 'había preguntado'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Shift present perfect subjunctive "haya preguntado" to pluperfect subjunctive.',
        explanationEn:
          'Evaluating an event prior to a past reference ("me pareció extraño... antes de ayer") requires pluperfect subjunctive (hubiera/hubiese preguntado).',
      },
      {
        id: 'gex-p2-15-6',
        conceptId: 'gram-p2-15',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Cerraron la investigación sin que el comité ___ (resolver) el origen de la anomalía orbital.',
        instructionEn:
          'Supply the pluperfect subjunctive of "resolver" (watch the irregular participle).',
        expectedAnswer: 'hubiera resuelto',
        acceptedAnswers: ['hubiera resuelto', 'hubiese resuelto'],
        requiredTargets: ['resuelto'],
        forbiddenTargets: ['hubiera resolvido', 'había resuelto', 'haya resuelto'],
        accentSensitive: false,
        hintEn: 'Resolver → irregular participle resuelto.',
        explanationEn:
          'Unrealized action prior to a past closure ("cerraron... sin que") takes pluperfect subjunctive: hubiera/hubiese resuelto.',
      },
    ],
  },

  {
    id: 'gram-p2-16',
    category: 'ser_estar',
    title: 'Journalistic & Academic Passive Syntax (ser + participio, estar + participio & pasiva refleja)',
    cefr: 'C1',
    summary:
      'Mastering the C1 three-way passive distinction: event passive (ser + participio), resultant state (estar + participio), agreeing pasiva refleja (se + verb), and impersonal se.',
    explanation:
      'English speakers frequently overuse literal "ser + past participle" in Spanish. C1 journalistic and academic prose chooses precisely among three structures: (1) Pasiva perifrástica (ser + agreeing participle + por + agent): highlights a dynamic event and usually names an explicit agent (La reforma fue aprobada por el senado en 2024). (2) Estar + agreeing participle: describes the static resultant state after an event, never an ongoing agentive action (La ley ya está aprobada y publicada). (3) Pasiva refleja (se + 3rd-person verb agreeing in number with the inanimate patient): the default idiomatic passive when no agent is named (Se aprobaron tres enmiendas; Se detectó una fuga). Crucially, do not confuse pasiva refleja with impersonal "se" (always 3rd-person SINGULAR before human direct objects introduced by personal "a": Se entrevistó a doce candidatas, never *Se entrevistaron a doce candidatas).',
    examples: [
      {
        es: 'El telescopio fue diseñado por un consorcio europeo, pero sus datos ya están publicados en acceso abierto.',
        en: 'The telescope was designed by a European consortium, and its data are already published in open access.',
        note: 'Dynamic event with agent (fue diseñado por) contrasts with resultant state (están publicados).',
      },
      {
        es: 'Durante la cumbre se firmaron cuatro convenios de cooperación energética.',
        en: 'During the summit, four energy cooperation agreements were signed.',
        note: 'Agentless pasiva refleja agrees in number with plural inanimate patient "cuatro convenios" → se firmaron.',
      },
      {
        es: 'Tras la auditoría se sancionó a varios directivos por ocultar pérdidas.',
        en: 'After the audit, several executives were sanctioned for concealing losses.',
        note: 'Impersonal "se" with personal "a" + human object stays strictly singular (se sancionó).',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'En el informe se analizaron a quince municipios costeros.',
        correctedEs: 'En el informe se analizaron quince municipios costeros.',
        reasonEn:
          'Inanimate patients do not take personal "a" in pasiva refleja (or if personal "a" is used with humans, the verb must stay singular: se entrevistó a quince alcaldes).',
      },
      {
        incorrectEs: 'Cuando llegamos al museo, las salas antiguas ya fueron cerradas desde las cinco.',
        correctedEs: 'Cuando llegamos al museo, las salas antiguas ya estaban cerradas desde las cinco.',
        reasonEn:
          'A static condition already in effect ("desde las cinco") requires estar + participle (estaban cerradas), not event passive ser.',
      },
    ],
    communicativePromptEs:
      'Redacta tres titulares o frases de estilo periodístico: una en pasiva con "ser + por", una de estado resultante con "estar + participio" y una en pasiva refleja plural.',
    communicativePromptEn:
      'Write three journalistic sentences: one event passive with "ser + por", one resultant state with "estar + participle", and one plural pasiva refleja.',
    exercises: [
      {
        id: 'gex-p2-16-1',
        conceptId: 'gram-p2-16',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'La muralla medieval ___ (ser) restaurada por especialistas locales en 2022 y hoy ___ (estar) abierta al público.',
        instructionEn:
          'Supply preterite of "ser" (event passive) and present of "estar" (resultant state) separated by a comma.',
        expectedAnswer: 'fue, está',
        acceptedAnswers: ['fue, está'],
        expectedBlanks: [['fue'], ['está']],
        accentSensitive: true,
        hintEn: 'Completed event with "por" agent = fue; current resultant state ("hoy") = está.',
        explanationEn:
          '"Fue restaurada por..." expresses the completed event; "está abierta" expresses the resulting state today.',
      },
      {
        id: 'gex-p2-16-2',
        conceptId: 'gram-p2-16',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'En el archivo nacional se ___ (descubrir, pretérito) recientemente dos mapas marítimos del siglo XVI.',
        instructionEn:
          'Conjugate "descubrir" in preterite to agree with the plural patient in this pasiva refleja.',
        expectedAnswer: 'descubrieron',
        acceptedAnswers: ['descubrieron'],
        requiredTargets: ['descubrieron'],
        forbiddenTargets: ['descubrió'],
        accentSensitive: false,
        hintEn: 'Pasiva refleja agrees in number with "dos mapas marítimos" (plural).',
        explanationEn:
          'In pasiva refleja with an inanimate plural patient ("dos mapas"), the verb must be plural: se descubrieron.',
      },
      {
        id: 'gex-p2-16-3',
        conceptId: 'gram-p2-16',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Durante la fase piloto se ___ (entrevistar, pretérito) a cuarenta urbanistas independientes.',
        instructionEn:
          'Supply the correct preterite form of "entrevistar" in this impersonal "se" sentence.',
        expectedAnswer: 'entrevistó',
        acceptedAnswers: ['entrevistó'],
        requiredTargets: ['entrevistó'],
        forbiddenTargets: ['entrevistaron'],
        accentSensitive: true,
        hintEn: 'With personal "a" + human direct object, impersonal "se" stays strictly 3rd-person singular.',
        explanationEn:
          'Because "a cuarenta urbanistas" is introduced by personal "a", the construction is impersonal and strictly singular: se entrevistó.',
      },
      {
        id: 'gex-p2-16-4',
        conceptId: 'gram-p2-16',
        cefr: 'C1',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Nuevos sensores térmicos fueron instalados en toda la línea de metro. → (Reescribe en pasiva refleja periodística empezando con "Se...")',
        instructionEn:
          'Transform the agentless ser-passive into idiomatic journalistic pasiva refleja starting with "Se instalaron...".',
        expectedAnswer:
          'Se instalaron nuevos sensores térmicos en toda la línea de metro.',
        acceptedAnswers: [
          'Se instalaron nuevos sensores térmicos en toda la línea de metro.',
        ],
        requiredTargets: ['se instalaron nuevos sensores térmicos'],
        forbiddenTargets: ['fueron instalados', 'se instaló'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Use "Se instalaron" agreeing with plural "nuevos sensores térmicos".',
        explanationEn:
          'Without an explicit "por" agent, Spanish journalism strongly prefers pasiva refleja: Se instalaron nuevos sensores térmicos...',
      },
      {
        id: 'gex-p2-16-5',
        conceptId: 'gram-p2-16',
        cefr: 'C1',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Ayer se convocaron a los representantes sindicales para negociar el convenio.',
        instructionEn:
          'Fix the verb number error in this impersonal "se" sentence with personal "a".',
        expectedAnswer:
          'Ayer se convocó a los representantes sindicales para negociar el convenio.',
        acceptedAnswers: [
          'Ayer se convocó a los representantes sindicales para negociar el convenio.',
        ],
        requiredTargets: ['se convocó a los representantes'],
        forbiddenTargets: ['se convocaron a'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Impersonal "se" before "a + human object" must be singular (convocó).',
        explanationEn:
          'With human direct objects preceded by "a", the verb cannot be pluralized: se convocó a los representantes.',
      },
      {
        id: 'gex-p2-16-6',
        conceptId: 'gram-p2-16',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'Las nuevas directrices de privacidad fueron ___ (redactar) por un comité independiente.',
        instructionEn:
          'Supply the past participle of "redactar" agreeing in gender and number with "las nuevas directrices".',
        expectedAnswer: 'redactadas',
        acceptedAnswers: ['redactadas'],
        accentSensitive: false,
        hintEn: 'Unlike with haber, participles after ser/estar agree in gender and number.',
        explanationEn:
          'Passive participles with ser agree with the feminine plural subject "las nuevas directrices": redactadas.',
      },
    ],
  },

  {
    id: 'gram-p2-17',
    category: 'verb_conjugations',
    title: 'Future & Conditional of Concession and Journalistic Distancing (será caro, pero... / habría dicho)',
    cefr: 'C1',
    summary:
      'Using concessive future/conditional to concede a point rhetorically before countering it, and journalistic conditional to report unverified claims with epistemic distance.',
    explanation:
      'At C1, the simple future, simple conditional, and conditional perfect operate far beyond time and hypothesis: (1) Concessive future (futuro de concesión): concedes a present objection before rebutting it with "pero" (Será caro, pero ahorra millones a largo plazo = "It may be expensive, but..."; Tendrá fallos de diseño, pero es el modelo más estable). (2) Concessive conditional (condicional de concesión): concedes a past objection (Sería arriesgado en su momento, pero salvó a la empresa = "It may have been risky at the time, but..."). (3) Journalistic/rumor conditional (condicional de rumor / distanciamiento): attributes unconfirmed information to external sources without vouching for its truth, ubiquitous in Spanish newsrooms (Según fuentes diplomáticas, el acuerdo se firmaría el viernes; El fallo habría afectado a dos millones de cuentas = "is reported to have affected").',
    examples: [
      {
        es: 'El modelo será lento en entrenarse, pero consume una fracción mínima de energía en producción.',
        en: 'The model may be slow to train, but it consumes a tiny fraction of energy in production.',
        note: 'Concessive future ("será lento, pero...") grants an objection to sharpen the rebuttal.',
      },
      {
        es: 'Aquella reforma urbanística tendría detractores al principio, pero hoy nadie imagina la avenida sin árboles.',
        en: 'That urban reform may have had critics at first, but today no one imagines the avenue without trees.',
        note: 'Concessive conditional ("tendría..., pero...") concedes a past point.',
      },
      {
        es: 'Según el informe preliminar, la filtración habría ocurrido durante una actualización rutinaria del servidor.',
        en: 'According to the preliminary report, the leak reportedly occurred during a routine server update.',
        note: 'Journalistic conditional perfect ("habría ocurrido") distances the writer from an unconfirmed past claim.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'Puede ser que será muy complejo, pero debemos auditar el código fuente.',
        correctedEs: 'Será muy complejo, pero debemos auditar el código fuente.',
        reasonEn:
          'The concessive future stands on its own without "puede ser que" (which itself requires subjunctive "sea").',
      },
      {
        incorrectEs: 'Según rumores del mercado, el banco comprará la filial ayer por la tarde.',
        correctedEs: 'Según rumores del mercado, el banco habría comprado la filial ayer por la tarde.',
        reasonEn:
          'Unconfirmed past claims attributed to rumors use the journalistic conditional perfect (habría comprado), not simple future.',
      },
    ],
    communicativePromptEs:
      'Escribe una réplica elegante usando el futuro de concesión ("Será / Tendrá..., pero...") y un breve titular de prensa con condicional de rumor ("Según fuentes..., habría...").',
    communicativePromptEn:
      'Write a sharp rebuttal using the concessive future ("Será / Tendrá..., pero...") and a brief news lead with the distancing conditional ("Según fuentes..., habría...").',
    exercises: [
      {
        id: 'gex-p2-17-1',
        conceptId: 'gram-p2-17',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'El prototipo ___ (tener) sus limitaciones todavía, pero ya supera al sistema actual en precisión diagnóstica.',
        instructionEn:
          'Use the concessive simple future of "tener" ("may have") to grant the objection before "pero".',
        expectedAnswer: 'tendrá',
        acceptedAnswers: ['tendrá'],
        requiredTargets: ['tendrá'],
        forbiddenTargets: ['tiene', 'tenga', 'tenerá'],
        accentSensitive: true,
        hintEn: 'Irregular future stem of tener = tendr- + -á.',
        explanationEn:
          'Concessive future "tendrá" concisely conveys "it may well have its limitations, but...".',
      },
      {
        id: 'gex-p2-17-2',
        conceptId: 'gram-p2-17',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Según fuentes cercanas a la negociación, ambas aerolíneas ___ (anunciar) la fusión esta misma semana.',
        instructionEn:
          'Supply the journalistic distancing conditional of "anunciar" (3rd-person plural).',
        expectedAnswer: 'anunciarían',
        acceptedAnswers: ['anunciarían'],
        requiredTargets: ['anunciarían'],
        forbiddenTargets: ['anuncian', 'anunciarán', 'anunciaron'],
        accentSensitive: true,
        hintEn: 'Unconfirmed upcoming report uses simple conditional (-ían).',
        explanationEn:
          'Spanish journalism uses the simple conditional (anunciarían) to report an unconfirmed upcoming announcement.',
      },
      {
        id: 'gex-p2-17-3',
        conceptId: 'gram-p2-17',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'El puente ___ (costar) más de lo previsto hace una década, pero hoy ___ (valer) cada centavo que invirtió la ciudad.',
        instructionEn:
          'Supply the concessive simple conditional of "costar" (past concession) and present indicative of "valer" (current fact), comma-separated.',
        expectedAnswer: 'costaría, vale',
        acceptedAnswers: ['costaría, vale'],
        expectedBlanks: [['costaría'], ['vale']],
        accentSensitive: true,
        hintEn: 'Past concession ("hace una década") = conditional (costaría); present rebuttal ("hoy") = indicative (vale).',
        explanationEn:
          'Costaría concedes a past objection rhetorically, while present indicative "vale" asserts the current payoff.',
      },
      {
        id: 'gex-p2-17-4',
        conceptId: 'gram-p2-17',
        cefr: 'C1',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Aunque el algoritmo es opaco, detecta el fraude con eficacia. → (Reescribe con futuro de concesión y "pero", eliminando "aunque")',
        instructionEn:
          'Rewrite using the concessive future of "ser" and "pero" (removing "Aunque").',
        expectedAnswer:
          'El algoritmo será opaco, pero detecta el fraude con eficacia.',
        acceptedAnswers: [
          'El algoritmo será opaco, pero detecta el fraude con eficacia.',
          'Será opaco el algoritmo, pero detecta el fraude con eficacia.',
        ],
        requiredTargets: ['será opaco', 'pero'],
        forbiddenTargets: ['aunque', 'es opaco'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Shift "Aunque el algoritmo es opaco," to "El algoritmo será opaco, pero...".',
        explanationEn:
          'The concessive future "será opaco, pero..." creates a natural, persuasive C1 rhetorical turn.',
      },
      {
        id: 'gex-p2-17-5',
        conceptId: 'gram-p2-17',
        cefr: 'C1',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Según la investigación preliminar, la tormenta solar dañó tres satélites meteorológicos. → (Añade distanciamiento periodístico cambiando "dañó" a condicional compuesto)',
        instructionEn:
          'Add journalistic epistemic distance by replacing "dañó" with the conditional perfect.',
        expectedAnswer:
          'Según la investigación preliminar, la tormenta solar habría dañado tres satélites meteorológicos.',
        acceptedAnswers: [
          'Según la investigación preliminar, la tormenta solar habría dañado tres satélites meteorológicos.',
        ],
        requiredTargets: ['habría dañado'],
        forbiddenTargets: ['dañó', 'habrá dañado'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Unconfirmed past event in news reporting → habría + participio (habría dañado).',
        explanationEn:
          'Replacing preterite "dañó" with "habría dañado" signals that the damage is reported by preliminary findings rather than verified fact.',
      },
      {
        id: 'gex-p2-17-6',
        conceptId: 'gram-p2-17',
        cefr: 'C1',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Según testigos locales, el buque mercante ha perdido el rumbo antes de encallar, aunque todavía no hay confirmación oficial.',
        instructionEn:
          'Replace "ha perdido" with the journalistic distancing conditional perfect to match "todavía no hay confirmación oficial".',
        expectedAnswer:
          'Según testigos locales, el buque mercante habría perdido el rumbo antes de encallar, aunque todavía no hay confirmación oficial.',
        acceptedAnswers: [
          'Según testigos locales, el buque mercante habría perdido el rumbo antes de encallar, aunque todavía no hay confirmación oficial.',
        ],
        requiredTargets: ['habría perdido'],
        forbiddenTargets: ['ha perdido'],
        preservePolarity: true,
        accentSensitive: true,
        hintEn: 'Use conditional perfect "habría perdido" for unconfirmed past reports.',
        explanationEn:
          'When reporting an unconfirmed past incident attributed to witnesses, Spanish uses "habría perdido" rather than indicative "ha perdido".',
      },
    ],
  },

  {
    id: 'gram-p2-18',
    category: 'idiomatic_constructions',
    title: 'Nuanced Verbal Periphrases (venir a + inf, dar por + part, acabar por + inf, llegar a + inf)',
    cefr: 'C1',
    summary:
      'Expressing approximation, settled assumptions, eventual outcomes, and extreme culmination idiomatically with C1 verbal periphrases.',
    explanation:
      'High-level Spanish packs subtle pragmatic attitudes into concise verbal periphrases that English expresses with adverbs or whole clauses: (1) venir a + infinitive: expresses approximation or core meaning ("roughly amounts to / essentially means"): La reforma viene a costar dos millones; Eso viene a decir que no habrá recortes. (2) dar por + agreeing past participle (or adjective): treats a state as settled, finished, or taken for granted: dar por concluida la sesión, dar por sentado que..., dar por perdida la señal, dar por hecho. (3) acabar por + infinitive / acabar + gerundio: highlights the eventual outcome after delays or resistance (Acabó por aceptar el arbitraje; Acabaron adoptando el estándar abierto). (4) llegar a + infinitive: signals reaching an extreme threshold, culmination, or surprising extent (La deuda llegó a superar el cien por ciento del PIB; ¿Cómo llegaste a pensar eso?).',
    examples: [
      {
        es: 'La cláusula de exclusividad viene a restringir la competencia en todo el corredor logístico.',
        en: 'The exclusivity clause essentially amounts to restricting competition across the entire logistics corridor.',
        note: '"Venir a + infinitive" summarizes the practical essence or approximate effect.',
      },
      {
        es: 'No debemos dar por sentada la estabilidad de la cadena de suministro sin auditorías periódicas.',
        en: 'We should not take supply-chain stability for granted without periodic audits.',
        note: '"Dar por sentado/a" agrees with the direct object ("la estabilidad" → sentada).',
      },
      {
        es: 'Tras meses de desacuerdo técnico, ambos equipos acabaron por adoptar un protocolo común.',
        en: 'After months of technical disagreement, both teams ended up adopting a common protocol.',
        note: '"Acabar por + infinitive" marks the eventual resolution of a drawn-out process.',
      },
    ],
    counterexamples: [
      {
        incorrectEs: 'El comité dio por concluido la negociación después de medianoche.',
        correctedEs: 'El comité dio por concluida la negociación después de medianoche.',
        reasonEn:
          'In "dar por + participle", the participle acts as an object predicate and MUST agree with the direct object (la negociación → concluida).',
      },
      {
        incorrectEs: 'El coste total viene costar alrededor de quince millones de euros.',
        correctedEs: 'El coste total viene a costar alrededor de quince millones de euros.',
        reasonEn:
          'The approximative periphrasis strictly requires the preposition "a": venir a + infinitive.',
      },
    ],
    communicativePromptEs:
      'Analiza una tendencia reciente en tecnología, economía o política usando al menos dos de estas perífrasis: "venir a + inf", "dar por + participio", "acabar por + inf" o "llegar a + inf".',
    communicativePromptEn:
      'Analyze a recent trend in tech, economics, or policy using at least two of these periphrases: "venir a + inf", "dar por + participle", "acabar por + inf", or "llegar a + inf".',
    exercises: [
      {
        id: 'gex-p2-18-1',
        conceptId: 'gram-p2-18',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'En términos reales, el ajuste fiscal ___ ___ reducir el gasto discrecional en casi un cuatro por ciento.',
        instructionEn:
          'Supply the two words (present indicative of "venir" + preposition) meaning "essentially amounts to".',
        expectedAnswer: 'viene a',
        acceptedAnswers: ['viene a'],
        accentSensitive: false,
        hintEn: 'Venir (3rd-person singular present) + a + infinitive.',
        explanationEn:
          '"Viene a + infinitive" expresses approximation or practical equivalence ("essentially amounts to").',
      },
      {
        id: 'gex-p2-18-2',
        conceptId: 'gram-p2-18',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'exact_lexical',
        promptEs:
          'La presidenta dio por ___ (terminar) la audiencia una vez leídas todas las alegaciones.',
        instructionEn:
          'Supply the past participle of "terminar" agreeing with "la audiencia".',
        expectedAnswer: 'terminada',
        acceptedAnswers: ['terminada'],
        accentSensitive: false,
        hintEn: 'The participle in "dar por + participle" agrees with the direct object ("la audiencia").',
        explanationEn:
          '"La audiencia" is feminine singular, so the participle agrees: dio por terminada.',
      },
      {
        id: 'gex-p2-18-3',
        conceptId: 'gram-p2-18',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'ordered_multi_blank',
        promptEs:
          'Tras dos intentos fallidos, el equipo ___ por rediseñar la antena y el proyecto ___ a superar todas las pruebas térmicas.',
        instructionEn:
          'Supply preterite of "acabar" (eventual outcome) and preterite of "llegar" (culmination), comma-separated.',
        expectedAnswer: 'acabó, llegó',
        acceptedAnswers: ['acabó, llegó'],
        expectedBlanks: [['acabó'], ['llegó']],
        accentSensitive: true,
        hintEn: '"Acabar por + inf" = end up doing; "llegar a + inf" = manage to / reach the point of.',
        explanationEn:
          'Acabó por rediseñar expresses the eventual resolution, and llegó a superar highlights the culminating achievement.',
      },
      {
        id: 'gex-p2-18-4',
        conceptId: 'gram-p2-18',
        cefr: 'C1',
        kind: 'transformation',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Nunca debes asumir sin comprobar que la red es segura. → (Reescribe usando "dar por sentada la seguridad de la red")',
        instructionEn:
          'Rewrite concisely using "Nunca debes dar por sentada la seguridad de la red."',
        expectedAnswer: 'Nunca debes dar por sentada la seguridad de la red.',
        acceptedAnswers: [
          'Nunca debes dar por sentada la seguridad de la red.',
        ],
        requiredTargets: ['dar por sentada la seguridad'],
        forbiddenTargets: ['dar por sentado la seguridad', 'asumir sin comprobar'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: 'Agree "sentada" with feminine singular "la seguridad".',
        explanationEn:
          '"Dar por sentado/a" means "to take for granted" and agrees with the direct object: dar por sentada la seguridad.',
      },
      {
        id: 'gex-p2-18-5',
        conceptId: 'gram-p2-18',
        cefr: 'C1',
        kind: 'error_fix',
        gradingStrategy: 'sentence_transformation',
        promptEs:
          'Corrige: Tras perder contacto durante tres semanas, los ingenieros dieron por perdido la sonda lunar.',
        instructionEn:
          'Fix the participle gender agreement in the "dar por + participle" construction.',
        expectedAnswer:
          'Tras perder contacto durante tres semanas, los ingenieros dieron por perdida la sonda lunar.',
        acceptedAnswers: [
          'Tras perder contacto durante tres semanas, los ingenieros dieron por perdida la sonda lunar.',
        ],
        requiredTargets: ['dieron por perdida la sonda'],
        forbiddenTargets: ['dieron por perdido la sonda'],
        preservePolarity: true,
        accentSensitive: false,
        hintEn: '"La sonda lunar" is feminine singular → perdida.',
        explanationEn:
          'In "dar por + participle", the participle must agree with the feminine direct object "la sonda": dieron por perdida.',
      },
      {
        id: 'gex-p2-18-6',
        conceptId: 'gram-p2-18',
        cefr: 'C1',
        kind: 'cloze',
        gradingStrategy: 'conjugation_target',
        promptEs:
          'Durante la burbuja de 2021, algunas valoraciones ___ (llegar, pretérito) a triplicar los ingresos proyectados.',
        instructionEn:
          'Supply the third-person plural preterite of "llegar" in the culminating periphrasis "llegar a + infinitive".',
        expectedAnswer: 'llegaron',
        acceptedAnswers: ['llegaron'],
        requiredTargets: ['llegaron'],
        forbiddenTargets: ['llegaban', 'llegan'],
        accentSensitive: false,
        hintEn: 'Completed past extreme threshold ("durante la burbuja de 2021") = preterite llegaron.',
        explanationEn:
          '"Llegaron a triplicar" captures reaching an extreme, notable past degree.',
      },
    ],
  },
];
