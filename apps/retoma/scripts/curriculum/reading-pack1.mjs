// Curated Adult Spanish Reading Passages — Pack 1 (21 passages: pas-p1-01 to pas-p1-21)
// Domains: travel_daily, urban_housing, economics, automobiles, history_politics
// CEFR distribution: 4 A2 (short), 11 B1 (medium), 6 B2 (medium/long)

export const readingPack1 = [
  // ==========================================================================
  // A2 PASSAGES (4) — short, 4–5 sentences
  // ==========================================================================
  {
    id: 'pas-p1-01',
    title: 'Una mañana en el mercado de barrio',
    subtitle: 'Fruta de temporada, trato cercano y compras sin prisa',
    cefr: 'A2',
    lengthBand: 'short',
    wordCount: 80,
    topics: ['travel_daily'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; everyday illustrative narrative, not a cited report.',
    sentences: [
      {
        id: 'pas-p1-01-s1',
        es: 'Todos los sábados por la mañana, camino seis cuadras hasta el mercado de mi barrio con dos bolsas de tela.',
        en: 'Every Saturday morning, I walk six blocks to my neighborhood market with two cloth bags.',
      },
      {
        id: 'pas-p1-01-s2',
        es: 'Primero paso por el puesto de fruta de temporada, donde la vendedora siempre me recomienda qué mangos están en su punto.',
        en: 'First I stop by the seasonal fruit stand, where the vendor always recommends which mangoes are just ripe.',
      },
      {
        id: 'pas-p1-01-s3',
        es: 'Después compro queso fresco, tortillas calientes y un manojo de cilantro para preparar el almuerzo en casa.',
        en: 'Afterward I buy fresh cheese, warm tortillas, and a bunch of cilantro to make lunch at home.',
      },
      {
        id: 'pas-p1-01-s4',
        es: 'Aunque el supermercado está más cerca, prefiero el mercado porque la comida dura más días y conozco a las personas que atienden.',
        en: 'Although the supermarket is closer, I prefer the market because the food lasts more days and I know the people working there.',
      },
    ],
    glossary: [
      {
        surface: 'cuadras',
        lemma: 'cuadra',
        gender: 'f',
        english: 'city block',
        note: 'Standard across Latin America for measuring short urban walking distances.',
      },
      {
        surface: 'puesto',
        lemma: 'puesto',
        gender: 'm',
        english: 'market stall, stand',
        note: 'Also means a job position depending on context.',
      },
      {
        surface: 'de temporada',
        lemma: 'de temporada',
        gender: 'n/a',
        english: 'seasonal, in season',
        note: 'Common phrase for produce harvested at its natural time of year.',
      },
      {
        surface: 'en su punto',
        lemma: 'estar en su punto',
        gender: 'n/a',
        english: 'just right, perfectly ripe or cooked',
        note: 'Used for both ripe fruit and properly cooked dishes.',
      },
      {
        surface: 'manojo',
        lemma: 'manojo',
        gender: 'm',
        english: 'bunch, handful',
        note: 'Frequently used for herbs like cilantro, parsley, or spinach.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-01-q1',
        questionEs: '¿Por qué prefiere el narrador ir al mercado en lugar del supermercado?',
        optionsEs: [
          'Porque el mercado está más cerca de su casa que el supermercado.',
          'Porque los alimentos duran más tiempo y conoce a quienes atienden.',
          'Porque en el mercado puede pagar únicamente con tarjeta bancaria.',
          'Porque el supermercado permanece cerrado los sábados por la mañana.',
        ],
        expectedAnswerEs: 'Porque los alimentos duran más tiempo y conoce a quienes atienden.',
        acceptedKeywords: ['dura', 'comida', 'personas', 'atienden'],
        explanationEn:
          'In sentence 4, the narrator notes that although the supermarket is closer, market food lasts longer and they know the vendors.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-01-q2',
        questionEs: '¿Qué hace primero el narrador al llegar al mercado?',
        optionsEs: [
          'Compra tortillas calientes y queso fresco para la cena.',
          'Pide bolsas de tela nuevas en la entrada principal.',
          'Visita el puesto de fruta de temporada para elegir mangos.',
          'Desayuna en una cafetería junto al supermercado.',
        ],
        expectedAnswerEs: 'Visita el puesto de fruta de temporada para elegir mangos.',
        acceptedKeywords: ['fruta', 'temporada', 'mangos', 'puesto'],
        explanationEn:
          'Sentence 2 states that they first stop by the seasonal fruit stand where the vendor recommends ripe mangoes.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume en dos oraciones qué compra el narrador los sábados y por qué elige el mercado de barrio.',
    summaryPromptEn:
      'Summarize in two sentences what the narrator buys on Saturdays and why they choose the neighborhood market.',
    keySummaryTerms: ['mercado', 'temporada', 'puesto', 'almuerzo', 'barrio'],
  },

  {
    id: 'pas-p1-02',
    title: 'Cambiar de departamento sin perder la calma',
    subtitle: 'Revisar el contrato, empacar cajas y conocer la nueva cuadra',
    cefr: 'A2',
    lengthBand: 'short',
    wordCount: 92,
    topics: ['urban_housing', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; everyday illustrative narrative, not a cited report.',
    sentences: [
      {
        id: 'pas-p1-02-s1',
        es: 'El mes pasado firmé un contrato para mudarme a un departamento más luminoso cerca de una parada de autobús.',
        en: 'Last month I signed a lease to move into a brighter apartment near a bus stop.',
      },
      {
        id: 'pas-p1-02-s2',
        es: 'Antes de recibir las llaves, revisé con la propietaria que el agua caliente, las cerraduras y los enchufes funcionaran bien.',
        en: 'Before receiving the keys, I checked with the landlord that the hot water, locks, and outlets worked properly.',
      },
      {
        id: 'pas-p1-02-s3',
        es: 'Durante la semana empaqué los libros y la ropa en cajas pequeñas y anoté el contenido en cada etiqueta.',
        en: 'During the week I packed my books and clothes into small boxes and wrote the contents on each label.',
      },
      {
        id: 'pas-p1-02-s4',
        es: 'El día de la mudanza, dos amigos me ayudaron a subir los muebles por las escaleras.',
        en: 'On moving day, two friends helped me carry the furniture up the stairs.',
      },
      {
        id: 'pas-p1-02-s5',
        es: 'Al terminar, cenamos pizza en el suelo de la sala y celebramos el comienzo de una nueva etapa.',
        en: 'When we finished, we ate pizza on the living room floor and celebrated the start of a new chapter.',
      },
    ],
    glossary: [
      {
        surface: 'mudarme',
        lemma: 'mudarse',
        gender: 'n/a',
        english: 'to move (change residence)',
        note: 'Reflexive verb; the noun for a move is "la mudanza".',
      },
      {
        surface: 'propietaria',
        lemma: 'propietario',
        gender: 'f',
        english: 'landlord, property owner',
        note: 'Common formal word on rental agreements alongside "arrendador".',
      },
      {
        surface: 'cerraduras',
        lemma: 'cerradura',
        gender: 'f',
        english: 'door lock',
        note: 'Distinct from "llave" (key).',
      },
      {
        surface: 'enchufes',
        lemma: 'enchufe',
        gender: 'm',
        english: 'electrical outlet, plug',
        note: 'Used across much of Latin America and Spain; "tomacorriente" is also common.',
      },
      {
        surface: 'etiqueta',
        lemma: 'etiqueta',
        gender: 'f',
        english: 'label, tag',
        note: 'Used for shipping boxes, clothing tags, and food labels.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-02-q1',
        questionEs: '¿Qué comprobó el narrador junto con la propietaria antes de recibir las llaves?',
        optionsEs: [
          'El horario exacto de la parada de autobús cercana.',
          'El buen funcionamiento del agua caliente, las cerraduras y los enchufes.',
          'El precio de la pizza en los restaurantes del vecindario.',
          'El tamaño del ascensor para subir todos los muebles.',
        ],
        expectedAnswerEs:
          'El buen funcionamiento del agua caliente, las cerraduras y los enchufes.',
        acceptedKeywords: ['agua', 'cerraduras', 'enchufes', 'funcionaran'],
        explanationEn:
          'Sentence 2 explicitly lists checking hot water, locks, and electrical outlets with the landlord before taking the keys.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-02-q2',
        questionEs: '¿Cómo organizó sus cosas durante la semana previa a la mudanza?',
        optionsEs: [
          'Contrató una empresa para embalar todo la misma mañana.',
          'Vendió todos sus libros para no cargar cajas pesadas.',
          'Guardó ropa y libros en cajas pequeñas con etiquetas escritas.',
          'Dejó sus muebles viejos en el departamento anterior.',
        ],
        expectedAnswerEs: 'Guardó ropa y libros en cajas pequeñas con etiquetas escritas.',
        acceptedKeywords: ['cajas', 'pequeñas', 'etiqueta', 'libros', 'ropa'],
        explanationEn:
          'Sentence 3 explains that they packed books and clothes in small boxes and wrote the contents on each label.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Cuenta en dos oraciones cómo se preparó el narrador para la mudanza y cómo terminó ese día.',
    summaryPromptEn:
      'Tell in two sentences how the narrator prepared for the move and how that day ended.',
    keySummaryTerms: ['contrato', 'llaves', 'mudanza', 'cajas', 'propietaria'],
  },

  {
    id: 'pas-p1-03',
    title: 'Antes de salir a la carretera',
    subtitle: 'Una revisión rápida del vehículo para viajar con tranquilidad',
    cefr: 'A2',
    lengthBand: 'short',
    wordCount: 72,
    topics: ['automobiles', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; practical everyday driving checklist narrative.',
    sentences: [
      {
        id: 'pas-p1-03-s1',
        es: 'Cuando planeamos un viaje largo hacia la montaña, siempre dedicamos veinte minutos a revisar el auto la tarde anterior.',
        en: 'When we plan a long trip to the mountains, we always spend twenty minutes inspecting the car the afternoon before.',
      },
      {
        id: 'pas-p1-03-s2',
        es: 'Medimos la presión de las cuatro llantas y comprobamos que la rueda de repuesto tenga suficiente aire en la cajuela.',
        en: 'We check the pressure of all four tires and verify that the spare tire has enough air in the trunk.',
      },
      {
        id: 'pas-p1-03-s3',
        es: 'También revisamos el nivel de aceite del motor y llenamos el depósito de agua para el limpiaparabrisas.',
        en: 'We also check the engine oil level and fill the windshield washer fluid reservoir.',
      },
      {
        id: 'pas-p1-03-s4',
        es: 'Con este hábito sencillo ahorramos combustible y evitamos contratiempos en tramos donde no hay señal telefónica.',
        en: 'With this simple habit we save fuel and avoid setbacks on stretches where there is no cell service.',
      },
    ],
    glossary: [
      {
        surface: 'llantas',
        lemma: 'llanta',
        gender: 'f',
        english: 'tire',
        note: 'Widely used in Latin America for tires ("neumático" is the formal pan-Hispanic term).',
      },
      {
        surface: 'rueda de repuesto',
        lemma: 'rueda de repuesto',
        gender: 'f',
        english: 'spare tire',
        note: 'Also called "llanta de refacción" in Mexico or "rueda de auxilio" in Argentina.',
      },
      {
        surface: 'cajuela',
        lemma: 'cajuela',
        gender: 'f',
        english: 'car trunk',
        note: 'Common in Mexico and Central America; "baúl" or "maletero" are common elsewhere.',
      },
      {
        surface: 'limpiaparabrisas',
        lemma: 'limpiaparabrisas',
        gender: 'm',
        english: 'windshield wiper',
        note: 'Invariable compound noun: "el limpiaparabrisas / los limpiaparabrisas".',
      },
      {
        surface: 'contratiempos',
        lemma: 'contratiempo',
        gender: 'm',
        english: 'setback, mishap',
        note: 'Useful everyday word for travel delays or unexpected glitches.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-03-q1',
        questionEs: '¿Cuándo hacen los viajeros la revisión del vehículo?',
        optionsEs: [
          'La tarde anterior a salir hacia la montaña.',
          'Justo después de llegar a la cima de la montaña.',
          'Únicamente cuando se enciende una luz de emergencia.',
          'Una vez al año en el taller del concesionario.',
        ],
        expectedAnswerEs: 'La tarde anterior a salir hacia la montaña.',
        acceptedKeywords: ['tarde', 'anterior', 'veinte minutos'],
        explanationEn:
          'Sentence 1 mentions spending twenty minutes checking the car the afternoon before a long mountain trip.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-03-q2',
        questionEs: '¿Qué beneficios menciona el pasaje al mantener este hábito preventivo?',
        optionsEs: [
          'Permite conducir más rápido en curvas cerradas.',
          'Reduce el precio del peaje en las carreteras de montaña.',
          'Aumenta la potencia de la señal telefónica en zonas rurales.',
          'Ayuda a ahorrar combustible y evita contratiempos sin señal.',
        ],
        expectedAnswerEs: 'Ayuda a ahorrar combustible y evita contratiempos sin señal.',
        acceptedKeywords: ['ahorramos', 'combustible', 'contratiempos', 'señal'],
        explanationEn:
          'Sentence 4 states that this simple habit saves fuel and avoids setbacks on stretches without cell service.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Describe en dos oraciones qué partes del auto revisan antes del viaje y por qué lo hacen.',
    summaryPromptEn:
      'Describe in two sentences which parts of the car they check before the trip and why they do it.',
    keySummaryTerms: ['llantas', 'aceite', 'limpiaparabrisas', 'combustible', 'contratiempos'],
  },

  {
    id: 'pas-p1-04',
    title: 'Un presupuesto sencillo para el mes',
    subtitle: 'Cómo ordenar los gastos fijos y apartar un pequeño ahorro',
    cefr: 'A2',
    lengthBand: 'short',
    wordCount: 89,
    topics: ['economics', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; illustrative personal finance example, not financial advice.',
    sentences: [
      {
        id: 'pas-p1-04-s1',
        es: 'Durante mucho tiempo, llegaba al final de cada mes sin saber exactamente en qué había gastado mi sueldo.',
        en: 'For a long time, I reached the end of each month without knowing exactly what I had spent my salary on.',
      },
      {
        id: 'pas-p1-04-s2',
        es: 'Hace seis meses decidí anotar mis ingresos y dividirlos en tres partes muy claras en un cuaderno.',
        en: 'Six months ago I decided to write down my income and divide it into three very clear parts in a notebook.',
      },
      {
        id: 'pas-p1-04-s3',
        es: 'La primera parte cubre los gastos fijos, como el alquiler, el transporte y los servicios de la casa.',
        en: 'The first part covers fixed expenses, such as rent, transportation, and household utilities.',
      },
      {
        id: 'pas-p1-04-s4',
        es: 'La segunda sirve para la comida y las salidas con amigos, mientras que la tercera va directamente a una cuenta de ahorro.',
        en: 'The second is for food and outings with friends, while the third goes straight into a savings account.',
      },
      {
        id: 'pas-p1-04-s5',
        es: 'Desde entonces duermo más tranquilo porque cualquier gasto inesperado ya no arruina mis planes.',
        en: 'Since then I sleep more peacefully because an unexpected expense no longer ruins my plans.',
      },
    ],
    glossary: [
      {
        surface: 'sueldo',
        lemma: 'sueldo',
        gender: 'm',
        english: 'salary, paycheck',
        note: 'Everyday synonym of "salario".',
      },
      {
        surface: 'ingresos',
        lemma: 'ingreso',
        gender: 'm',
        english: 'income, earnings',
        note: 'Usually plural ("los ingresos") when talking about household finances.',
      },
      {
        surface: 'gastos fijos',
        lemma: 'gasto fijo',
        gender: 'm',
        english: 'fixed expenses',
        note: 'Recurring bills that stay roughly the same every month.',
      },
      {
        surface: 'cuenta de ahorro',
        lemma: 'cuenta de ahorro',
        gender: 'f',
        english: 'savings account',
        note: 'Often paired with "cuenta corriente" (checking account).',
      },
      {
        surface: 'inesperado',
        lemma: 'inesperado',
        gender: 'n/a',
        english: 'unexpected',
        note: 'Agrees in gender and number with the noun it modifies.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-04-q1',
        questionEs: '¿Qué método comenzó a usar el narrador hace seis meses?',
        optionsEs: [
          'Anotar sus ingresos en un cuaderno y repartirlos en tres categorías.',
          'Dejar de salir con amigos hasta pagar todo el alquiler del año.',
          'Pedir un préstamo mensual para cubrir los servicios de la casa.',
          'Guardar todo su sueldo en efectivo debajo del colchón.',
        ],
        expectedAnswerEs:
          'Anotar sus ingresos en un cuaderno y repartirlos en tres categorías.',
        acceptedKeywords: ['ingresos', 'cuaderno', 'tres', 'dividirlos'],
        explanationEn:
          'Sentence 2 explains that they began writing down their income and dividing it into three clear parts in a notebook.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-04-q2',
        questionEs: '¿Qué se incluye en la primera parte del presupuesto descrito?',
        optionsEs: [
          'Las salidas con amigos y los viajes de vacaciones.',
          'Los regalos familiares y las compras de ropa.',
          'El alquiler, el transporte y los servicios del hogar.',
          'Únicamente los gastos médicos imprevistos.',
        ],
        expectedAnswerEs: 'El alquiler, el transporte y los servicios del hogar.',
        acceptedKeywords: ['alquiler', 'transporte', 'servicios', 'fijos'],
        explanationEn:
          'Sentence 3 defines the first part as fixed expenses: rent, transportation, and household utilities.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica brevemente cómo organiza su presupuesto el narrador y qué beneficio ha notado.',
    summaryPromptEn:
      'Briefly explain how the narrator organizes their budget and what benefit they have noticed.',
    keySummaryTerms: ['ingresos', 'gastos fijos', 'ahorro', 'presupuesto', 'tranquilo'],
  },

  // ==========================================================================
  // B1 PASSAGES (11) — medium, 5–6 sentences
  // ==========================================================================
  {
    id: 'pas-p1-05',
    title: 'Viajar en tren nocturno entre dos ciudades',
    subtitle: 'Comodidad práctica y otra manera de medir el tiempo en ruta',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 113,
    topics: ['travel_daily'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; illustrative travel reflection, not a cited news report.',
    sentences: [
      {
        id: 'pas-p1-05-s1',
        es: 'Cuando toca recorrer una distancia mediana por trabajo, muchas personas eligen el avión de forma automática sin comparar el tiempo real puerta a puerta.',
        en: 'When it is time to cover a medium distance for work, many people automatically choose the airplane without comparing real door-to-door travel time.',
      },
      {
        id: 'pas-p1-05-s2',
        es: 'Sin embargo, un tren nocturno ofrece una alternativa distinta: abordas en el centro de la ciudad y te despiertas cerca de tu destino.',
        en: 'However, an overnight train offers a different alternative: you board in the city center and wake up close to your destination.',
      },
      {
        id: 'pas-p1-05-s3',
        es: 'Al eliminar los traslados hacia aeropuertos alejados y las filas de seguridad, el trayecto se vuelve mucho menos agotador.',
        en: 'By eliminating transfers to distant airports and security lines, the journey becomes much less exhausting.',
      },
      {
        id: 'pas-p1-05-s4',
        es: 'En el coche cama hay espacio suficiente para leer antes de dormir, y el vaivén constante sobre los rieles ayuda a conciliar el sueño.',
        en: 'In the sleeper car there is enough space to read before bed, and the steady swaying over the rails helps you fall asleep.',
      },
      {
        id: 'pas-p1-05-s5',
        es: 'Al amanecer, tomar un café caliente mientras el paisaje rural desfila tras la ventana convierte un simple desplazamiento laboral en una experiencia memorable.',
        en: 'At dawn, drinking a hot coffee while the rural landscape rolls past the window turns a simple work trip into a memorable experience.',
      },
    ],
    glossary: [
      {
        surface: 'puerta a puerta',
        lemma: 'puerta a puerta',
        gender: 'n/a',
        english: 'door-to-door',
        note: 'Used to compare total travel duration including station or airport transfers.',
      },
      {
        surface: 'traslados',
        lemma: 'traslado',
        gender: 'm',
        english: 'transfer, commute, trip leg',
        note: 'Common in travel and urban transit contexts.',
      },
      {
        surface: 'agotador',
        lemma: 'agotador',
        gender: 'n/a',
        english: 'exhausting, draining',
        note: 'Derived from "agotar" (to exhaust/deplete).',
      },
      {
        surface: 'vaivén',
        lemma: 'vaivén',
        gender: 'm',
        english: 'swaying, back-and-forth motion',
        note: 'Literal motion (as on a train) or figurative ups and downs.',
      },
      {
        surface: 'conciliar el sueño',
        lemma: 'conciliar el sueño',
        gender: 'n/a',
        english: 'to fall asleep',
        note: 'Natural, slightly elevated collocation used in adult Spanish.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-05-q1',
        questionEs: '¿Qué ventaja logística destaca el texto del tren nocturno frente al avión?',
        optionsEs: [
          'Es siempre más rápido en velocidad punta que un vuelo comercial.',
          'Permite salir y llegar al centro sin traslados largos ni filas de seguridad.',
          'Incluye alojamiento gratuito en un hotel al llegar a la estación.',
          'Funciona únicamente en rutas donde no existen carreteras pavimentadas.',
        ],
        expectedAnswerEs:
          'Permite salir y llegar al centro sin traslados largos ni filas de seguridad.',
        acceptedKeywords: ['centro', 'traslados', 'aeropuertos', 'filas'],
        explanationEn:
          'Sentences 2 and 3 highlight downtown boarding/arrival and avoiding remote airport transfers and security queues.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-05-q2',
        questionEs: '¿Qué aspecto contribuye a descansar bien durante el viaje en tren?',
        optionsEs: [
          'El silencio absoluto porque el tren se detiene toda la madrugada.',
          'El vaivén constante sobre los rieles y el espacio del coche cama.',
          'La prohibición de encender luces de lectura después de las ocho.',
          'El aire frío que entra por las ventanas abiertas del vagón.',
        ],
        expectedAnswerEs: 'El vaivén constante sobre los rieles y el espacio del coche cama.',
        acceptedKeywords: ['vaiven', 'rieles', 'coche cama', 'sueño'],
        explanationEn:
          'Sentence 4 notes that the sleeper car has room to read and the steady swaying on the rails helps passengers fall asleep.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume en dos o tres oraciones por qué un viajero podría preferir un tren nocturno para distancias medianas.',
    summaryPromptEn:
      'Summarize in two or three sentences why a traveler might prefer an overnight train for medium distances.',
    keySummaryTerms: ['tren nocturno', 'puerta a puerta', 'traslados', 'coche cama', 'paisaje'],
  },

  {
    id: 'pas-p1-06',
    title: 'El oficio silencioso de las librerías independientes',
    subtitle: 'Curaduría cercana y vida cultural frente al comercio masivo',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 97,
    topics: ['travel_daily', 'history_politics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; illustrative cultural essay, not a cited news report.',
    sentences: [
      {
        id: 'pas-p1-06-s1',
        es: 'Frente a las grandes plataformas de envío inmediato, muchas librerías independientes han sobrevivido apostando por algo que ningún algoritmo imita bien: la conversación.',
        en: 'In the face of large instant-delivery platforms, many independent bookstores have survived by betting on something no algorithm imitates well: conversation.',
      },
      {
        id: 'pas-p1-06-s2',
        es: 'Quien atiende detrás del mostrador suele conocer las editoriales pequeñas y recuerda qué novelas disfrutó cada lector habitual.',
        en: 'The person behind the counter usually knows small publishers and remembers which novels each regular reader enjoyed.',
      },
      {
        id: 'pas-p1-06-s3',
        es: 'En lugar de apilar únicamente los títulos más vendidos, las mesas exhiben ensayos históricos, traducciones cuidadas y autores locales.',
        en: 'Instead of stacking only bestsellers, the tables display historical essays, thoughtful translations, and local authors.',
      },
      {
        id: 'pas-p1-06-s4',
        es: 'Además, estos espacios organizan clubes de lectura, presentaciones y talleres que fortalecen los lazos del vecindario.',
        en: 'In addition, these spaces organize reading clubs, book launches, and workshops that strengthen neighborhood ties.',
      },
      {
        id: 'pas-p1-06-s5',
        es: 'Por eso, cuando una librería cierra sus puertas, el barrio no solo pierde un comercio, sino un punto de encuentro cívico.',
        en: 'For that reason, when a bookstore closes its doors, the neighborhood loses not just a business, but a civic gathering place.',
      },
    ],
    glossary: [
      {
        surface: 'mostrador',
        lemma: 'mostrador',
        gender: 'm',
        english: 'shop counter',
        note: 'Used in bookstores, pharmacies, cafés, and airport check-in desks.',
      },
      {
        surface: 'editoriales',
        lemma: 'editorial',
        gender: 'f',
        english: 'publishing house',
        note: 'Feminine ("la editorial") = publisher; masculine ("el editorial") = newspaper editorial.',
      },
      {
        surface: 'apilar',
        lemma: 'apilar',
        gender: 'n/a',
        english: 'to stack, pile up',
        note: 'Formed from "pila" (pile/stack).',
      },
      {
        surface: 'lazos',
        lemma: 'lazo',
        gender: 'm',
        english: 'ties, bonds',
        note: 'Common figurative collocation: "fortalecer los lazos".',
      },
      {
        surface: 'punto de encuentro',
        lemma: 'punto de encuentro',
        gender: 'm',
        english: 'gathering place, meeting point',
        note: 'Frequently used in urban and cultural writing.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-06-q1',
        questionEs: '¿Cómo se diferencian las mesas de una librería independiente según el pasaje?',
        optionsEs: [
          'Muestran exclusivamente libros técnicos y manuales universitarios.',
          'Ofrecen ensayos, buenas traducciones y autores locales más allá de los superventas.',
          'Cambian todos los precios cada hora mediante pantallas digitales.',
          'Venden únicamente ejemplares usados donados por bibliotecas públicas.',
        ],
        expectedAnswerEs:
          'Ofrecen ensayos, buenas traducciones y autores locales más allá de los superventas.',
        acceptedKeywords: ['ensayos', 'traducciones', 'locales', 'vendidos'],
        explanationEn:
          'Sentence 3 notes that instead of stacking only bestsellers, they display historical essays, careful translations, and local authors.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-06-q2',
        questionEs: '¿Qué consecuencia señala el texto cuando una librería de barrio cierra?',
        optionsEs: [
          'Los precios de las editoriales pequeñas bajan de inmediato.',
          'Las plataformas en línea abren clubes de lectura presenciales.',
          'El vecindario pierde tanto un negocio como un espacio de encuentro cívico.',
          'Los autores locales dejan de escribir novelas históricas.',
        ],
        expectedAnswerEs:
          'El vecindario pierde tanto un negocio como un espacio de encuentro cívico.',
        acceptedKeywords: ['comercio', 'encuentro', 'civico', 'barrio'],
        explanationEn:
          'Sentence 5 concludes that closing a bookstore means losing both a retail shop and a civic gathering place.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica en dos o tres oraciones qué aporta una librería independiente a su comunidad más allá de vender libros.',
    summaryPromptEn:
      'Explain in two or three sentences what an independent bookstore contributes to its community beyond selling books.',
    keySummaryTerms: ['conversación', 'editoriales', 'clubes de lectura', 'lazos', 'encuentro cívico'],
  },

  {
    id: 'pas-p1-07',
    title: 'Calles arboladas y el calor en las ciudades',
    subtitle: 'Infraestructura verde para hacer más caminables los veranos urbanos',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 119,
    topics: ['urban_housing'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; general urban climatology concepts, not a cited study.',
    sentences: [
      {
        id: 'pas-p1-07-s1',
        es: 'Quien camina por una avenida de asfalto sin sombra en pleno verano percibe de inmediato el efecto de isla de calor urbana.',
        en: 'Anyone walking down a shadeless asphalt avenue in midsummer immediately feels the urban heat island effect.',
      },
      {
        id: 'pas-p1-07-s2',
        es: 'Los pavimentos oscuros y los techos expuestos absorben radiación solar durante el día y liberan ese calor lentamente por la noche.',
        en: 'Dark pavements and exposed roofs absorb solar radiation during the day and release that heat slowly at night.',
      },
      {
        id: 'pas-p1-07-s3',
        es: 'Plantar árboles de copa amplia a lo largo de las aceras reduce de manera notable la temperatura a nivel peatonal.',
        en: 'Planting broad-canopy trees along sidewalks noticeably lowers the temperature at pedestrian level.',
      },
      {
        id: 'pas-p1-07-s4',
        es: 'Además de proyectar sombra, las hojas refrescan el aire mediante la evaporación y ayudan a retener el agua de lluvia.',
        en: 'Besides casting shade, leaves cool the air through evaporation and help retain rainwater.',
      },
      {
        id: 'pas-p1-07-s5',
        es: 'Sin embargo, elegir especies adecuadas es clave para que las raíces no levanten las veredas ni exijan demasiado riego.',
        en: 'However, choosing suitable species is key so that roots do not buckle sidewalks or demand excessive watering.',
      },
      {
        id: 'pas-p1-07-s6',
        es: 'A largo plazo, una calle bien arbolada invita a caminar y disminuye la dependencia del aire acondicionado.',
        en: 'In the long run, a well-shaded tree-lined street invites walking and reduces reliance on air conditioning.',
      },
    ],
    glossary: [
      {
        surface: 'isla de calor',
        lemma: 'isla de calor',
        gender: 'f',
        english: 'heat island',
        note: 'Urban planning term describing why built-up cities stay warmer than surrounding countryside.',
      },
      {
        surface: 'copa',
        lemma: 'copa',
        gender: 'f',
        english: 'tree canopy, crown',
        note: 'Here refers to a tree’s foliage crown, not a wine glass or trophy.',
      },
      {
        surface: 'aceras',
        lemma: 'acera',
        gender: 'f',
        english: 'sidewalk',
        note: 'Pan-Hispanic term; "vereda" (also in the passage) and "banqueta" are common regional equivalents.',
      },
      {
        surface: 'raíces',
        lemma: 'raíz',
        gender: 'f',
        english: 'roots',
        note: 'Note the z -> c spelling change in plural: raíz -> raíces.',
      },
      {
        surface: 'riego',
        lemma: 'riego',
        gender: 'm',
        english: 'watering, irrigation',
        note: 'Related to the verb "regar" (to water).',
      },
    ],
    questions: [
      {
        id: 'pas-p1-07-q1',
        questionEs: '¿De qué dos maneras refrescan los árboles el entorno peatonal según el texto?',
        optionsEs: [
          'Bloqueando completamente el viento y absorbiendo ruido vehicular.',
          'Proyectando sombra y refrescando el aire mediante la evaporación.',
          'Sustituyendo el asfalto por tierra compactada en todas las avenidas.',
          'Reflejando la luz nocturna de los edificios cercanos.',
        ],
        expectedAnswerEs: 'Proyectando sombra y refrescando el aire mediante la evaporación.',
        acceptedKeywords: ['sombra', 'evaporacion', 'hojas', 'refrescan'],
        explanationEn:
          'Sentence 4 states that in addition to casting shade, leaves cool the air through evaporation.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-07-q2',
        questionEs: '¿Por qué es importante seleccionar cuidadosamente las especies de árboles urbanos?',
        optionsEs: [
          'Para evitar que sus raíces dañen las veredas o necesiten demasiado riego.',
          'Porque únicamente los árboles frutales resisten el tráfico pesado.',
          'Para que pierdan todas sus hojas durante los meses de verano.',
          'Porque las especies locales crecen más lento que el pavimento.',
        ],
        expectedAnswerEs:
          'Para evitar que sus raíces dañen las veredas o necesiten demasiado riego.',
        acceptedKeywords: ['raices', 'veredas', 'riego', 'especies'],
        explanationEn:
          'Sentence 5 warns that suitable species prevent roots from lifting sidewalks or requiring excessive irrigation.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume por qué se calientan las ciudades y qué criterios técnicos importan al arbolar sus calles.',
    summaryPromptEn:
      'Summarize why cities heat up and which technical criteria matter when planting street trees.',
    keySummaryTerms: ['isla de calor', 'sombra', 'evaporación', 'raíces', 'caminar'],
  },

  {
    id: 'pas-p1-08',
    title: 'El verdadero espacio que ocupa el estacionamiento',
    subtitle: 'Cómo los requisitos mínimos de aparcamiento moldean la ciudad',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 109,
    topics: ['urban_housing', 'automobiles'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; conceptual urban-planning analysis, not a cited report.',
    sentences: [
      {
        id: 'pas-p1-08-s1',
        es: 'Rara vez pensamos en ello, pero un automóvil particular pasa la gran mayoría de su vida útil estacionado y no en movimiento.',
        en: 'We rarely think about it, yet a private car spends the vast majority of its useful life parked rather than in motion.',
      },
      {
        id: 'pas-p1-08-s2',
        es: 'Para alojar tantos vehículos, muchos reglamentos urbanos exigen construir un número mínimo de cajones de estacionamiento por cada vivienda o local comercial.',
        en: 'To accommodate so many vehicles, many urban codes require building a minimum number of parking spaces for each home or retail unit.',
      },
      {
        id: 'pas-p1-08-s3',
        es: 'Ese espacio adicional, especialmente cuando requiere sótanos de concreto, encarece de forma considerable el precio final de los departamentos.',
        en: 'That extra space, especially when it requires concrete underground garages, significantly raises the final price of apartments.',
      },
      {
        id: 'pas-p1-08-s4',
        es: 'A escala de barrio, las playas de estacionamiento a nivel de calle separan los comercios y hacen menos agradable recorrer la zona a pie.',
        en: 'At the neighborhood scale, surface parking lots separate shops and make walking through the area less pleasant.',
      },
      {
        id: 'pas-p1-08-s5',
        es: 'Por ello, varias ciudades han empezado a flexibilizar esas reglas cerca de estaciones de transporte público para priorizar vivienda y áreas verdes.',
        en: 'Consequently, several cities have begun relaxing those rules near public transit stations to prioritize housing and green space.',
      },
    ],
    glossary: [
      {
        surface: 'vida útil',
        lemma: 'vida útil',
        gender: 'f',
        english: 'useful life, service life',
        note: 'Common in engineering, economics, and consumer discussions.',
      },
      {
        surface: 'reglamentos',
        lemma: 'reglamento',
        gender: 'm',
        english: 'regulations, municipal codes',
        note: 'Formal rules governing zoning, traffic, or institutions.',
      },
      {
        surface: 'cajones de estacionamiento',
        lemma: 'cajón de estacionamiento',
        gender: 'm',
        english: 'parking space, parking stall',
        note: 'Common in Mexico; "plaza de estacionamiento" or "cochera" are also widely understood.',
      },
      {
        surface: 'encarece',
        lemma: 'encarecer',
        gender: 'n/a',
        english: 'to make more expensive, drive up the cost of',
        note: 'Opposite of "abaratarse / abaratar".',
      },
      {
        surface: 'flexibilizar',
        lemma: 'flexibilizar',
        gender: 'n/a',
        english: 'to relax, make more flexible (rules)',
        note: 'Frequently used in public policy and urban planning.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-08-q1',
        questionEs: '¿Qué efecto económico tienen los requisitos mínimos de estacionamiento sobre la vivienda?',
        optionsEs: [
          'Abaratan los departamentos al reducir el tamaño de los sótanos.',
          'Elevan el precio final de los departamentos por el costo de construir ese espacio.',
          'Eliminan la necesidad de invertir en transporte público urbano.',
          'Garantizan que todos los comercios ofrezcan estacionamiento sin costo.',
        ],
        expectedAnswerEs:
          'Elevan el precio final de los departamentos por el costo de construir ese espacio.',
        acceptedKeywords: ['encarece', 'precio', 'sotanos', 'departamentos'],
        explanationEn:
          'Sentence 3 notes that mandatory parking spaces—especially concrete basements—considerably raise apartment prices.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-08-q2',
        questionEs: '¿Dónde han comenzado algunas ciudades a flexibilizar las exigencias de estacionamiento?',
        optionsEs: [
          'Únicamente en carreteras rurales alejadas de los centros urbanos.',
          'En zonas industriales donde no existen viviendas cercanas.',
          'Cerca de estaciones de transporte público para priorizar vivienda y áreas verdes.',
          'Exclusivamente en estacionamientos subterráneos de centros comerciales.',
        ],
        expectedAnswerEs:
          'Cerca de estaciones de transporte público para priorizar vivienda y áreas verdes.',
        acceptedKeywords: ['estaciones', 'transporte', 'vivienda', 'areas verdes'],
        explanationEn:
          'Sentence 5 explains that cities relax parking minimums near transit stations to prioritize housing and green spaces.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica en dos o tres oraciones cómo afectan las normas de estacionamiento al costo de la vivienda y al diseño del barrio.',
    summaryPromptEn:
      'Explain in two or three sentences how parking rules affect housing costs and neighborhood design.',
    keySummaryTerms: ['estacionamiento', 'reglamentos', 'encarece', 'vivienda', 'transporte público'],
  },

  {
    id: 'pas-p1-09',
    title: 'Corredores de autobús rápido en áreas metropolitanas',
    subtitle: 'Carriles exclusivos y embarque ágil para modernizar la movilidad',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 108,
    topics: ['urban_housing', 'history_politics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; general transit-engineering overview, not a cited case study.',
    sentences: [
      {
        id: 'pas-p1-09-s1',
        es: 'Construir una línea subterránea de metro resuelve grandes volúmenes de viaje, pero exige presupuestos enormes y largos años de obra.',
        en: 'Building an underground subway line handles huge passenger volumes, but it requires enormous budgets and many years of construction.',
      },
      {
        id: 'pas-p1-09-s2',
        es: 'Por esa razón, numerosas ciudades latinoamericanas adoptaron sistemas de autobús de tránsito rápido con carriles segregados del tráfico común.',
        en: 'For that reason, numerous Latin American cities adopted bus rapid transit systems with lanes separated from regular traffic.',
      },
      {
        id: 'pas-p1-09-s3',
        es: 'Cuando los pasajeros pagan su tarifa antes de entrar a la estación y abordan al mismo nivel del andén, cada parada toma apenas unos segundos.',
        en: 'When passengers pay their fare before entering the station and board at platform level, each stop takes only a few seconds.',
      },
      {
        id: 'pas-p1-09-s4',
        es: 'Esta combinación aumenta la puntualidad y permite transportar a miles de usuarios durante las horas pico sin quedar atrapados en embotellamientos.',
        en: 'This combination increases punctuality and allows carrying thousands of riders during rush hour without getting stuck in traffic jams.',
      },
      {
        id: 'pas-p1-09-s5',
        es: 'No obstante, el éxito del corredor depende del mantenimiento constante de la flota y de una buena conexión con rutas alimentadoras de barrio.',
        en: 'Nevertheless, the corridor’s success depends on consistent fleet maintenance and strong connections with neighborhood feeder routes.',
      },
    ],
    glossary: [
      {
        surface: 'carriles segregados',
        lemma: 'carril segregado',
        gender: 'm',
        english: 'dedicated / separated lane',
        note: 'Physically separated lanes keep buses out of general traffic congestion.',
      },
      {
        surface: 'tarifa',
        lemma: 'tarifa',
        gender: 'f',
        english: 'fare, rate',
        note: 'Used for public transit fares, utility rates, and shipping fees.',
      },
      {
        surface: 'andén',
        lemma: 'andén',
        gender: 'm',
        english: 'station platform',
        note: 'Used for both trains and elevated BRT stations.',
      },
      {
        surface: 'embotellamientos',
        lemma: 'embotellamiento',
        gender: 'm',
        english: 'traffic jam, gridlock',
        note: 'Widely understood synonym of "atasco" or "trancón" (Colombia).',
      },
      {
        surface: 'rutas alimentadoras',
        lemma: 'ruta alimentadora',
        gender: 'f',
        english: 'feeder routes',
        note: 'Smaller local buses connecting outer neighborhoods to a main transit trunk.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-09-q1',
        questionEs: '¿Qué características permiten que las paradas del autobús rápido duren solo unos segundos?',
        optionsEs: [
          'El pago previo en la estación y el embarque al nivel del andén.',
          'La eliminación de asientos dentro de las unidades articuladas.',
          'La circulación nocturna sin semáforos en el centro histórico.',
          'El cobro en efectivo directamente al conductor al subir.',
        ],
        expectedAnswerEs: 'El pago previo en la estación y el embarque al nivel del andén.',
        acceptedKeywords: ['tarifa', 'antes', 'nivel', 'anden'],
        explanationEn:
          'Sentence 3 explains that pre-boarding fare payment and level platform boarding cut dwell times to seconds.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-09-q2',
        questionEs: '¿De qué depende que un corredor de autobús rápido funcione bien a lo largo del tiempo?',
        optionsEs: [
          'De reemplazar todos los autobuses por tranvías en menos de un año.',
          'De prohibir los automóviles particulares en toda el área metropolitana.',
          'Del mantenimiento constante de la flota y la integración con rutas alimentadoras.',
          'De construir túneles subterráneos en cada intersección principal.',
        ],
        expectedAnswerEs:
          'Del mantenimiento constante de la flota y la integración con rutas alimentadoras.',
        acceptedKeywords: ['mantenimiento', 'flota', 'alimentadoras', 'conexion'],
        explanationEn:
          'Sentence 5 highlights ongoing fleet maintenance and reliable connections with neighborhood feeder routes.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume cómo logra rapidez un sistema de autobús en carriles exclusivos y qué necesita para sostener su calidad.',
    summaryPromptEn:
      'Summarize how a dedicated-lane bus system achieves speed and what it needs to sustain quality.',
    keySummaryTerms: ['carriles', 'tarifa', 'andén', 'puntualidad', 'rutas alimentadoras'],
  },

  {
    id: 'pas-p1-10',
    title: 'El fondo de emergencia y el interés compuesto',
    subtitle: 'Dos pilares complementarios para las finanzas personales a largo plazo',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 109,
    topics: ['economics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; educational financial literacy concepts, not investment advice.',
    sentences: [
      {
        id: 'pas-p1-10-s1',
        es: 'Quienes comienzan a invertir suelen enfocarse en buscar el mayor rendimiento posible, pero pasan por alto un paso previo indispensable: el fondo de emergencia.',
        en: 'People who begin investing often focus on chasing the highest possible return, yet overlook an essential preliminary step: an emergency fund.',
      },
      {
        id: 'pas-p1-10-s2',
        es: 'Esta reserva líquida, equivalente a varios meses de gastos básicos, evita tener que vender inversiones en un mal momento o endeudarse con tasas elevadas.',
        en: 'This liquid reserve, equivalent to several months of basic expenses, prevents having to sell investments at a bad time or taking on high-interest debt.',
      },
      {
        id: 'pas-p1-10-s3',
        es: 'Una vez cubierta esa base de seguridad, el ahorro destinado al futuro puede beneficiarse del interés compuesto.',
        en: 'Once that safety base is covered, savings earmarked for the future can benefit from compound interest.',
      },
      {
        id: 'pas-p1-10-s4',
        es: 'A diferencia del interés simple, los rendimientos generados se reinvierten y producen a su vez nuevas ganancias con el paso de los años.',
        en: 'Unlike simple interest, the returns generated are reinvested and in turn produce new gains over the years.',
      },
      {
        id: 'pas-p1-10-s5',
        es: 'En este proceso, la constancia y el horizonte temporal suelen pesar mucho más que intentar adivinar el día perfecto del mercado.',
        en: 'In this process, consistency and time horizon usually matter far more than trying to guess the market’s perfect day.',
      },
    ],
    glossary: [
      {
        surface: 'rendimiento',
        lemma: 'rendimiento',
        gender: 'm',
        english: 'return, yield, performance',
        note: 'Used both in finance (investment return) and engineering (fuel efficiency).',
      },
      {
        surface: 'reserva líquida',
        lemma: 'reserva líquida',
        gender: 'f',
        english: 'liquid reserve (readily accessible cash)',
        note: '"Líquido" in finance means easily converted to cash without losing value.',
      },
      {
        surface: 'endeudarse',
        lemma: 'endeudarse',
        gender: 'n/a',
        english: 'to go into debt, borrow money',
        note: 'Reflexive verb built on "deuda" (debt).',
      },
      {
        surface: 'interés compuesto',
        lemma: 'interés compuesto',
        gender: 'm',
        english: 'compound interest',
        note: 'Interest earned on both principal and previously accumulated returns.',
      },
      {
        surface: 'horizonte temporal',
        lemma: 'horizonte temporal',
        gender: 'm',
        english: 'time horizon',
        note: 'Standard financial term for how long money can remain invested.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-10-q1',
        questionEs: '¿Qué función cumple el fondo de emergencia antes de invertir a largo plazo?',
        optionsEs: [
          'Maximizar las ganancias diarias mediante operaciones rápidas.',
          'Evitar vender inversiones en mal momento o asumir deudas caras.',
          'Reemplazar por completo el ahorro para la jubilación.',
          'Eliminar cualquier impuesto sobre los rendimientos financieros.',
        ],
        expectedAnswerEs: 'Evitar vender inversiones en mal momento o asumir deudas caras.',
        acceptedKeywords: ['vender', 'mal momento', 'endeudarse', 'tasas'],
        explanationEn:
          'Sentence 2 explains that a liquid reserve prevents forced selling during downturns or taking on high-interest debt.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-10-q2',
        questionEs: '¿Qué factores resultan más decisivos para aprovechar el interés compuesto?',
        optionsEs: [
          'Adivinar el día exacto en que suben o bajan los precios.',
          'Mantener todo el capital en efectivo sin reinvertir ganancias.',
          'La constancia en los aportes y un horizonte temporal amplio.',
          'Cambiar de estrategia financiera cada semana.',
        ],
        expectedAnswerEs: 'La constancia en los aportes y un horizonte temporal amplio.',
        acceptedKeywords: ['constancia', 'horizonte', 'temporal', 'reinvierten'],
        explanationEn:
          'Sentence 5 emphasizes that consistency and time horizon outweigh trying to time the market.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica la relación entre contar con un fondo de emergencia y aprovechar el interés compuesto a lo largo del tiempo.',
    summaryPromptEn:
      'Explain the relationship between having an emergency fund and harnessing compound interest over time.',
    keySummaryTerms: ['fondo de emergencia', 'líquida', 'interés compuesto', 'constancia', 'horizonte'],
  },

  {
    id: 'pas-p1-11',
    title: 'Alquilar o comprar: un cálculo que va más allá de la cuota',
    subtitle: 'Costos ocultos, movilidad laboral y decisiones de vivienda',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 124,
    topics: ['economics', 'urban_housing'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; conceptual housing-economics comparison, not financial advice.',
    sentences: [
      {
        id: 'pas-p1-11-s1',
        es: 'A menudo se escucha que pagar un alquiler equivale a tirar el dinero, pero una comparación rigurosa exige mirar todos los gastos asociados.',
        en: 'One often hears that paying rent is equivalent to throwing money away, yet a rigorous comparison requires looking at all associated costs.',
      },
      {
        id: 'pas-p1-11-s2',
        es: 'Quien compra una vivienda no solo afronta la cuota mensual de la hipoteca, sino también impuestos prediales, seguros y reparaciones inesperadas.',
        en: 'Someone who buys a home faces not only the monthly mortgage payment, but also property taxes, insurance, and unexpected repairs.',
      },
      {
        id: 'pas-p1-11-s3',
        es: 'Además, el enganche inicial y los gastos notariales inmovilizan un capital que de otro modo podría invertirse en activos diversificados.',
        en: 'Furthermore, the down payment and closing fees tie up capital that could otherwise be invested in diversified assets.',
      },
      {
        id: 'pas-p1-11-s4',
        es: 'Por supuesto, comprar ofrece estabilidad a largo plazo y protege contra subidas bruscas del alquiler en barrios muy demandados.',
        en: 'Of course, buying offers long-term stability and protects against sharp rent hikes in high-demand neighborhoods.',
      },
      {
        id: 'pas-p1-11-s5',
        es: 'En cambio, alquilar brinda flexibilidad cuando una persona prevé cambiar de ciudad por estudios o por una nueva oportunidad profesional.',
        en: 'By contrast, renting provides flexibility when a person expects to change cities for studies or a new career opportunity.',
      },
      {
        id: 'pas-p1-11-s6',
        es: 'Por eso, la mejor opción depende menos de refranes populares y más del horizonte de permanencia y del equilibrio financiero personal.',
        en: 'Therefore, the best choice depends less on popular sayings and more on how long one plans to stay and one’s personal financial balance.',
      },
    ],
    glossary: [
      {
        surface: 'hipoteca',
        lemma: 'hipoteca',
        gender: 'f',
        english: 'mortgage',
        note: 'Standard term across all Spanish-speaking countries.',
      },
      {
        surface: 'impuestos prediales',
        lemma: 'impuesto predial',
        gender: 'm',
        english: 'property tax',
        note: 'Common in Mexico, Colombia, and Peru; "impuesto inmobiliario" is also used.',
      },
      {
        surface: 'enganche',
        lemma: 'enganche',
        gender: 'm',
        english: 'down payment',
        note: 'Widely used in Mexico and Central America; "cuota inicial" or "entrada" elsewhere.',
      },
      {
        surface: 'inmovilizan',
        lemma: 'inmovilizar',
        gender: 'n/a',
        english: 'to tie up, lock up (capital)',
        note: 'Describes money committed to an illiquid asset like real estate.',
      },
      {
        surface: 'permanencia',
        lemma: 'permanencia',
        gender: 'f',
        english: 'length of stay, staying power',
        note: 'Key factor in amortizing home-buying transaction costs.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-11-q1',
        questionEs: '¿Qué costos adicionales a la hipoteca debe considerar un comprador según el pasaje?',
        optionsEs: [
          'Impuestos prediales, seguros, reparaciones y gastos notariales.',
          'Únicamente el pago de la mudanza y los muebles de la sala.',
          'Comisiones mensuales por cambiar de empleo en la misma ciudad.',
          'Multas por invertir en activos diversificados al mismo tiempo.',
        ],
        expectedAnswerEs: 'Impuestos prediales, seguros, reparaciones y gastos notariales.',
        acceptedKeywords: ['impuestos', 'seguros', 'reparaciones', 'notariales'],
        explanationEn:
          'Sentences 2 and 3 enumerate property taxes, insurance, unexpected repairs, the down payment, and closing/notary fees.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-11-q2',
        questionEs: '¿En qué situación destaca el texto la ventaja práctica de alquilar?',
        optionsEs: [
          'Cuando se busca permanecer treinta años en la misma casa.',
          'Cuando el comprador desea realizar grandes reformas estructurales.',
          'Cuando las tasas de interés de las hipotecas bajan a cero.',
          'Cuando existe posibilidad de mudarse pronto por estudios o trabajo.',
        ],
        expectedAnswerEs: 'Cuando existe posibilidad de mudarse pronto por estudios o trabajo.',
        acceptedKeywords: ['flexibilidad', 'cambiar', 'ciudad', 'estudios', 'profesional'],
        explanationEn:
          'Sentence 5 states that renting offers flexibility when someone anticipates moving cities for studies or career opportunities.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume los principales factores económicos y personales que intervienen al decidir entre alquilar y comprar.',
    summaryPromptEn:
      'Summarize the main financial and personal factors involved when deciding between renting and buying.',
    keySummaryTerms: ['hipoteca', 'enganche', 'flexibilidad', 'estabilidad', 'permanencia'],
  },

  {
    id: 'pas-p1-12',
    title: 'Aerodinámica cotidiana: por qué la forma importa en la autopista',
    subtitle: 'Resistencia del aire, consumo de energía y diseño práctico del automóvil',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 114,
    topics: ['automobiles'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; standard automotive physics concepts, not a cited test.',
    sentences: [
      {
        id: 'pas-p1-12-s1',
        es: 'Al circular despacio por una calle urbana, el peso del automóvil y el frenado frecuente determinan casi todo el consumo de energía.',
        en: 'When driving slowly on a city street, the car’s weight and frequent braking determine almost all energy consumption.',
      },
      {
        id: 'pas-p1-12-s2',
        es: 'En la autopista, en cambio, el principal obstáculo que debe vencer el motor es la resistencia aerodinámica del aire.',
        en: 'On the highway, by contrast, the main obstacle the powertrain must overcome is aerodynamic air resistance.',
      },
      {
        id: 'pas-p1-12-s3',
        es: 'Como esa fuerza crece mucho más rápido que la velocidad, bajar apenas un poco el ritmo en carretera ahorra bastante combustible o batería.',
        en: 'Because that force grows much faster than speed, easing off the pace just slightly on the highway saves a fair amount of fuel or battery.',
      },
      {
        id: 'pas-p1-12-s4',
        es: 'Por la misma razón, los ingenieros alisan los bajos de la carrocería, ajustan los espejos y diseñan parrillas que se cierran cuando no hace falta refrigeración.',
        en: 'For the same reason, engineers smooth the underbody panels, refine the mirrors, and design grilles that close when cooling is not needed.',
      },
      {
        id: 'pas-p1-12-s5',
        es: 'Incluso un detalle cotidiano como desmontar un portaequipajes vacío en el techo puede reducir el ruido del viento y mejorar la eficiencia del viaje.',
        en: 'Even an everyday detail like removing an empty roof rack can cut wind noise and improve trip efficiency.',
      },
    ],
    glossary: [
      {
        surface: 'resistencia aerodinámica',
        lemma: 'resistencia aerodinámica',
        gender: 'f',
        english: 'aerodynamic drag',
        note: 'Increases roughly with the square of speed.',
      },
      {
        surface: 'carrocería',
        lemma: 'carrocería',
        gender: 'f',
        english: 'car body, bodywork',
        note: 'Refers to the exterior shell and panels of a vehicle.',
      },
      {
        surface: 'parrillas',
        lemma: 'parrilla',
        gender: 'f',
        english: 'front grille',
        note: 'Also means grill (for cooking); in cars, the intake opening at the front.',
      },
      {
        surface: 'refrigeración',
        lemma: 'refrigeración',
        gender: 'f',
        english: 'cooling',
        note: 'Used for engine/battery thermal management as well as food storage.',
      },
      {
        surface: 'portaequipajes',
        lemma: 'portaequipajes',
        gender: 'm',
        english: 'roof rack, luggage carrier',
        note: 'Invariable compound noun: "el portaequipajes / los portaequipajes".',
      },
    ],
    questions: [
      {
        id: 'pas-p1-12-q1',
        questionEs: '¿Qué factor domina el consumo de energía cuando se conduce a alta velocidad en autopista?',
        optionsEs: [
          'El frenado constante en los cruces peatonales.',
          'La resistencia aerodinámica que opone el aire al avance.',
          'El uso del sistema de sonido y las luces interiores.',
          'El desgaste de los neumáticos al girar en esquinas cerradas.',
        ],
        expectedAnswerEs: 'La resistencia aerodinámica que opone el aire al avance.',
        acceptedKeywords: ['resistencia', 'aerodinamica', 'aire', 'autopista'],
        explanationEn:
          'Sentence 2 contrasts city driving with highway driving, where aerodynamic drag becomes the main obstacle.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-12-q2',
        questionEs: '¿Qué recomendación práctica menciona el texto para los conductores en la vida diaria?',
        optionsEs: [
          'Retirar un portaequipajes vacío del techo y moderar la velocidad.',
          'Mantener siempre las ventanillas abiertas para enfriar el motor.',
          'Instalar espejos más anchos para estabilizar la carrocería.',
          'Conducir más rápido para terminar antes el tramo de autopista.',
        ],
        expectedAnswerEs: 'Retirar un portaequipajes vacío del techo y moderar la velocidad.',
        acceptedKeywords: ['portaequipajes', 'techo', 'ritmo', 'velocidad'],
        explanationEn:
          'Sentences 3 and 5 highlight moderating highway speed and removing an empty roof rack to reduce drag and wind noise.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica la diferencia entre el consumo urbano y el consumo en autopista, y menciona una medida que mejora la aerodinámica.',
    summaryPromptEn:
      'Explain the difference between city and highway energy consumption, and mention one measure that improves aerodynamics.',
    keySummaryTerms: ['aerodinámica', 'velocidad', 'carrocería', 'combustible', 'portaequipajes'],
  },

  {
    id: 'pas-p1-13',
    title: 'La suspensión y el equilibrio entre confort y control',
    subtitle: 'Cómo trabajan resortes y amortiguadores sobre asfalto irregular',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 106,
    topics: ['automobiles'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; foundational automotive-engineering explanation, not a cited review.',
    sentences: [
      {
        id: 'pas-p1-13-s1',
        es: 'Muchos conductores asocian una buena suspensión únicamente con la suavidad al pasar sobre baches o topes en la ciudad.',
        en: 'Many drivers associate a good suspension solely with smoothness when passing over potholes or speed bumps in the city.',
      },
      {
        id: 'pas-p1-13-s2',
        es: 'Sin embargo, su misión principal de seguridad consiste en mantener los neumáticos en contacto firme con el pavimento en todo momento.',
        en: 'However, its primary safety mission is to keep the tires in firm contact with the pavement at all times.',
      },
      {
        id: 'pas-p1-13-s3',
        es: 'Los resortes absorben el impacto inicial de cada irregularidad, mientras que los amortiguadores controlan el rebote para que el vehículo no oscile sin freno.',
        en: 'Springs absorb the initial impact of each irregularity, while shock absorbers control rebound so the vehicle does not bounce unchecked.',
      },
      {
        id: 'pas-p1-13-s4',
        es: 'Si el ajuste resulta demasiado blando, el auto se inclina en exceso al tomar una curva y la dirección pierde precisión.',
        en: 'If the tuning is too soft, the car leans excessively when cornering and the steering loses precision.',
      },
      {
        id: 'pas-p1-13-s5',
        es: 'Por el contrario, una configuración excesivamente rígida transmite cada grieta a la cabina y fatiga a los pasajeros en trayectos largos.',
        en: 'Conversely, an overly stiff setup transmits every crack into the cabin and fatigues passengers on long trips.',
      },
    ],
    glossary: [
      {
        surface: 'baches',
        lemma: 'bache',
        gender: 'm',
        english: 'pothole',
        note: 'Also used figuratively for a rough patch ("pasar por un bache").',
      },
      {
        surface: 'resortes',
        lemma: 'resorte',
        gender: 'm',
        english: 'spring (coil/mechanical)',
        note: 'Common in Latin America; "muelle" is more common in Spain.',
      },
      {
        surface: 'amortiguadores',
        lemma: 'amortiguador',
        gender: 'm',
        english: 'shock absorber, damper',
        note: 'From "amortiguar" (to cushion/dampen).',
      },
      {
        surface: 'rebote',
        lemma: 'rebote',
        gender: 'm',
        english: 'rebound, bounce',
        note: 'Used in mechanics, sports, and economics ("efecto rebote").',
      },
      {
        surface: 'dirección',
        lemma: 'dirección',
        gender: 'f',
        english: 'steering (in vehicles)',
        note: 'Context-specific automotive meaning alongside address/management.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-13-q1',
        questionEs: '¿Cuál es el papel específico de los amortiguadores dentro del sistema de suspensión?',
        optionsEs: [
          'Sostener por sí solos todo el peso estático del motor.',
          'Controlar el rebote para evitar que el auto siga oscilando tras un golpe.',
          'Aumentar la altura libre al suelo en autopistas planas.',
          'Reemplazar el frenado mecánico en descensos pronunciados.',
        ],
        expectedAnswerEs:
          'Controlar el rebote para evitar que el auto siga oscilando tras un golpe.',
        acceptedKeywords: ['rebote', 'oscile', 'controlan', 'amortiguadores'],
        explanationEn:
          'Sentence 3 distinguishes springs (absorbing initial impact) from shock absorbers (controlling rebound/oscillation).',
        kind: 'choice',
      },
      {
        id: 'pas-p1-13-q2',
        questionEs: '¿Qué inconveniente provoca una suspensión demasiado blanda?',
        optionsEs: [
          'Transmite cada grieta del asfalto directamente al asiento.',
          'Impide que los resortes absorban los baches urbanos.',
          'Hace que el vehículo se incline de más en curvas y pierda precisión al girar.',
          'Aumenta la rigidez de la dirección en estacionamientos estrechos.',
        ],
        expectedAnswerEs:
          'Hace que el vehículo se incline de más en curvas y pierda precisión al girar.',
        acceptedKeywords: ['inclina', 'curva', 'direccion', 'precision'],
        explanationEn:
          'Sentence 4 notes that overly soft tuning causes excessive body roll in curves and reduces steering precision.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume la función de seguridad de la suspensión y el compromiso técnico entre suavidad y rigidez.',
    summaryPromptEn:
      'Summarize the safety role of a car’s suspension and the engineering trade-off between softness and stiffness.',
    keySummaryTerms: ['neumáticos', 'resortes', 'amortiguadores', 'curva', 'equilibrio'],
  },

  {
    id: 'pas-p1-14',
    title: 'Los archivos municipales y la memoria de una ciudad',
    subtitle: 'Planos antiguos, actas locales y cómo se conserva la historia cotidiana',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 108,
    topics: ['history_politics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; conceptual civic-history essay, not a cited archival record.',
    sentences: [
      {
        id: 'pas-p1-14-s1',
        es: 'Cuando imaginamos la historia, solemos pensar en grandes batallas o tratados nacionales, pero la transformación diaria de una sociedad queda registrada en los archivos municipales.',
        en: 'When we picture history, we usually think of grand battles or national treaties, yet a society’s daily transformation is recorded in municipal archives.',
      },
      {
        id: 'pas-p1-14-s2',
        es: 'En sus estanterías conviven planos de antiguas acequias, licencias de construcción, censos escolares y cartas firmadas por vecinos que pedían alumbrado público.',
        en: 'On their shelves sit maps of old irrigation canals, building permits, school censuses, and letters signed by residents asking for street lighting.',
      },
      {
        id: 'pas-p1-14-s3',
        es: 'Estos documentos modestos permiten rastrear por qué una avenida sigue cierta curva o dónde funcionaba un mercado desaparecido hace décadas.',
        en: 'These modest documents make it possible to trace why an avenue follows a certain curve or where a market that vanished decades ago once operated.',
      },
      {
        id: 'pas-p1-14-s4',
        es: 'Hoy en día, digitalizar los expedientes más frágiles protege el papel del deterioro y facilita la consulta a investigadores, arquitectos y estudiantes.',
        en: 'Today, digitizing the most fragile files protects the paper from decay and makes consultation easier for researchers, architects, and students.',
      },
      {
        id: 'pas-p1-14-s5',
        es: 'Preservar ese acervo público no es un lujo nostálgico, sino una herramienta concreta para planificar el futuro con memoria.',
        en: 'Preserving that public collection is not a nostalgic luxury, but a concrete tool for planning the future with historical memory.',
      },
    ],
    glossary: [
      {
        surface: 'alumbrado público',
        lemma: 'alumbrado público',
        gender: 'm',
        english: 'street lighting',
        note: 'Standard municipal administration term.',
      },
      {
        surface: 'rastrear',
        lemma: 'rastrear',
        gender: 'n/a',
        english: 'to trace, track down',
        note: 'Used for historical research, packages, and data trails.',
      },
      {
        surface: 'expedientes',
        lemma: 'expediente',
        gender: 'm',
        english: 'file, dossier, official record',
        note: 'Common in legal, civic, and administrative Spanish.',
      },
      {
        surface: 'deterioro',
        lemma: 'deterioro',
        gender: 'm',
        english: 'deterioration, decay',
        note: 'Applies to physical paper, infrastructure, or economic conditions.',
      },
      {
        surface: 'acervo',
        lemma: 'acervo',
        gender: 'm',
        english: 'collection, heritage, body of holdings',
        note: 'Elevated noun commonly used for libraries, archives, and cultural heritage.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-14-q1',
        questionEs: '¿Qué tipo de materiales cotidianos se conservan en un archivo municipal según el texto?',
        optionsEs: [
          'Únicamente diarios militares y mapas de fronteras internacionales.',
          'Planos antiguos, licencias de obra, censos escolares y peticiones vecinales.',
          'Exclusivamente fotografías modernas tomadas desde satélites.',
          'Contratos privados que están prohibidos al público en general.',
        ],
        expectedAnswerEs:
          'Planos antiguos, licencias de obra, censos escolares y peticiones vecinales.',
        acceptedKeywords: ['planos', 'licencias', 'censos', 'cartas', 'vecinos'],
        explanationEn:
          'Sentence 2 lists maps of old canals, building permits, school censuses, and resident letters requesting street lighting.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-14-q2',
        questionEs: '¿Qué doble beneficio aporta digitalizar los expedientes frágiles?',
        optionsEs: [
          'Permite destruir los originales y ahorrar espacio de inmediato.',
          'Evita que los arquitectos necesiten consultar planos históricos.',
          'Protege los originales del deterioro y amplía el acceso para consultarlos.',
          'Sustituye la labor de los historiadores en las universidades.',
        ],
        expectedAnswerEs:
          'Protege los originales del deterioro y amplía el acceso para consultarlos.',
        acceptedKeywords: ['protege', 'deterioro', 'facilita', 'consulta'],
        explanationEn:
          'Sentence 4 notes that digitization shields fragile paper from decay and makes records easier to consult.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume qué valor tienen los archivos municipales para entender una ciudad y por qué conviene digitalizarlos.',
    summaryPromptEn:
      'Summarize the value of municipal archives for understanding a city and why digitizing them is worthwhile.',
    keySummaryTerms: ['archivos municipales', 'planos', 'expedientes', 'digitalizar', 'memoria'],
  },

  {
    id: 'pas-p1-15',
    title: 'Puertos fluviales y el crecimiento de las rutas comerciales',
    subtitle: 'Geografía, logística y por qué prosperaron las ciudades junto al agua',
    cefr: 'B1',
    lengthBand: 'medium',
    wordCount: 96,
    topics: ['history_politics', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; general historical-geography synthesis, not a cited monograph.',
    sentences: [
      {
        id: 'pas-p1-15-s1',
        es: 'Mucho antes de que existieran autopistas o ferrocarriles, los ríos navegables funcionaban como las grandes arterias del comercio regional.',
        en: 'Long before highways or railroads existed, navigable rivers functioned as the great arteries of regional trade.',
      },
      {
        id: 'pas-p1-15-s2',
        es: 'Transportar grano, madera o minerales en barcaza resultaba mucho más económico que arrastrar carretas pesadas por caminos de tierra.',
        en: 'Transporting grain, timber, or minerals by barge was far more economical than hauling heavy carts along dirt roads.',
      },
      {
        id: 'pas-p1-15-s3',
        es: 'En los puntos donde confluían dos cauces o donde la corriente obligaba a cambiar de embarcación surgían muelles, depósitos y aduanas.',
        en: 'At points where two waterways met or where the current forced a change of vessel, docks, warehouses, and customs houses sprang up.',
      },
      {
        id: 'pas-p1-15-s4',
        es: 'Alrededor de esos muelles se establecían carpinteros, posadas, escribanos y mercados que atraían viajeros de comarcas lejanas.',
        en: 'Around those docks settled carpenters, inns, clerks, and markets that drew travelers from distant districts.',
      },
      {
        id: 'pas-p1-15-s5',
        es: 'Con el tiempo, varias de aquellas escalas fluviales se convirtieron en capitales comerciales cuya arquitectura aún recuerda su pasado portuario.',
        en: 'Over time, several of those river stopovers grew into commercial capitals whose architecture still recalls their port past.',
      },
    ],
    glossary: [
      {
        surface: 'barcaza',
        lemma: 'barcaza',
        gender: 'f',
        english: 'barge',
        note: 'Flat-bottomed cargo vessel built for rivers and canals.',
      },
      {
        surface: 'cauces',
        lemma: 'cauce',
        gender: 'm',
        english: 'riverbed, waterway channel',
        note: 'Also used figuratively: "volver a su cauce" (to return to normal).',
      },
      {
        surface: 'muelles',
        lemma: 'muelle',
        gender: 'm',
        english: 'dock, pier, wharf',
        note: 'In ports it means dock; in Peninsular Spanish it can also mean a mechanical spring.',
      },
      {
        surface: 'aduanas',
        lemma: 'aduana',
        gender: 'f',
        english: 'customs house, customs office',
        note: 'Used both historically and at modern airports/borders.',
      },
      {
        surface: 'escalas',
        lemma: 'escala',
        gender: 'f',
        english: 'stopover, port of call',
        note: 'Common today for flight layovers ("vuelo con escala").',
      },
    ],
    questions: [
      {
        id: 'pas-p1-15-q1',
        questionEs: '¿Por qué dominaba el transporte fluvial antes de los ferrocarriles y autopistas?',
        optionsEs: [
          'Porque los caminos de tierra estaban prohibidos para la mercancía agrícola.',
          'Porque mover cargas pesadas en barcaza era más barato que en carreta.',
          'Porque los ríos ofrecían rutas más rectas que cualquier vía férrea.',
          'Porque no existían aduanas en los puertos interiores.',
        ],
        expectedAnswerEs:
          'Porque mover cargas pesadas en barcaza era más barato que en carreta.',
        acceptedKeywords: ['barcaza', 'economico', 'carretas', 'grano'],
        explanationEn:
          'Sentence 2 states that hauling grain, timber, or minerals by barge was far more economical than pulling heavy carts on dirt roads.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-15-q2',
        questionEs: '¿En qué lugares precisos solían nacer los puertos fluviales descritos?',
        optionsEs: [
          'En zonas montañosas donde ningún barco podía navegar.',
          'Donde confluían dos cauces o era necesario cambiar de embarcación.',
          'Únicamente a varios kilómetros de distancia de los mercados locales.',
          'En llanuras secas sin acceso a posadas ni depósitos.',
        ],
        expectedAnswerEs:
          'Donde confluían dos cauces o era necesario cambiar de embarcación.',
        acceptedKeywords: ['confluian', 'cauces', 'cambiar', 'embarcacion'],
        explanationEn:
          'Sentence 3 explains that docks, warehouses, and customs grew at river confluences or transshipment points.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica en dos o tres oraciones por qué los ríos navegables impulsaron el nacimiento de ciudades comerciales.',
    summaryPromptEn:
      'Explain in two or three sentences why navigable rivers drove the growth of commercial cities.',
    keySummaryTerms: ['ríos navegables', 'barcaza', 'muelles', 'aduanas', 'comercio'],
  },

  // ==========================================================================
  // B2 PASSAGES (6) — 3 medium + 3 long, 6–7 sentences
  // ==========================================================================
  {
    id: 'pas-p1-16',
    title: 'Renovación urbana sin desplazar a los vecinos',
    subtitle: 'El dilema entre mejorar un barrio histórico y preservar su diversidad social',
    cefr: 'B2',
    lengthBand: 'medium',
    wordCount: 137,
    topics: ['urban_housing', 'history_politics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; illustrative urban-policy analysis, not a cited news report.',
    sentences: [
      {
        id: 'pas-p1-16-s1',
        es: 'Cuando un municipio invierte en parques, ciclovías y rehabilitación de fachadas en un barrio céntrico, la calidad de vida del entorno mejora de manera visible.',
        en: 'When a municipality invests in parks, bike lanes, and facade restoration in a central neighborhood, the surrounding quality of life visibly improves.',
      },
      {
        id: 'pas-p1-16-s2',
        es: 'Sin embargo, ese mismo atractivo suele desencadenar una rápida revalorización inmobiliaria que dificulta la permanencia de inquilinos y comercios tradicionales.',
        en: 'However, that very appeal often triggers rapid real-estate appreciation that makes it hard for long-time tenants and traditional shops to stay.',
      },
      {
        id: 'pas-p1-16-s3',
        es: 'El debate público suele polarizarse entre quienes rechazan cualquier obra nueva y quienes aceptan el desplazamiento como un costo inevitable del progreso.',
        en: 'Public debate often polarizes between those who reject any new development and those who accept displacement as an inevitable cost of progress.',
      },
      {
        id: 'pas-p1-16-s4',
        es: 'Frente a ese falso dilema, diversas administraciones combinan la mejora del espacio público con herramientas de vivienda asequible y fideicomisos comunitarios de suelo.',
        en: 'Faced with that false dilemma, various administrations pair public-space upgrades with affordable-housing tools and community land trusts.',
      },
      {
        id: 'pas-p1-16-s5',
        es: 'También resulta eficaz ampliar la oferta residencial en corredores bien conectados para absorber la nueva demanda sin concentrar toda la presión en unas pocas manzanas.',
        en: 'It is also effective to expand housing supply along well-connected corridors to absorb new demand without concentrating all pressure on a few blocks.',
      },
      {
        id: 'pas-p1-16-s6',
        es: 'El objetivo último no es congelar el barrio en el tiempo, sino asegurar que sus habitantes actuales puedan disfrutar de las mejoras.',
        en: 'The ultimate goal is not to freeze the neighborhood in time, but to ensure its current residents can enjoy the improvements.',
      },
    ],
    glossary: [
      {
        surface: 'desencadenar',
        lemma: 'desencadenar',
        gender: 'n/a',
        english: 'to trigger, unleash',
        note: 'High-utility B2 verb for cause-and-effect arguments.',
      },
      {
        surface: 'revalorización',
        lemma: 'revalorización',
        gender: 'f',
        english: 'appreciation, rise in value',
        note: 'Used in real estate and currency/asset discussions.',
      },
      {
        surface: 'inquilinos',
        lemma: 'inquilino',
        gender: 'm',
        english: 'tenant, renter',
        note: 'Standard legal and everyday term for someone renting a property.',
      },
      {
        surface: 'asequible',
        lemma: 'asequible',
        gender: 'n/a',
        english: 'affordable, within reach',
        note: 'Often confused with "accesible" (accessible); "asequible" specifically refers to price.',
      },
      {
        surface: 'fideicomisos',
        lemma: 'fideicomiso',
        gender: 'm',
        english: 'trust (legal/financial)',
        note: 'A community land trust ("fideicomiso comunitario de suelo") holds land off the speculative market.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-16-q1',
        questionEs: '¿Qué tensión central describe el autor cuando se moderniza un barrio céntrico?',
        optionsEs: [
          'La falta total de interés privado por invertir cerca de nuevos parques.',
          'La mejora del entorno frente al alza de precios que puede desplazar a vecinos antiguos.',
          'El conflicto entre construir ciclovías y mantener el alumbrado municipal.',
          'La imposibilidad técnica de rehabilitar fachadas sin demoler escuelas.',
        ],
        expectedAnswerEs:
          'La mejora del entorno frente al alza de precios que puede desplazar a vecinos antiguos.',
        acceptedKeywords: ['revalorizacion', 'inquilinos', 'desplazamiento', 'mejora'],
        explanationEn:
          'Sentences 1 and 2 set up the tension between visible public-space improvements and rapid real-estate appreciation displacing tenants.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-16-q2',
        questionEs: '¿Qué medidas propone el pasaje para superar el falso dilema entre estancamiento y desplazamiento?',
        optionsEs: [
          'Detener toda inversión pública en parques y transporte colectivo.',
          'Combinar vivienda asequible, fideicomisos de suelo y mayor oferta en corredores conectados.',
          'Trasladar los comercios tradicionales a zonas industriales periféricas.',
          'Prohibir cualquier alquiler nuevo en el centro histórico.',
        ],
        expectedAnswerEs:
          'Combinar vivienda asequible, fideicomisos de suelo y mayor oferta en corredores conectados.',
        acceptedKeywords: ['asequible', 'fideicomisos', 'oferta', 'corredores'],
        explanationEn:
          'Sentences 4 and 5 highlight affordable-housing tools, community land trusts, and adding supply along transit corridors.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume en tres oraciones el problema del desplazamiento tras una renovación urbana y las políticas que buscan mitigarlo.',
    summaryPromptEn:
      'Summarize in three sentences the displacement challenge following urban renewal and the policies aimed at mitigating it.',
    keySummaryTerms: ['revalorización', 'inquilinos', 'asequible', 'fideicomisos', 'oferta residencial'],
  },

  {
    id: 'pas-p1-17',
    title: 'Cadenas de suministro: eficiencia ajustada frente a resiliencia',
    subtitle: 'Por qué las empresas reconsideran el inventario mínimo ante interrupciones globales',
    cefr: 'B2',
    lengthBand: 'medium',
    wordCount: 124,
    topics: ['economics', 'history_politics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; conceptual operations-economics overview, not a cited corporate report.',
    sentences: [
      {
        id: 'pas-p1-17-s1',
        es: 'Durante décadas, la industria manufacturera perfeccionó el modelo de entregas justo a tiempo para reducir al mínimo los costos de almacenamiento.',
        en: 'For decades, the manufacturing industry perfected the just-in-time delivery model to minimize warehousing costs.',
      },
      {
        id: 'pas-p1-17-s2',
        es: 'En condiciones estables, coordinar proveedores distantes con precisión milimétrica liberaba capital de trabajo y abarataba el producto final.',
        en: 'Under stable conditions, coordinating distant suppliers with pinpoint precision freed up working capital and lowered the final product’s price.',
      },
      {
        id: 'pas-p1-17-s3',
        es: 'No obstante, bastaba el cierre temporal de un puerto estratégico o una tormenta severa para paralizar líneas enteras de ensamblaje por falta de un solo componente.',
        en: 'Nevertheless, the temporary closure of a strategic port or a severe storm was enough to halt entire assembly lines for want of a single component.',
      },
      {
        id: 'pas-p1-17-s4',
        es: 'Ante esa fragilidad, muchas compañías han revisado su estrategia para equilibrar eficiencia con resiliencia operativa.',
        en: 'Faced with that fragility, many companies have revisited their strategy to balance efficiency with operational resilience.',
      },
      {
        id: 'pas-p1-17-s5',
        es: 'Mantener inventarios de seguridad y diversificar proveedores en distintas regiones cuesta dinero en el corto plazo, pero actúa como una póliza contra paradas prolongadas.',
        en: 'Keeping safety stock and diversifying suppliers across different regions costs money in the short run, yet acts like an insurance policy against prolonged shutdowns.',
      },
      {
        id: 'pas-p1-17-s6',
        es: 'Así, la logística moderna deja de ser un asunto puramente técnico para convertirse en una decisión clave de estrategia económica.',
        en: 'Thus, modern logistics ceases to be a purely technical matter and becomes a key decision of economic strategy.',
      },
    ],
    glossary: [
      {
        surface: 'almacenamiento',
        lemma: 'almacenamiento',
        gender: 'm',
        english: 'warehousing, storage',
        note: 'Used in logistics as well as data storage.',
      },
      {
        surface: 'proveedores',
        lemma: 'proveedor',
        gender: 'm',
        english: 'supplier, vendor',
        note: 'Core business and supply-chain noun.',
      },
      {
        surface: 'ensamblaje',
        lemma: 'ensamblaje',
        gender: 'm',
        english: 'assembly',
        note: 'Also "ensamble" in parts of Latin America.',
      },
      {
        surface: 'resiliencia',
        lemma: 'resiliencia',
        gender: 'f',
        english: 'resilience',
        note: 'Capacity of a system to absorb shocks and recover.',
      },
      {
        surface: 'póliza',
        lemma: 'póliza',
        gender: 'f',
        english: 'insurance policy',
        note: 'Used both literally for insurance contracts and metaphorically for risk buffers.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-17-q1',
        questionEs: '¿Cuál era la principal debilidad del modelo de entregas justo a tiempo?',
        optionsEs: [
          'Exigía alquilar enormes almacenes cerca de cada fábrica.',
          'Una interrupción puntual podía detener toda la producción por falta de una pieza.',
          'Impedía negociar precios competitivos con proveedores lejanos.',
          'Aumentaba de forma innecesaria el capital inmovilizado en inventario.',
        ],
        expectedAnswerEs:
          'Una interrupción puntual podía detener toda la producción por falta de una pieza.',
        acceptedKeywords: ['paralizar', 'puerto', 'componente', 'fragilidad'],
        explanationEn:
          'Sentence 3 notes that a single port closure or storm could halt entire assembly lines due to one missing component.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-17-q2',
        questionEs: '¿Con qué compara el texto el costo de mantener inventarios de seguridad y varios proveedores?',
        optionsEs: [
          'Con un impuesto temporal sobre las exportaciones marítimas.',
          'Con un desperdicio que nunca se recupera en el mercado.',
          'Con una póliza de seguro frente a paradas prolongadas.',
          'Con un subsidio estatal destinado a la industria portuaria.',
        ],
        expectedAnswerEs: 'Con una póliza de seguro frente a paradas prolongadas.',
        acceptedKeywords: ['poliza', 'paradas', 'prolongadas', 'seguridad'],
        explanationEn:
          'Sentence 5 compares safety stock and supplier diversification to an insurance policy against extended shutdowns.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume el cambio de enfoque desde el modelo justo a tiempo hacia cadenas de suministro más resilientes.',
    summaryPromptEn:
      'Summarize the shift from the just-in-time model toward more resilient supply chains.',
    keySummaryTerms: ['justo a tiempo', 'almacenamiento', 'fragilidad', 'resiliencia', 'proveedores'],
  },

  {
    id: 'pas-p1-18',
    title: 'Productividad, inversión pública y capital humano',
    subtitle: 'Por qué el crecimiento sostenido depende de trabajar mejor y no solo más horas',
    cefr: 'B2',
    lengthBand: 'long',
    wordCount: 141,
    topics: ['economics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; textbook growth-economics synthesis, not a cited policy paper.',
    sentences: [
      {
        id: 'pas-p1-18-s1',
        es: 'En el debate económico cotidiano suele confundirse el esfuerzo prolongado con la productividad, como si añadir más horas a la jornada garantizara mayor prosperidad.',
        en: 'In everyday economic debate, prolonged effort is often confused with productivity, as if adding more hours to the workday guaranteed greater prosperity.',
      },
      {
        id: 'pas-p1-18-s2',
        es: 'En realidad, la productividad mide cuánto valor logra generar una economía por cada hora trabajada gracias a la organización, la tecnología y el conocimiento.',
        en: 'In reality, productivity measures how much value an economy manages to generate per hour worked thanks to organization, technology, and knowledge.',
      },
      {
        id: 'pas-p1-18-s3',
        es: 'Una empresa pequeña con acceso a energía confiable, transporte predecible y trámites claros puede dedicar sus recursos a innovar en lugar de sortear obstáculos administrativos.',
        en: 'A small business with access to reliable energy, predictable transportation, and clear procedures can devote its resources to innovating instead of navigating administrative hurdles.',
      },
      {
        id: 'pas-p1-18-s4',
        es: 'Al mismo tiempo, el capital humano —formado por una educación técnica sólida y capacitación continua— determina la rapidez con que una sociedad adopta mejoras prácticas.',
        en: 'At the same time, human capital—shaped by solid technical education and ongoing training—determines how quickly a society adopts practical improvements.',
      },
      {
        id: 'pas-p1-18-s5',
        es: 'Cuando falta esta base, los aumentos salariales resultan difíciles de sostener sin trasladar los costos directamente a los precios al consumidor.',
        en: 'When this foundation is missing, wage increases prove hard to sustain without passing costs directly on to consumer prices.',
      },
      {
        id: 'pas-p1-18-s6',
        es: 'Por consiguiente, elevar el nivel de vida a largo plazo exige invertir con paciencia en infraestructura útil, formación profesional y reglas estables.',
        en: 'Consequently, raising living standards over the long term requires patient investment in useful infrastructure, vocational training, and stable rules.',
      },
    ],
    glossary: [
      {
        surface: 'jornada',
        lemma: 'jornada',
        gender: 'f',
        english: 'workday, shift',
        note: 'Frequently appears as "jornada laboral".',
      },
      {
        surface: 'sortear',
        lemma: 'sortear',
        gender: 'n/a',
        english: 'to navigate around, overcome (obstacles)',
        note: 'Can also mean to raffle; with "obstáculos" it means to get past difficulties.',
      },
      {
        surface: 'capital humano',
        lemma: 'capital humano',
        gender: 'm',
        english: 'human capital',
        note: 'Economic term for the skills, education, and health of a workforce.',
      },
      {
        surface: 'capacitación',
        lemma: 'capacitación',
        gender: 'f',
        english: 'training, upskilling',
        note: 'Standard Latin American term for workplace or technical training.',
      },
      {
        surface: 'Por consiguiente',
        lemma: 'por consiguiente',
        gender: 'n/a',
        english: 'consequently, therefore',
        note: 'Formal discourse connector suited for B2/C1 analytical prose.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-18-q1',
        questionEs: '¿Qué malentendido inicial corrige el autor sobre la productividad?',
        optionsEs: [
          'Que la productividad depende únicamente de las empresas exportadoras.',
          'Que trabajar más horas equivale automáticamente a mayor productividad.',
          'Que la inversión en infraestructura sustituye por completo a la educación.',
          'Que los salarios nunca pueden crecer junto con la tecnología.',
        ],
        expectedAnswerEs:
          'Que trabajar más horas equivale automáticamente a mayor productividad.',
        acceptedKeywords: ['horas', 'jornada', 'valor', 'esfuerzo'],
        explanationEn:
          'Sentences 1 and 2 contrast working longer hours with generating greater value per hour through organization, technology, and knowledge.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-18-q2',
        questionEs: '¿Qué dificultad señala el pasaje si se intenta subir salarios sin una base sólida de productividad?',
        optionsEs: [
          'Las empresas abandonan inmediatamente los programas de capacitación.',
          'Se vuelve difícil sostener las mejoras sin trasladar costos a los precios.',
          'Disminuye el consumo de energía en los parques industriales.',
          'Los trámites administrativos se simplifican de forma automática.',
        ],
        expectedAnswerEs:
          'Se vuelve difícil sostener las mejoras sin trasladar costos a los precios.',
        acceptedKeywords: ['sostener', 'costos', 'precios', 'salariales'],
        explanationEn:
          'Sentence 5 explains that without a productivity foundation, higher wages are hard to sustain without feeding into consumer prices.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Sintetiza qué factores impulsan la productividad real y por qué son clave para mejorar el nivel de vida de forma duradera.',
    summaryPromptEn:
      'Synthesize which factors drive real productivity and why they are key to durably raising living standards.',
    keySummaryTerms: ['productividad', 'capital humano', 'infraestructura', 'capacitación', 'reglas estables'],
  },

  {
    id: 'pas-p1-19',
    title: 'Gestión térmica de baterías y el reto de los climas extremos',
    subtitle: 'Ingeniería invisible que protege la autonomía y la durabilidad del auto eléctrico',
    cefr: 'B2',
    lengthBand: 'medium',
    wordCount: 140,
    topics: ['automobiles', 'urban_housing'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; general EV thermal-engineering principles, not a cited benchmark.',
    sentences: [
      {
        id: 'pas-p1-19-s1',
        es: 'Al igual que las personas, las baterías de iones de litio funcionan mejor dentro de un margen moderado de temperatura.',
        en: 'Much like people, lithium-ion batteries operate best within a moderate temperature window.',
      },
      {
        id: 'pas-p1-19-s2',
        es: 'En inviernos rigurosos, las reacciones electroquímicas se vuelven más lentas y, además, calentar la cabina consume energía que reduce la autonomía disponible.',
        en: 'In harsh winters, electrochemical reactions slow down and, moreover, heating the cabin draws energy that reduces available range.',
      },
      {
        id: 'pas-p1-19-s3',
        es: 'En el extremo opuesto, las olas de calor y las cargas rápidas sucesivas elevan la temperatura de las celdas, lo que puede acelerar su degradación con el tiempo.',
        en: 'At the opposite extreme, heat waves and back-to-back fast charges raise cell temperatures, which can accelerate degradation over time.',
      },
      {
        id: 'pas-p1-19-s4',
        es: 'Para afrontar ambos escenarios, los vehículos eléctricos modernos integran circuitos de refrigeración líquida y bombas de calor mucho más eficientes que las resistencias clásicas.',
        en: 'To handle both scenarios, modern electric vehicles integrate liquid cooling loops and heat pumps that are far more efficient than traditional resistive heaters.',
      },
      {
        id: 'pas-p1-19-s5',
        es: 'También incorporan el preacondicionamiento, una función que ajusta la temperatura del paquete antes de llegar a un cargador rápido para recibir potencia de manera segura.',
        en: 'They also incorporate preconditioning, a feature that adjusts the pack’s temperature before arriving at a fast charger so it can accept power safely.',
      },
      {
        id: 'pas-p1-19-s6',
        es: 'Gracias a esta ingeniería silenciosa, la movilidad eléctrica resulta cada vez más fiable tanto en ciudades cálidas como en regiones frías.',
        en: 'Thanks to this quiet engineering, electric mobility is becoming increasingly reliable in both hot cities and cold regions.',
      },
    ],
    glossary: [
      {
        surface: 'margen',
        lemma: 'margen',
        gender: 'm',
        english: 'range, window, margin',
        note: 'Masculine ("el margen") for margin/range; feminine ("la margen") for a riverbank.',
      },
      {
        surface: 'degradación',
        lemma: 'degradación',
        gender: 'f',
        english: 'degradation, capacity loss',
        note: 'Refers to gradual reduction in battery health over years of use.',
      },
      {
        surface: 'bombas de calor',
        lemma: 'bomba de calor',
        gender: 'f',
        english: 'heat pump',
        note: 'Transfers heat efficiently instead of generating it directly with electrical resistance.',
      },
      {
        surface: 'preacondicionamiento',
        lemma: 'preacondicionamiento',
        gender: 'm',
        english: 'preconditioning',
        note: 'Warming or cooling a battery pack ahead of fast charging or departure.',
      },
      {
        surface: 'fiable',
        lemma: 'fiable',
        gender: 'n/a',
        english: 'reliable, trustworthy',
        note: 'Common alongside "confiable" across Latin America.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-19-q1',
        questionEs: '¿Por qué disminuye la autonomía de un vehículo eléctrico en climas muy fríos?',
        optionsEs: [
          'Porque el frío bloquea permanentemente los frenos regenerativos en verano.',
          'Porque las reacciones químicas se ralentizan y calentar la cabina gasta energía.',
          'Porque los circuitos líquidos se congelan y apagan el motor principal.',
          'Porque las bombas de calor solo funcionan cuando el auto está enchufado.',
        ],
        expectedAnswerEs:
          'Porque las reacciones químicas se ralentizan y calentar la cabina gasta energía.',
        acceptedKeywords: ['reacciones', 'lentas', 'cabina', 'autonomia'],
        explanationEn:
          'Sentence 2 cites both slower electrochemical reactions and the energy required to heat the cabin.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-19-q2',
        questionEs: '¿Para qué sirve la función de preacondicionamiento mencionada en el pasaje?',
        optionsEs: [
          'Para enfriar los neumáticos antes de conducir sobre pavimento mojado.',
          'Para duplicar la capacidad física de las celdas de litio cada invierno.',
          'Para llevar la batería a la temperatura óptima antes de una carga rápida.',
          'Para desconectar la calefacción de la cabina durante los viajes largos.',
        ],
        expectedAnswerEs:
          'Para llevar la batería a la temperatura óptima antes de una carga rápida.',
        acceptedKeywords: ['temperatura', 'paquete', 'cargador', 'rapido'],
        explanationEn:
          'Sentence 5 defines preconditioning as adjusting battery temperature before arriving at a fast charger to accept power safely.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica cómo afectan el frío y el calor extremos a las baterías eléctricas y qué soluciones térmicas emplean los ingenieros.',
    summaryPromptEn:
      'Explain how extreme cold and heat affect EV batteries and what thermal solutions engineers employ.',
    keySummaryTerms: ['temperatura', 'degradación', 'refrigeración líquida', 'bomba de calor', 'preacondicionamiento'],
  },

  {
    id: 'pas-p1-20',
    title: 'Presupuesto participativo y rendición de cuentas local',
    subtitle: 'Cómo los vecinos proponen, debaten y fiscalizan pequeñas obras municipales',
    cefr: 'B2',
    lengthBand: 'long',
    wordCount: 155,
    topics: ['history_politics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; conceptual civic-governance analysis, not a cited municipal report.',
    sentences: [
      {
        id: 'pas-p1-20-s1',
        es: 'En muchas ciudades, los ciudadanos perciben el presupuesto municipal como un documento técnico y distante sobre el cual tienen escasa influencia.',
        en: 'In many cities, citizens perceive the municipal budget as a technical, distant document over which they have little influence.',
      },
      {
        id: 'pas-p1-20-s2',
        es: 'El presupuesto participativo nació precisamente para abrir una parte de esos fondos públicos a la deliberación directa de los habitantes.',
        en: 'Participatory budgeting emerged precisely to open a portion of those public funds to direct deliberation by residents.',
      },
      {
        id: 'pas-p1-20-s3',
        es: 'En un ciclo típico, los vecinos presentan propuestas concretas —como iluminar un paso peatonal, equipar una biblioteca o renovar una plaza— que luego pasan por una evaluación de viabilidad técnica.',
        en: 'In a typical cycle, residents submit concrete proposals—such as lighting a crosswalk, equipping a library, or renovating a plaza—that then undergo a technical feasibility review.',
      },
      {
        id: 'pas-p1-20-s4',
        es: 'Después, la comunidad vota qué iniciativas priorizar, lo que suele fomentar debates constructivos sobre necesidades que no todos los barrios comparten.',
        en: 'Next, the community votes on which initiatives to prioritize, which often fosters constructive debates over needs that not all neighborhoods share.',
      },
      {
        id: 'pas-p1-20-s5',
        es: 'Sin embargo, el mecanismo pierde credibilidad con rapidez si los proyectos ganadores sufren retrasos indefinidos o carecen de seguimiento transparente.',
        en: 'However, the mechanism quickly loses credibility if winning projects suffer indefinite delays or lack transparent follow-through.',
      },
      {
        id: 'pas-p1-20-s6',
        es: 'También exige esfuerzos activos de difusión para evitar que únicamente participen los grupos mejor organizados o con más tiempo libre.',
        en: 'It also requires active outreach efforts to prevent only the best-organized groups or those with the most free time from taking part.',
      },
      {
        id: 'pas-p1-20-s7',
        es: 'Cuando se ejecuta con rigor y rendición de cuentas, esta práctica acerca las instituciones a la vida cotidiana y fortalece la confianza cívica.',
        en: 'When carried out with rigor and accountability, this practice brings institutions closer to everyday life and strengthens civic trust.',
      },
    ],
    glossary: [
      {
        surface: 'deliberación',
        lemma: 'deliberación',
        gender: 'f',
        english: 'deliberation, reasoned debate',
        note: 'Key civic and democratic governance term.',
      },
      {
        surface: 'viabilidad',
        lemma: 'viabilidad',
        gender: 'f',
        english: 'feasibility, viability',
        note: 'Often paired with "técnica" or "financiera".',
      },
      {
        surface: 'carecen de',
        lemma: 'carecer de',
        gender: 'n/a',
        english: 'to lack',
        note: 'Formal alternative to "no tener"; always takes the preposition "de".',
      },
      {
        surface: 'difusión',
        lemma: 'difusión',
        gender: 'f',
        english: 'outreach, dissemination',
        note: 'Used for public awareness campaigns and information sharing.',
      },
      {
        surface: 'rendición de cuentas',
        lemma: 'rendición de cuentas',
        gender: 'f',
        english: 'accountability',
        note: 'Standard Spanish equivalent of institutional accountability.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-20-q1',
        questionEs: '¿Qué paso ocurre entre la presentación de propuestas vecinales y la votación comunitaria?',
        optionsEs: [
          'La ejecución inmediata de la obra con fondos privados.',
          'Una evaluación de viabilidad técnica de las iniciativas presentadas.',
          'La publicación de una reforma constitucional a escala nacional.',
          'El sorteo aleatorio de tres barrios que recibirán todo el presupuesto.',
        ],
        expectedAnswerEs:
          'Una evaluación de viabilidad técnica de las iniciativas presentadas.',
        acceptedKeywords: ['viabilidad', 'tecnica', 'evaluacion', 'propuestas'],
        explanationEn:
          'Sentence 3 states that resident proposals go through a technical feasibility review before the community votes.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-20-q2',
        questionEs: '¿Qué riesgos señala el autor si el presupuesto participativo no se gestiona bien?',
        optionsEs: [
          'Pérdida de credibilidad por retrasos y participación sesgada hacia grupos con más recursos.',
          'Aumento automático de los impuestos municipales sobre las bibliotecas.',
          'Desaparición de las elecciones locales cada cuatro años.',
          'Exceso de transparencia que impide evaluar la viabilidad de las plazas.',
        ],
        expectedAnswerEs:
          'Pérdida de credibilidad por retrasos y participación sesgada hacia grupos con más recursos.',
        acceptedKeywords: ['credibilidad', 'retrasos', 'difusion', 'organizados'],
        explanationEn:
          'Sentences 5 and 6 warn about eroded credibility from delays/lack of follow-up and unequal participation without outreach.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Resume cómo funciona un presupuesto participativo y qué condiciones necesita para generar verdadera confianza cívica.',
    summaryPromptEn:
      'Summarize how participatory budgeting works and what conditions it needs to build genuine civic trust.',
    keySummaryTerms: ['deliberación', 'viabilidad', 'seguimiento', 'difusión', 'rendición de cuentas'],
  },

  {
    id: 'pas-p1-21',
    title: 'Separación de poderes y la estabilidad de las instituciones',
    subtitle: 'Pesos, contrapesos y seguridad jurídica en las repúblicas modernas',
    cefr: 'B2',
    lengthBand: 'long',
    wordCount: 169,
    topics: ['history_politics', 'economics'],
    provenance: 'curated_original',
    provenanceNote:
      'Original didactic Spanish passage authored for Retoma; classical constitutional-theory overview, not commentary on any specific country.',
    sentences: [
      {
        id: 'pas-p1-21-s1',
        es: 'La idea de dividir la autoridad del Estado en poderes independientes surgió históricamente como una respuesta práctica contra la concentración excesiva de mando.',
        en: 'The idea of dividing state authority into independent branches emerged historically as a practical response against excessive concentration of command.',
      },
      {
        id: 'pas-p1-21-s2',
        es: 'Al asignar funciones distintas al poder legislativo, al ejecutivo y al judicial, el diseño constitucional busca que ninguna rama actúe sin límites ni supervisión.',
        en: 'By assigning distinct roles to the legislative, executive, and judicial branches, constitutional design aims to ensure no branch acts without limits or oversight.',
      },
      {
        id: 'pas-p1-21-s3',
        es: 'Es cierto que este sistema de pesos y contrapesos puede volver más lenta la toma de decisiones y exigir negociaciones laboriosas entre actores con intereses diversos.',
        en: 'It is true that this system of checks and balances can slow down decision-making and require painstaking negotiations among actors with diverse interests.',
      },
      {
        id: 'pas-p1-21-s4',
        es: 'Sin embargo, esa fricción deliberada cumple una función protectora: reduce el riesgo de cambios arbitrarios y resguarda los derechos de las minorías.',
        en: 'However, that deliberate friction serves a protective function: it reduces the risk of arbitrary shifts and safeguards minority rights.',
      },
      {
        id: 'pas-p1-21-s5',
        es: 'Sus efectos también se sienten en la economía, pues tribunales imparciales y normas previsibles generan la seguridad jurídica necesaria para planificar inversiones a largo plazo.',
        en: 'Its effects are also felt in the economy, since impartial courts and predictable rules generate the legal certainty needed to plan long-term investments.',
      },
      {
        id: 'pas-p1-21-s6',
        es: 'Aun así, las instituciones no se sostienen únicamente por lo que dice el texto legal; requieren funcionarios íntegros y una ciudadanía atenta que defienda las reglas comunes.',
        en: 'Even so, institutions are not sustained solely by what the legal text says; they require upright officials and an attentive citizenry that defends shared rules.',
      },
      {
        id: 'pas-p1-21-s7',
        es: 'En última instancia, la solidez institucional es un bien colectivo que tarda décadas en construirse y exige cuidado constante para no erosionarse.',
        en: 'Ultimately, institutional strength is a collective good that takes decades to build and demands constant care so it does not erode.',
      },
    ],
    glossary: [
      {
        surface: 'pesos y contrapesos',
        lemma: 'pesos y contrapesos',
        gender: 'm',
        english: 'checks and balances',
        note: 'Standard Spanish rendering of the constitutional principle.',
      },
      {
        surface: 'resguarda',
        lemma: 'resguardar',
        gender: 'n/a',
        english: 'to safeguard, protect',
        note: 'Formal synonym of "proteger" in legal and civic prose.',
      },
      {
        surface: 'seguridad jurídica',
        lemma: 'seguridad jurídica',
        gender: 'f',
        english: 'legal certainty, rule-of-law predictability',
        note: 'Crucial concept linking constitutional law and economic investment.',
      },
      {
        surface: 'íntegros',
        lemma: 'íntegro',
        gender: 'n/a',
        english: 'upright, honest, of high integrity',
        note: 'Also means "whole/entire" in other contexts ("texto íntegro").',
      },
      {
        surface: 'erosionarse',
        lemma: 'erosionarse',
        gender: 'n/a',
        english: 'to erode, wear away',
        note: 'Used both for soil/rock and figuratively for trust or institutions.',
      },
    ],
    questions: [
      {
        id: 'pas-p1-21-q1',
        questionEs: '¿Por qué considera el autor valiosa la lentitud o fricción que introducen los pesos y contrapesos?',
        optionsEs: [
          'Porque impide aprobar cualquier presupuesto económico anual.',
          'Porque disminuye el riesgo de decisiones arbitrarias y protege a las minorías.',
          'Porque concentra toda la responsabilidad en el poder judicial.',
          'Porque elimina la necesidad de negociar entre distintos actores políticos.',
        ],
        expectedAnswerEs:
          'Porque disminuye el riesgo de decisiones arbitrarias y protege a las minorías.',
        acceptedKeywords: ['arbitrarios', 'minorias', 'resguarda', 'friccion'],
        explanationEn:
          'Sentence 4 explains that this deliberate friction lowers the risk of arbitrary shifts and safeguards minority rights.',
        kind: 'choice',
      },
      {
        id: 'pas-p1-21-q2',
        questionEs: 'Según el cierre del texto, ¿qué necesita una república además de buenas leyes escritas?',
        optionsEs: [
          'Cambiar su constitución cada década para adaptarse al mercado.',
          'Sustituir las negociaciones legislativas por decretos rápidos.',
          'Funcionarios íntegros y una ciudadanía vigilante que cuide las reglas comunes.',
          'Reducir la independencia de los tribunales en asuntos económicos.',
        ],
        expectedAnswerEs:
          'Funcionarios íntegros y una ciudadanía vigilante que cuide las reglas comunes.',
        acceptedKeywords: ['funcionarios', 'integros', 'ciudadania', 'reglas'],
        explanationEn:
          'Sentence 6 emphasizes that legal texts alone are not enough; upright officials and an attentive citizenry are essential.',
        kind: 'choice',
      },
    ],
    summaryPromptEs:
      'Explica cómo se vinculan la separación de poderes, la seguridad jurídica y la participación ciudadana en el sostenimiento de las instituciones.',
    summaryPromptEn:
      'Explain how separation of powers, legal certainty, and civic vigilance connect to sustain public institutions.',
    keySummaryTerms: ['pesos y contrapesos', 'seguridad jurídica', 'minorías', 'inversión', 'ciudadanía'],
  },
];
