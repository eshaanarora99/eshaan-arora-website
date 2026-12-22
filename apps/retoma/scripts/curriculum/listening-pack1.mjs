// Curated audio-first Listening Activities — Pack 1 (25 activities)
// Covers everyday life, travel logistics, housing/urban errands, automobiles/mechanics, and workplace calls.
// CEFR distribution: 4 A2, 11 B1, 8 B2, 2 C1.

const PROVENANCE_NOTE =
  'Original spoken-register Spanish script authored for Retoma offline TTS/shadowing; optional licensed native audio hook ready.';

export const listeningPack1 = [
  {
    id: 'list-p1-01',
    title: 'Cambio de puerta en el aeropuerto de Ciudad de México',
    format: 'announcement',
    cefr: 'A2',
    dialect: 'es-MX',
    topics: ['travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Atención, pasajeros del vuelo doscientos ocho con destino a Guadalajara. Fíjense bien porque acabamos de cambiar de puerta de embarque por un ajuste operativo. Ya no saldremos por la puerta doce, sino por la puerta veinticuatro al final del pasillo norte. El abordaje comenzará en veinte minutos, así que por favor tengan listo su pase de abordar.',
    translationEn:
      'Attention, passengers on flight 208 bound for Guadalajara. Pay close attention because we just changed boarding gates due to an operational adjustment. We will no longer depart from gate 12, but from gate 24 at the end of the north corridor. Boarding will begin in twenty minutes, so please have your boarding pass ready.',
    shadowingSegmentsEs: [
      'Atención, pasajeros del vuelo doscientos ocho',
      'acabamos de cambiar de puerta de embarque',
      'por la puerta veinticuatro al final del pasillo norte',
      'por favor tengan listo su pase de abordar',
    ],
    dictationTargetEs:
      'El abordaje comenzará en veinte minutos, así que por favor tengan listo su pase de abordar.',
    comprehensionQuestionEs: '¿De qué puerta saldrá finalmente el vuelo a Guadalajara y en cuánto tiempo empieza el abordaje?',
    optionsEs: [
      'De la puerta veinticuatro, en veinte minutos.',
      'De la puerta doce, en veinte minutos.',
      'De la puerta veinticuatro, en doce minutos.',
      'De la puerta ocho, en cuarenta minutos.',
    ],
    expectedAnswerEs: 'De la puerta veinticuatro, en veinte minutos.',
    explanationEn:
      'The announcement corrects the gate from 12 to 24 ("ya no saldremos por la puerta doce, sino por la puerta veinticuatro") and states boarding begins in twenty minutes.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 30 a 45 segundos el cambio anunciado para los pasajeros que viajan a Guadalajara.',
    oralSummaryPromptEn:
      'Summarize aloud for 30 to 45 seconds the change announced for passengers traveling to Guadalajara.',
  },
  {
    id: 'list-p1-02',
    title: 'Confirmación de cita en el consultorio dental',
    format: 'voicemail',
    cefr: 'A2',
    dialect: 'es-419',
    topics: ['travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Hola, buenos días, te llamo del consultorio de la doctora Morales. Mira, te dejo este mensaje porque tuvimos que reorganizar la agenda de mañana martes. Tu limpieza dental pasa al miércoles a las diez y media de la mañana, claro, si ese horario te sirve. Por favor llámanos antes de las cinco de la tarde para confirmar o buscar otro día.',
    translationEn:
      'Hello, good morning, I am calling from Dr. Morales’s clinic. Look, I am leaving you this message because we had to reorganize tomorrow Tuesday’s schedule. Your dental cleaning is moved to Wednesday at 10:30 in the morning, of course, if that time works for you. Please call us before five in the afternoon to confirm or find another day.',
    shadowingSegmentsEs: [
      'te llamo del consultorio de la doctora Morales',
      'tuvimos que reorganizar la agenda de mañana martes',
      'Tu limpieza dental pasa al miércoles a las diez y media',
      'llámanos antes de las cinco de la tarde',
    ],
    dictationTargetEs:
      'Por favor llámanos antes de las cinco de la tarde para confirmar o buscar otro día.',
    comprehensionQuestionEs: '¿Para cuándo reprogramaron la limpieza dental y qué debe hacer el paciente?',
    optionsEs: [
      'Para el miércoles a las diez y media, y debe llamar antes de las cinco.',
      'Para el martes a las diez y media, y no necesita confirmar.',
      'Para el miércoles a las cinco de la tarde, y debe enviar un correo.',
      'Para el jueves a las diez, y debe llegar quince minutos antes.',
    ],
    expectedAnswerEs: 'Para el miércoles a las diez y media, y debe llamar antes de las cinco.',
    explanationEn:
      'The voicemail moves the cleaning from Tuesday to Wednesday at 10:30 a.m. and asks the listener to call back before 5:00 p.m.',
    oralSummaryPromptEs:
      'Explica en voz alta en 30 segundos qué pasó con tu cita dental y qué tienes que responder hoy.',
    oralSummaryPromptEn:
      'Explain aloud in 30 seconds what happened with your dental appointment and what you need to reply today.',
  },
  {
    id: 'list-p1-03',
    title: 'En la panadería del barrio antes de cerrar',
    format: 'dialogue',
    cefr: 'A2',
    dialect: 'es-CO',
    topics: ['travel_daily', 'urban_housing'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Buenas tardes, vecina, ¿todavía le queda pan integral de molde? —Ay, mire, el integral se acabó hace como media hora, pero ahorita en diez minutos sale una tanda de pan de masa madre bien calientico. —Ah, qué chévere, entonces me llevo uno de masa madre y cuatro pandebonos para el desayuno. —Claro que sí, si quiere se sienta allá mientras salen del horno.',
    translationEn:
      '—Good afternoon, neighbor, do you still have any whole-wheat sandwich bread left? —Oh, look, the whole-wheat sold out about half an hour ago, but right now in ten minutes a batch of nice warm sourdough bread is coming out. —Oh, how great, then I will take one sourdough loaf and four pandebonos for breakfast. —Of course, if you want, have a seat over there while they come out of the oven.',
    shadowingSegmentsEs: [
      '¿todavía le queda pan integral de molde?',
      'el integral se acabó hace como media hora',
      'en diez minutos sale una tanda de pan de masa madre',
      'me llevo uno de masa madre y cuatro pandebonos',
    ],
    dictationTargetEs:
      'Claro que sí, si quiere se sienta allá mientras salen del horno.',
    comprehensionQuestionEs: '¿Por qué decide esperar el cliente en la panadería?',
    optionsEs: [
      'Porque el pan integral se agotó y el de masa madre sale en diez minutos.',
      'Porque los pandebonos todavía no están listos para la venta.',
      'Porque la panadería está esperando cambio en efectivo.',
      'Porque pidió un pastel personalizado para la mañana siguiente.',
    ],
    expectedAnswerEs: 'Porque el pan integral se agotó y el de masa madre sale en diez minutos.',
    explanationEn:
      'Whole-wheat bread ran out half an hour earlier, so the customer chooses to wait ten minutes for fresh sourdough bread along with four pandebonos.',
    oralSummaryPromptEs:
      'Cuenta en voz alta en 30 a 45 segundos qué quería comprar el cliente y qué decidió llevar al final.',
    oralSummaryPromptEn:
      'Tell aloud in 30 to 45 seconds what the customer wanted to buy and what they decided to take in the end.',
  },
  {
    id: 'list-p1-04',
    title: 'Aviso en cercanías por obras en la vía',
    format: 'announcement',
    cefr: 'A2',
    dialect: 'es-ES',
    topics: ['travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Estimados viajeros, les informamos de que por trabajos de mantenimiento nocturno la línea cuatro termina hoy su recorrido en la estación de Chamartín. Bueno, no se preocupen, porque hemos habilitado autobuses gratuitos cada ocho minutos hasta el resto de las paradas. Para tomarlos, sigan las señales azules hacia la salida norte junto a la parada de taxis. Muchas gracias por su paciencia y disculpen las molestias.',
    translationEn:
      'Dear passengers, we inform you that due to overnight maintenance work, line four ends its route today at Chamartín station. Well, do not worry, because we have arranged free buses every eight minutes to the remaining stops. To catch them, follow the blue signs toward the north exit next to the taxi stand. Thank you very much for your patience and sorry for the inconvenience.',
    shadowingSegmentsEs: [
      'por trabajos de mantenimiento nocturno',
      'hemos habilitado autobuses gratuitos cada ocho minutos',
      'sigan las señales azules hacia la salida norte',
      'Muchas gracias por su paciencia y disculpen las molestias.',
    ],
    dictationTargetEs:
      'Para tomarlos, sigan las señales azules hacia la salida norte junto a la parada de taxis.',
    comprehensionQuestionEs: '¿Dónde deben tomar los viajeros el autobús gratuito de reemplazo?',
    optionsEs: [
      'En la salida norte, junto a la parada de taxis.',
      'En el andén cuatro, frente a la boletería sur.',
      'En la salida este, siguiendo las señales verdes.',
      'En la última estación de la línea, cada veinte minutos.',
    ],
    expectedAnswerEs: 'En la salida norte, junto a la parada de taxis.',
    explanationEn:
      'The announcement directs passengers to follow the blue signs toward the north exit next to the taxi stand ("hacia la salida norte junto a la parada de taxis").',
    oralSummaryPromptEs:
      'Explica en voz alta en 30 a 45 segundos cómo continuar el viaje en tren según este aviso de la estación.',
    oralSummaryPromptEn:
      'Explain aloud in 30 to 45 seconds how to continue the train trip according to this station announcement.',
  },
  {
    id: 'list-p1-05',
    title: 'Llamada del taller mecánico sobre los frenos',
    format: 'voicemail',
    cefr: 'B1',
    dialect: 'es-419',
    topics: ['automobiles'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Qué tal, te habla Esteban del taller Norte para darte el diagnóstico de tu sedán gris. Fíjate que revisamos las cuatro ruedas y las pastillas de freno delanteras ya están casi en el metal, aunque los discos traseros todavía aguantan bastante bien. Entonces el presupuesto incluye solo el juego delantero y el líquido de frenos, que sale en ciento cuarenta dólares en total. Si nos das el visto bueno antes del mediodía, te lo entregamos listo hoy mismo a las cinco y media.',
    translationEn:
      'How is it going, this is Esteban calling from Taller Norte to give you the diagnosis on your gray sedan. Look, we checked all four wheels and the front brake pads are almost down to the metal, though the rear rotors still have plenty of life left. So the quote covers only the front set and brake fluid, which comes to 140 dollars total. If you give us the go-ahead before noon, we will have it ready for pickup today at 5:30.',
    shadowingSegmentsEs: [
      'te habla Esteban del taller Norte',
      'las pastillas de freno delanteras ya están casi en el metal',
      'los discos traseros todavía aguantan bastante bien',
      'Si nos das el visto bueno antes del mediodía',
    ],
    dictationTargetEs:
      'Qué tal, te habla Esteban del taller Norte para darte el diagnóstico de tu sedán gris.',
    comprehensionQuestionEs: '¿Qué condición necesita el taller para entregar el automóvil hoy a las cinco y media?',
    optionsEs: [
      'Que el dueño apruebe el presupuesto antes del mediodía.',
      'Que se cambien también los cuatro discos traseros.',
      'Que el dueño pague por adelantado en efectivo.',
      'Que lleguen las pastillas delanteras desde otra sucursal.',
    ],
    expectedAnswerEs: 'Que el dueño apruebe el presupuesto antes del mediodía.',
    explanationEn:
      'Esteban says "Si nos das el visto bueno antes del mediodía" (if you approve before noon), they can finish it today by 5:30.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 45 segundos el estado de los frenos, el costo aproximado y qué decide el taller según tu respuesta.',
    oralSummaryPromptEn:
      'Summarize aloud for 45 seconds the condition of the brakes, the estimated cost, and what the shop will do depending on your response.',
  },
  {
    id: 'list-p1-06',
    title: 'Consulta con el encargado por una pérdida de agua',
    format: 'dialogue',
    cefr: 'B1',
    dialect: 'es-AR',
    topics: ['urban_housing'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Hola, Roberto, disculpá que te moleste a esta hora, pero me empezó a gotear el caño debajo de la pileta de la cocina. —Ufa, ¿es una pérdida grande o apenas cae de a poquito? —Mirá, puse un balde debajo y en una hora se llenó casi hasta la mitad. Me da miedo que se inunde a la noche. —Bueno, quedate tranquilo: cerrá la llave de paso verde que está detrás de la heladera y mañana a las ocho y media subo con el plomero.',
    translationEn:
      '—Hi Roberto, sorry to bother you at this hour, but the pipe under my kitchen sink started leaking. —Ugh, is it a big leak or just dripping slowly? —Look, I put a bucket underneath and in an hour it filled almost halfway. I am afraid it will flood overnight. —Okay, don’t worry: shut off the green shutoff valve behind the refrigerator, and tomorrow at 8:30 I will come up with the plumber.',
    shadowingSegmentsEs: [
      'disculpá que te moleste a esta hora',
      'puse un balde debajo y en una hora se llenó casi hasta la mitad',
      'cerrá la llave de paso verde que está detrás de la heladera',
      'mañana a las ocho y media subo con el plomero',
    ],
    dictationTargetEs:
      'Mirá, puse un balde debajo y en una hora se llenó casi hasta la mitad.',
    comprehensionQuestionEs: '¿Qué instrucción le da Roberto al inquilino para evitar una inundación esta noche?',
    optionsEs: [
      'Cerrar la llave de paso verde que está detrás de la heladera.',
      'Vaciar el balde cada hora hasta que llegue el plomero.',
      'Cortar el agua general de todo el edificio desde el sótano.',
      'Esperar en la portería hasta las ocho y media de la mañana.',
    ],
    expectedAnswerEs: 'Cerrar la llave de paso verde que está detrás de la heladera.',
    explanationEn:
      'Roberto advises shutting off the green valve behind the fridge ("cerrá la llave de paso verde que está detrás de la heladera") until the plumber comes at 8:30 a.m.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 45 segundos el problema en la cocina y el plan que acordaron el inquilino y el encargado.',
    oralSummaryPromptEn:
      'Summarize aloud for 45 seconds the kitchen leak problem and the plan agreed upon by the tenant and building manager.',
  },
  {
    id: 'list-p1-07',
    title: 'Anuncio a bordo del ferri hacia la isla',
    format: 'announcement',
    cefr: 'B1',
    dialect: 'es-419',
    topics: ['travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Buenas tardes a todos los pasajeros, les habla la tripulación del ferri Pacífico. Debido al viento cruzado cerca de la bahía, llegaremos con unos quince minutos de demora. Les recordamos que la cafetería de la cubierta superior permanecerá abierta hasta diez minutos antes del atraque. Por motivos de seguridad, pedimos a los conductores no bajar al garaje hasta que anunciemos que la rampa quedó asegurada.',
    translationEn:
      'Good afternoon to all passengers, this is the crew of the ferry Pacífico speaking. Due to crosswinds near the bay, we will arrive about fifteen minutes behind schedule. We remind you that the upper-deck café will stay open until ten minutes before docking. For safety reasons, we ask drivers not to go down to the vehicle deck until we announce that the ramp is secured.',
    shadowingSegmentsEs: [
      'Debido al viento cruzado cerca de la bahía',
      'llegaremos con unos quince minutos de demora',
      'la cafetería de la cubierta superior permanecerá abierta',
      'no bajar al garaje hasta que anunciemos que la rampa quedó asegurada',
    ],
    dictationTargetEs:
      'Debido al viento cruzado cerca de la bahía, llegaremos con unos quince minutos de demora.',
    comprehensionQuestionEs: '¿Cuándo pueden bajar los conductores a la cubierta donde están sus vehículos?',
    optionsEs: [
      'Solo después de que la tripulación anuncie que la rampa está asegurada.',
      'Quince minutos antes de entrar en la bahía principal.',
      'Apenas cierre la cafetería de la cubierta superior.',
      'En cualquier momento si viajan con equipaje pesado.',
    ],
    expectedAnswerEs: 'Solo después de que la tripulación anuncie que la rampa está asegurada.',
    explanationEn:
      'Drivers are instructed not to go down to the garage until the crew announces the ramp is secured ("hasta que anunciemos que la rampa quedó asegurada").',
    oralSummaryPromptEs:
      'Explica en voz alta en 30 a 45 segundos por qué se retrasa el ferri y qué reglas deben seguir los pasajeros.',
    oralSummaryPromptEn:
      'Explain aloud in 30 to 45 seconds why the ferry is delayed and what rules passengers must follow.',
  },
  {
    id: 'list-p1-08',
    title: 'Recado de la mensajería por un paquete sin entregar',
    format: 'voicemail',
    cefr: 'B1',
    dialect: 'es-MX',
    topics: ['urban_housing', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Hola, ¿qué tal? Te llamo de Envío Rápido porque intenté entregarte una caja hoy a las once, pero el interfón de tu edificio no sonaba. Bueno, tampoco me contestaste en el celular, así que dejé un aviso impreso debajo de la puerta principal. Tu paquete va a estar guardado en la sucursal de la colonia Roma hasta este viernes a las seis de la tarde. Acuérdate de llevar una identificación oficial y el número de guía que te mandamos por mensaje.',
    translationEn:
      'Hi, how’s it going? I am calling from Envío Rápido because I tried to deliver a box to you today at eleven, but your building’s intercom wasn’t ringing. Well, you didn’t answer your cell phone either, so I left a printed notice under the front door. Your package will be held at the Roma neighborhood branch until this Friday at six in the evening. Remember to bring an official ID and the tracking number we texted you.',
    shadowingSegmentsEs: [
      'intenté entregarte una caja hoy a las once',
      'el interfón de tu edificio no sonaba',
      'dejé un aviso impreso debajo de la puerta principal',
      'llevar una identificación oficial y el número de guía',
    ],
    dictationTargetEs:
      'Acuérdate de llevar una identificación oficial y el número de guía que te mandamos por mensaje.',
    comprehensionQuestionEs: '¿Por qué no pudo entregar el paquete el repartidor y hasta cuándo lo guardarán?',
    optionsEs: [
      'El interfón no sonaba ni hubo respuesta al celular; lo guardan hasta el viernes a las seis.',
      'La dirección estaba equivocada; lo devolverán hoy mismo al remitente.',
      'El paquete requería pago en efectivo; lo guardan hasta el lunes al mediodía.',
      'Nadie abrió el portón del garaje; volverán a pasar mañana a las once.',
    ],
    expectedAnswerEs:
      'El interfón no sonaba ni hubo respuesta al celular; lo guardan hasta el viernes a las seis.',
    explanationEn:
      'The courier explains the building intercom did not ring and the phone went unanswered, so the package is held at the Roma branch until Friday at 6:00 p.m.',
    oralSummaryPromptEs:
      'Resume en voz alta en 30 a 45 segundos qué ocurrió con tu entrega y qué necesitas llevar para recoger la caja.',
    oralSummaryPromptEn:
      'Summarize aloud in 30 to 45 seconds what happened with your delivery and what you need to bring to pick up the box.',
  },
  {
    id: 'list-p1-09',
    title: 'Experiencia al alquilar un auto eléctrico en carretera',
    format: 'monologue',
    cefr: 'B1',
    dialect: 'es-419',
    topics: ['automobiles', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'La verdad, al principio me daba un poco de nervios alquilar un auto eléctrico para cruzar la sierra el fin de semana. Sin embargo, el manejo silencioso en las subidas me encantó y ahorré bastante gasolina. Eso sí, aprendí una lección importante: nunca hay que esperar a bajar del veinte por ciento de batería en zonas rurales. Por suerte encontré un cargador rápido junto al peaje y en veinticinco minutos recuperé suficiente autonomía para llegar sin estrés.',
    translationEn:
      'Honestly, at first I was a little nervous about renting an electric car to cross the mountains over the weekend. However, I loved the quiet drive on the uphill climbs and saved quite a bit on gas. That said, I learned an important lesson: you should never wait until you drop below twenty percent battery in rural areas. Luckily I found a fast charger next to the toll booth and in twenty-five minutes recovered enough range to arrive stress-free.',
    shadowingSegmentsEs: [
      'al principio me daba un poco de nervios alquilar un auto eléctrico',
      'el manejo silencioso en las subidas me encantó',
      'nunca hay que esperar a bajar del veinte por ciento de batería',
      'en veinticinco minutos recuperé suficiente autonomía',
    ],
    dictationTargetEs:
      'Sin embargo, el manejo silencioso en las subidas me encantó y ahorré bastante gasolina.',
    comprehensionQuestionEs: '¿Qué lección práctica aprendió el conductor durante su viaje por carretera?',
    optionsEs: [
      'No dejar que la batería baje del veinte por ciento en zonas rurales.',
      'Evitar los cargadores rápidos cerca de los peajes por su alto costo.',
      'Usar autos eléctricos únicamente dentro de la ciudad y nunca en subidas.',
      'Reservar al menos dos horas completas para cada recarga en ruta.',
    ],
    expectedAnswerEs: 'No dejar que la batería baje del veinte por ciento en zonas rurales.',
    explanationEn:
      'The speaker explicitly highlights the lesson: "nunca hay que esperar a bajar del veinte por ciento de batería en zonas rurales."',
    oralSummaryPromptEs:
      'Cuenta en voz alta durante 45 segundos qué le gustó al conductor del auto eléctrico y qué precaución recomienda para viajar por carretera.',
    oralSummaryPromptEn:
      'Tell aloud for 45 seconds what the driver liked about the electric car and what precaution they recommend for road trips.',
  },
  {
    id: 'list-p1-10',
    title: 'Reclamación en recepción por una reserva de hotel',
    format: 'dialogue',
    cefr: 'B1',
    dialect: 'es-ES',
    topics: ['travel_daily', 'urban_housing'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Perdone, acabo de subir a la habitación doscientos cuatro y veo que da a la avenida principal, pero en mi reserva pedí una interior tranquila con dos camas. —A ver, déjeme comprobar el sistema un segundo. Pues tiene toda la razón, hubo un cruce al asignar la planta esta mañana. —Ya, es que madrugo muchísimo mañana por trabajo y con el tráfico no voy a pegar ojo. —No se preocupe, le paso ahora mismo a una superior en la cuarta planta que da al patio interior y le incluimos el desayuno sin coste adicional.',
    translationEn:
      '—Excuse me, I just went up to room 204 and I see it faces the main avenue, but in my reservation I requested a quiet interior room with two beds. —Let’s see, let me check the system a second. Well you are completely right, there was a mix-up assigning floors this morning. —Yeah, it’s just that I have to get up super early tomorrow for work and with the traffic I won’t sleep a wink. —Don’t worry, I am moving you right now to a superior room on the fourth floor facing the inner courtyard and we’ll include breakfast at no extra charge.',
    shadowingSegmentsEs: [
      'en mi reserva pedí una interior tranquila con dos camas',
      'hubo un cruce al asignar la planta esta mañana',
      'con el tráfico no voy a pegar ojo',
      'le incluimos el desayuno sin coste adicional',
    ],
    dictationTargetEs:
      'Pues tiene toda la razón, hubo un cruce al asignar la planta esta mañana.',
    comprehensionQuestionEs: '¿Cómo resuelve la recepción el error con la habitación del huésped?',
    optionsEs: [
      'Lo cambia a una habitación superior hacia el patio interior y le incluye el desayuno gratis.',
      'Le devuelve la mitad de la tarifa y le entrega tapones para los oídos.',
      'Le cambia la cama esa misma noche pero mantiene la misma planta.',
      'Le ofrece trasladarse a otro hotel cercano con desayuno incluido.',
    ],
    expectedAnswerEs:
      'Lo cambia a una habitación superior hacia el patio interior y le incluye el desayuno gratis.',
    explanationEn:
      'The receptionist upgrades the guest to a fourth-floor room facing the courtyard and adds complimentary breakfast ("le incluimos el desayuno sin coste adicional").',
    oralSummaryPromptEs:
      'Resume en voz alta en 45 segundos el problema del huésped y cómo lo solucionó el hotel.',
    oralSummaryPromptEn:
      'Summarize aloud in 45 seconds the guest’s issue and how the hotel resolved it.',
  },
  {
    id: 'list-p1-11',
    title: 'Llamada laboral para reagendar la reunión con el cliente',
    format: 'voicemail',
    cefr: 'B1',
    dialect: 'es-CO',
    topics: ['business_strategy', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Oye, Camilo, soy Laura, te dejo este audio rápido porque el cliente de Bogotá quedó atrapado en un trancón tremendo cerca del aeropuerto por el aguacero. Entonces no va a alcanzar a llegar a nuestra oficina a las dos, pero propuso conectarnos por videollamada a las cuatro y cuarto. Bueno, eso nos da un respiro para pulir la diapositiva de costos antes de presentarla. Apenas escuches esto, confírmame por chat si puedes entrar a esa hora o si paso el enlace a Paula.',
    translationEn:
      'Hey Camilo, it’s Laura, I’m leaving you this quick audio because the client from Bogotá got stuck in a huge traffic jam near the airport due to the downpour. So he won’t make it to our office at two, but he suggested hopping on a video call at 4:15. Well, that gives us some breathing room to polish the cost slide before presenting it. As soon as you hear this, confirm in chat whether you can join at that time or if I should send the link to Paula.',
    shadowingSegmentsEs: [
      'quedó atrapado en un trancón tremendo cerca del aeropuerto',
      'propuso conectarnos por videollamada a las cuatro y cuarto',
      'nos da un respiro para pulir la diapositiva de costos',
      'confírmame por chat si puedes entrar a esa hora',
    ],
    dictationTargetEs:
      'Bueno, eso nos da un respiro para pulir la diapositiva de costos antes de presentarla.',
    comprehensionQuestionEs: '¿Qué ventaja menciona Laura sobre mover la reunión a las cuatro y cuarto?',
    optionsEs: [
      'Les da tiempo adicional para mejorar la diapositiva de costos.',
      'Les permite cancelar la participación del cliente de Bogotá.',
      'Les ahorra el costo de reservar la sala de conferencias.',
      'Le da tiempo a Paula para viajar desde el aeropuerto.',
    ],
    expectedAnswerEs: 'Les da tiempo adicional para mejorar la diapositiva de costos.',
    explanationEn:
      'Laura notes the delay gives them breathing room to polish the cost slide ("pulir la diapositiva de costos") before presenting.',
    oralSummaryPromptEs:
      'Explica en voz alta en 30 a 45 segundos por qué cambió el formato de la reunión y qué espera Laura de Camilo.',
    oralSummaryPromptEn:
      'Explain aloud in 30 to 45 seconds why the meeting format changed and what Laura needs from Camilo.',
  },
  {
    id: 'list-p1-12',
    title: 'Aviso en el supermercado por corte breve de energía',
    format: 'announcement',
    cefr: 'B1',
    dialect: 'es-419',
    topics: ['urban_housing'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Estimados clientes, debido a una variación eléctrica en el barrio, nuestra tienda está operando temporalmente con el generador de respaldo. Para conservar la temperatura adecuada, les pedimos no abrir las puertas de los pasillos de congelados durante los próximos diez minutos. Además, las cajas de autopago solo están aceptando tarjetas mientras restablecemos el sistema de efectivo. Quienes deseen pagar en billetes pueden pasar directamente por las cajas uno y dos.',
    translationEn:
      'Dear customers, due to a power fluctuation in the neighborhood, our store is temporarily running on the backup generator. To maintain the proper temperature, we ask you not to open the doors in the frozen aisles for the next ten minutes. In addition, the self-checkout lanes are only accepting cards while we restore the cash system. Anyone wishing to pay with bills may go directly to registers one and two.',
    shadowingSegmentsEs: [
      'nuestra tienda está operando temporalmente con el generador de respaldo',
      'no abrir las puertas de los pasillos de congelados',
      'las cajas de autopago solo están aceptando tarjetas',
      'pueden pasar directamente por las cajas uno y dos',
    ],
    dictationTargetEs:
      'Quienes deseen pagar en billetes pueden pasar directamente por las cajas uno y dos.',
    comprehensionQuestionEs: '¿Qué debe hacer un cliente que quiere pagar en efectivo durante el corte?',
    optionsEs: [
      'Dirigirse directamente a las cajas uno y dos.',
      'Esperar diez minutos junto a las cajas de autopago.',
      'Pagar primero con tarjeta y pedir reembolso luego.',
      'Dejar los productos congelados en atención al cliente.',
    ],
    expectedAnswerEs: 'Dirigirse directamente a las cajas uno y dos.',
    explanationEn:
      'Self-checkout accepts cards only during the outage, so cash shoppers are directed to lanes one and two ("las cajas uno y dos").',
    oralSummaryPromptEs:
      'Resume en voz alta en 30 a 45 segundos las dos indicaciones prácticas que dio el supermercado durante el corte de luz.',
    oralSummaryPromptEn:
      'Summarize aloud in 30 to 45 seconds the two practical instructions the supermarket gave during the power outage.',
  },
  {
    id: 'list-p1-13',
    title: 'Revisión de llantas y alineación antes de un viaje',
    format: 'dialogue',
    cefr: 'B1',
    dialect: 'es-MX',
    topics: ['automobiles'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Oiga, maestro, siento que el volante vibra un poco cuando paso de noventa en la autopista. —A ver, fíjese aquí en la llanta delantera derecha. El borde interior está mucho más gastado que el resto. —¿Y eso quiere decir que ya tengo que comprar llantas nuevas antes del viaje del sábado? —Todavía no hace falta cambiarlas, pero sí urge rotarlas, balancearlas y hacer la alineación; en unos cuarenta y cinco minutos queda listo.',
    translationEn:
      '—Hey, mechanic, I feel the steering wheel vibrating a bit when I go over ninety on the highway. —Let’s see, look here at the right front tire. The inner edge is much more worn than the rest. —And does that mean I already have to buy new tires before Saturday’s trip? —You don’t need to replace them yet, but it’s urgent to rotate them, balance them, and do an alignment; it will be ready in about forty-five minutes.',
    shadowingSegmentsEs: [
      'siento que el volante vibra un poco cuando paso de noventa',
      'El borde interior está mucho más gastado que el resto.',
      'Todavía no hace falta cambiarlas',
      'en unos cuarenta y cinco minutos queda listo',
    ],
    dictationTargetEs:
      'El borde interior está mucho más gastado que el resto.',
    comprehensionQuestionEs: '¿Qué servicio recomienda el técnico para corregir la vibración del volante?',
    optionsEs: [
      'Rotar, balancear y alinear las llantas actuales.',
      'Reemplazar las cuatro llantas por un juego nuevo de inmediato.',
      'Cambiar el volante y revisar los amortiguadores traseros.',
      'Conducir por debajo de noventa kilómetros hasta el lunes.',
    ],
    expectedAnswerEs: 'Rotar, balancear y alinear las llantas actuales.',
    explanationEn:
      'The technician says new tires are not needed yet ("Todavía no hace falta cambiarlas"), but rotating, balancing, and aligning them is urgent.',
    oralSummaryPromptEs:
      'Explica en voz alta en 30 a 45 segundos qué síntoma tenía el coche y qué diagnóstico dio el mecánico.',
    oralSummaryPromptEn:
      'Explain aloud in 30 to 45 seconds what symptom the car had and what diagnosis the mechanic gave.',
  },
  {
    id: 'list-p1-14',
    title: 'Crónica de una mudanza en día de lluvia',
    format: 'monologue',
    cefr: 'B1',
    dialect: 'es-AR',
    topics: ['urban_housing'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Che, no sabés lo que fue mudarme ayer con esa tormenta que se largó justo al mediodía. Para colmo, cuando íbamos por la mitad del camión, se trabó el ascensor de carga y tuvimos que subir el escritorio por la escalera hasta el cuarto piso. Por suerte los vecinos del tercero nos prestaron unas lonas impermeables para los libros. Al final terminamos pasadas las once de la noche, agotados, pero al menos no se mojó nada importante.',
    translationEn:
      'Man, you wouldn’t believe what moving yesterday was like with that storm that broke right at noon. To top it off, when we were halfway through the truck, the freight elevator jammed and we had to carry the desk up the stairs to the fourth floor. Luckily the third-floor neighbors lent us waterproof tarps for the books. In the end we finished past eleven at night, exhausted, but at least nothing important got wet.',
    shadowingSegmentsEs: [
      'con esa tormenta que se largó justo al mediodía',
      'se trabó el ascensor de carga y tuvimos que subir el escritorio',
      'los vecinos del tercero nos prestaron unas lonas impermeables',
      'al menos no se mojó nada importante',
    ],
    dictationTargetEs:
      'Por suerte los vecinos del tercero nos prestaron unas lonas impermeables para los libros.',
    comprehensionQuestionEs: '¿Cómo ayudaron los vecinos durante la mudanza bajo la lluvia?',
    optionsEs: [
      'Prestaron lonas impermeables para proteger los libros de la lluvia.',
      'Repararon el ascensor de carga antes de que llegara el camión.',
      'Ayudaron a subir el escritorio hasta el cuarto piso por la escalera.',
      'Guardaron todas las cajas en su departamento hasta el día siguiente.',
    ],
    expectedAnswerEs: 'Prestaron lonas impermeables para proteger los libros de la lluvia.',
    explanationEn:
      'The speaker credits the third-floor neighbors with lending waterproof tarps ("lonas impermeables") to keep the books dry.',
    oralSummaryPromptEs:
      'Cuenta en voz alta en 45 segundos los contratiempos de la mudanza y cómo logró terminar el hablante.',
    oralSummaryPromptEn:
      'Recount aloud in 45 seconds the setbacks during the move and how the speaker managed to finish.',
  },
  {
    id: 'list-p1-15',
    title: 'Aviso del banco sobre una tarjeta retenida',
    format: 'voicemail',
    cefr: 'B1',
    dialect: 'es-419',
    topics: ['urban_housing', 'economics'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Buenas tardes, le llamamos del departamento de seguridad del Banco Andino respecto a su tarjeta de débito. Según nuestro registro, el cajero automático de la avenida Central la retuvo esta mañana tras tres intentos fallidos de clave. Por protocolo interno no podemos devolver el plástico retenido y ya lo cancelamos. Su tarjeta de reemplazo llegará a su domicilio en dos días hábiles, y mientras tanto puede retirar efectivo usando el código temporal en la aplicación.',
    translationEn:
      'Good afternoon, we are calling from the security department of Banco Andino regarding your debit card. According to our records, the ATM on Central Avenue retained it this morning after three failed PIN attempts. By internal policy we cannot return a retained card and we already canceled it. Your replacement card will arrive at your home in two business days, and meanwhile you can withdraw cash using the temporary code in the app.',
    shadowingSegmentsEs: [
      'la retuvo esta mañana tras tres intentos fallidos de clave',
      'Por protocolo interno no podemos devolver el plástico retenido',
      'Su tarjeta de reemplazo llegará a su domicilio en dos días hábiles',
      'puede retirar efectivo usando el código temporal en la aplicación',
    ],
    dictationTargetEs:
      'Por protocolo interno no podemos devolver el plástico retenido y ya lo cancelamos.',
    comprehensionQuestionEs: '¿Cómo puede sacar dinero el cliente mientras espera su nueva tarjeta?',
    optionsEs: [
      'Generando un código temporal en la aplicación del banco.',
      'Recogiendo la tarjeta retenida en la sucursal de la avenida Central.',
      'Solicitando un adelanto en cualquier tienda asociada.',
      'Esperando dos días hábiles porque la cuenta quedó bloqueada.',
    ],
    expectedAnswerEs: 'Generando un código temporal en la aplicación del banco.',
    explanationEn:
      'The message explains that while waiting two business days for the replacement, the customer can withdraw cash using the temporary code in the app.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 45 segundos por qué el cajero retuvo la tarjeta y qué soluciones ofrece el banco.',
    oralSummaryPromptEn:
      'Summarize aloud for 45 seconds why the ATM kept the card and what solutions the bank offers.',
  },
  {
    id: 'list-p1-16',
    title: 'Negociación de renovación del contrato de alquiler',
    format: 'dialogue',
    cefr: 'B2',
    dialect: 'es-419',
    topics: ['urban_housing', 'economics'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Mira, Javier, para renovar un año más había pensado en un ajuste del nueve por ciento porque los gastos del edificio subieron bastante. —Entiendo que todo se encareció, Marta, pero fíjate que los departamentos similares en esta cuadra se están cerrando en menos, y además seguimos esperando la reparación de la calefacción del dormitorio. —Bueno, en eso tienes razón, el técnico me quedó mal dos veces el mes pasado. —Entonces cerremos en un cinco por ciento si arreglan la calefacción este mes y lo dejamos por escrito.',
    translationEn:
      '—Look, Javier, to renew for another year I had been thinking of a nine percent adjustment because building expenses went up quite a bit. —I understand everything got more expensive, Marta, but notice that similar apartments on this block are leasing for less, and besides we are still waiting on the bedroom heater repair. —Well, you have a point there, the technician flaked on me twice last month. —Then let’s settle on five percent if you fix the heater this month and we put it in writing.',
    shadowingSegmentsEs: [
      'había pensado en un ajuste del nueve por ciento',
      'los departamentos similares en esta cuadra se están cerrando en menos',
      'el técnico me quedó mal dos veces el mes pasado',
      'si arreglan la calefacción este mes y lo dejamos por escrito',
    ],
    dictationTargetEs:
      'Bueno, en eso tienes razón, el técnico me quedó mal dos veces el mes pasado.',
    comprehensionQuestionEs: '¿Qué contrapropuesta hace el inquilino frente al aumento del nueve por ciento?',
    optionsEs: [
      'Aceptar un cinco por ciento con el compromiso escrito de reparar la calefacción este mes.',
      'Mantener el alquiler congelado hasta que bajen los gastos del edificio.',
      'Firmar por dos años al nueve por ciento si incluyen estacionamiento.',
      'Pagar la reparación del técnico y descontarla del primer mes.',
    ],
    expectedAnswerEs:
      'Aceptar un cinco por ciento con el compromiso escrito de reparar la calefacción este mes.',
    explanationEn:
      'Javier counters with a 5% increase contingent on putting the bedroom heater repair in writing this month.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 45 a 60 segundos los argumentos de ambas partes y el acuerdo que propone Javier.',
    oralSummaryPromptEn:
      'Summarize aloud for 45 to 60 seconds both sides’ arguments and the deal Javier proposes.',
  },
  {
    id: 'list-p1-17',
    title: 'Diagnóstico detallado de la transmisión automática',
    format: 'voicemail',
    cefr: 'B2',
    dialect: 'es-MX',
    topics: ['automobiles'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Qué tal, ingeniero, le habla Marco desde el taller especializado; fíjese que ya corrimos el escáner completo a su camioneta y le tengo buenas noticias. Aunque el tirón en tercera parecía falla grave de la caja, el código de error apunta únicamente a un sensor de presión defectuoso y al aceite ya degradado. O sea, no hace falta bajar ni reconstruir la transmisión, así que ahorra bastante. Si me autoriza hoy, pido el sensor original para que llegue el jueves temprano y hagamos prueba de ruta por la tarde.',
    translationEn:
      'How are you doing, sir, this is Marco calling from the specialty shop; look, we already ran the full diagnostic scan on your SUV and I have good news. Even though the jerk in third gear looked like a major gearbox failure, the error code points solely to a faulty pressure sensor and degraded fluid. In other words, we don’t need to drop or rebuild the transmission, so you save quite a lot. If you authorize me today, I’ll order the OEM sensor so it arrives early Thursday and we can run a road test in the afternoon.',
    shadowingSegmentsEs: [
      'ya corrimos el escáner completo a su camioneta',
      'el código de error apunta únicamente a un sensor de presión defectuoso',
      'no hace falta bajar ni reconstruir la transmisión',
      'hagamos prueba de ruta por la tarde',
    ],
    dictationTargetEs:
      'O sea, no hace falta bajar ni reconstruir la transmisión, así que ahorra bastante.',
    comprehensionQuestionEs: '¿Por qué resulta mucho más económica la reparación de lo previsto al inicio?',
    optionsEs: [
      'Porque el fallo proviene de un sensor de presión y del aceite, no de toda la transmisión.',
      'Porque el taller consiguió una caja de cambios usada con descuento.',
      'Porque la garantía de fábrica cubre la reconstrucción completa de la caja.',
      'Porque el escáner no detectó ningún código de error durante la prueba.',
    ],
    expectedAnswerEs:
      'Porque el fallo proviene de un sensor de presión y del aceite, no de toda la transmisión.',
    explanationEn:
      'Marco explains the scan isolated a faulty pressure sensor and degraded oil, avoiding a full transmission rebuild.',
    oralSummaryPromptEs:
      'Explica en voz alta en 45 segundos qué temía el cliente, qué reveló el escáner y cuál es el cronograma para el jueves.',
    oralSummaryPromptEn:
      'Explain aloud in 45 seconds what the owner feared, what the scan revealed, and what the schedule is for Thursday.',
  },
  {
    id: 'list-p1-18',
    title: 'Preparación antes de una llamada difícil con proveedores',
    format: 'monologue',
    cefr: 'B2',
    dialect: 'es-419',
    topics: ['business_strategy', 'travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'A ver, antes de llamar a los proveedores tengo que ordenar bien mis números. La congestión en el puerto nos retrasó el contenedor seis días y, si esperamos la carga completa, nos quedamos sin cajas justo en el lanzamiento regional. Entonces mi prioridad no es discutir culpas, sino negociar un envío aéreo parcial con el treinta por ciento del lote para cubrir las primeras dos semanas. Claro, si pretenden pasarnos todo el sobrecosto del flete, tendré que pedir al menos dividirlo a medias para no romper el presupuesto trimestral.',
    translationEn:
      'Let’s see, before calling the suppliers I need to get my numbers straight. Port congestion delayed our container by six days, and if we wait for the full shipment, we will run out of boxes right at the regional launch. So my priority isn’t arguing over blame, but negotiating a partial air shipment of thirty percent of the batch to cover the first two weeks. Of course, if they try to pass the entire freight surcharge onto us, I will have to ask to split it at least fifty-fifty so we don’t blow the quarterly budget.',
    shadowingSegmentsEs: [
      'antes de llamar a los proveedores tengo que ordenar bien mis números',
      'La congestión en el puerto nos retrasó el contenedor seis días',
      'negociar un envío aéreo parcial con el treinta por ciento del lote',
      'pedir al menos dividirlo a medias para no romper el presupuesto trimestral',
    ],
    dictationTargetEs:
      'A ver, antes de llamar a los proveedores tengo que ordenar bien mis números.',
    comprehensionQuestionEs: '¿Cuál es el objetivo principal del hablante en la llamada con el proveedor?',
    optionsEs: [
      'Conseguir un envío aéreo parcial del treinta por ciento sin asumir todo el sobrecosto.',
      'Exigir una penalización contractual por la demora en el puerto.',
      'Cancelar el pedido actual y contratar un proveedor local de emergencia.',
      'Postergar el lanzamiento regional durante dos semanas completas.',
    ],
    expectedAnswerEs:
      'Conseguir un envío aéreo parcial del treinta por ciento sin asumir todo el sobrecosto.',
    explanationEn:
      'The operations lead wants to avoid finger-pointing and instead secure 30% of the batch by air while splitting any extra freight cost to stay within quarterly budget.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 45 a 60 segundos la estrategia de negociación que prepara el responsable de operaciones.',
    oralSummaryPromptEn:
      'Summarize aloud for 45 to 60 seconds the negotiation strategy the operations lead is preparing.',
  },
  {
    id: 'list-p1-19',
    title: 'Comunicado por desvío de vuelo debido a niebla intensa',
    format: 'announcement',
    cefr: 'B2',
    dialect: 'es-AR',
    topics: ['travel_daily'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Atención, señores pasajeros del servicio quinientos doce hacia Mendoza: les pedimos un minuto de atención para actualizar el estado del vuelo. Debido a un banco de niebla muy cerrado en el aeropuerto de destino, la aeronave debió desviarse preventivamente a Córdoba para reabastecerse y aguardar mejor visibilidad. Quienes tengan conexiones internacionales esta noche pueden acercarse desde ahora al mostrador siete para retirar vales de cena y verificar su reubicación automática. Volveremos a dar un parte oficial a las seis y cuarenta por estos mismos altavoces.',
    translationEn:
      'Attention, passengers of flight 512 to Mendoza: we ask for a moment of your attention to update the flight status. Due to a very dense fog bank at the destination airport, the aircraft had to divert precautionarily to Córdoba to refuel and wait for better visibility. Those with international connections tonight may head right now to counter seven to pick up dinner vouchers and verify their automatic rebooking. We will give another official update at 6:40 over these same loudspeakers.',
    shadowingSegmentsEs: [
      'Debido a un banco de niebla muy cerrado en el aeropuerto de destino',
      'la aeronave debió desviarse preventivamente a Córdoba',
      'acercarse desde ahora al mostrador siete para retirar vales de cena',
      'Volveremos a dar un parte oficial a las seis y cuarenta',
    ],
    dictationTargetEs:
      'Volveremos a dar un parte oficial a las seis y cuarenta por estos mismos altavoces.',
    comprehensionQuestionEs: '¿A quiénes se dirige la indicación de acudir al mostrador siete?',
    optionsEs: [
      'A los pasajeros que tienen conexiones internacionales esa noche.',
      'A todos los pasajeros que desean bajar su equipaje en Córdoba.',
      'A quienes prefieren viajar en autobús directo hacia Mendoza.',
      'A los viajeros que aún no han impreso su tarjeta de embarque.',
    ],
    expectedAnswerEs: 'A los pasajeros que tienen conexiones internacionales esa noche.',
    explanationEn:
      'The announcement invites passengers with tonight’s international connections to counter 7 for meal vouchers and rebooking verification.',
    oralSummaryPromptEs:
      'Explica en voz alta durante 45 segundos por qué se desvió el avión, qué asistencia se ofrece y cuándo habrá nueva información.',
    oralSummaryPromptEn:
      'Explain aloud for 45 seconds why the plane diverted, what assistance is offered, and when the next update will come.',
  },
  {
    id: 'list-p1-20',
    title: 'Llamada de coordinación tras una caída del servidor interno',
    format: 'dialogue',
    cefr: 'B2',
    dialect: 'es-CO',
    topics: ['business_strategy', 'technology_ai'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Oye, Andrés, ya respiramos un poco más tranquilos, pero necesito saber si se perdió algún pedido durante el apagón del nodo principal. —Tranquila, Sofía. La réplica de la base de datos asumió el tráfico en cuatro minutos. Verificamos que todas las transacciones quedaron registradas sin errores. —Qué alivio, de verdad; entonces les escribo ya mismo a los clientes corporativos para avisar que el servicio volvió a la normalidad. —Sí, dale, y mañana a las nueve nos reunimos para revisar el informe técnico y ajustar las alertas automáticas.',
    translationEn:
      '—Hey Andrés, we can breathe a bit easier now, but I need to know whether any orders were lost during the primary node outage. —Don’t worry, Sofía. The database replica took over traffic in four minutes. We verified that every transaction was recorded without errors. —What a relief, honestly; then I’ll write to our corporate clients right away to let them know service is back to normal. —Yes, go ahead, and tomorrow at nine we’ll meet to review the technical report and tune the automated alerts.',
    shadowingSegmentsEs: [
      'necesito saber si se perdió algún pedido durante el apagón',
      'La réplica de la base de datos asumió el tráfico en cuatro minutos.',
      'todas las transacciones quedaron registradas sin errores',
      'revisar el informe técnico y ajustar las alertas automáticas',
    ],
    dictationTargetEs:
      'La réplica de la base de datos asumió el tráfico en cuatro minutos.',
    comprehensionQuestionEs: '¿Qué confirma Andrés sobre el impacto de la caída del servidor?',
    optionsEs: [
      'Que no se perdió ninguna transacción porque la réplica tomó el control en cuatro minutos.',
      'Que se perdieron cuatro minutos de pedidos corporativos y habrá que reprocesarlos.',
      'Que el servidor principal seguirá apagado hasta la reunión de mañana a las nueve.',
      'Que las alertas automáticas impidieron que los clientes notaran el corte.',
    ],
    expectedAnswerEs:
      'Que no se perdió ninguna transacción porque la réplica tomó el control en cuatro minutos.',
    explanationEn:
      'Andrés confirms the database replica picked up traffic in four minutes and all transactions were safely logged.',
    oralSummaryPromptEs:
      'Resume en voz alta en 45 segundos cómo se contuvo la falla técnica y cuáles son los próximos pasos del equipo.',
    oralSummaryPromptEn:
      'Summarize aloud in 45 seconds how the technical outage was contained and what the team’s next steps are.',
  },
  {
    id: 'list-p1-21',
    title: 'Opinión vecinal sobre la peatonalización del centro',
    format: 'monologue',
    cefr: 'B2',
    dialect: 'es-ES',
    topics: ['urban_housing'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Pues mira, cuando el ayuntamiento cerró nuestra calle al tráfico hace seis meses, muchos comerciantes temían perder clientela de inmediato. Sin embargo, la realidad ha sido mucho más matizada: el ruido bajó una barbaridad, las terrazas se llenan cada tarde y las familias vuelven a pasear sin sobresaltos. Ahora bien, tampoco todo es perfecto, porque las furgonetas de reparto ahora se concentran en las calles laterales antes de las diez y montan unos atascos tremendos. O sea, yo no volvería atrás, pero sí hace falta ordenar mejor la carga y descarga.',
    translationEn:
      'Well look, when the city council closed our street to traffic six months ago, many shopkeepers feared losing customers right away. However, reality has been much more nuanced: noise dropped dramatically, outdoor cafés fill up every afternoon, and families stroll around again without worrying about cars. Now, not everything is perfect either, because delivery vans now pile into the side streets before ten o’clock and cause terrible jams. In short, I wouldn’t go back, but loading and unloading definitely needs better organization.',
    shadowingSegmentsEs: [
      'muchos comerciantes temían perder clientela de inmediato',
      'el ruido bajó una barbaridad, las terrazas se llenan cada tarde',
      'las furgonetas de reparto ahora se concentran en las calles laterales',
      'hace falta ordenar mejor la carga y descarga',
    ],
    dictationTargetEs:
      'O sea, yo no volvería atrás, pero sí hace falta ordenar mejor la carga y descarga.',
    comprehensionQuestionEs: '¿Cuál es el efecto secundario negativo que señala la vecina tras peatonalizar la calle?',
    optionsEs: [
      'Las furgonetas de reparto provocan atascos en las calles laterales antes de las diez.',
      'Las cafeterías perdieron clientes porque ya no hay aparcamiento cercano.',
      'El ruido nocturno aumentó más que cuando pasaban los coches.',
      'El ayuntamiento anunció que reabrirá la calle al tráfico en seis meses.',
    ],
    expectedAnswerEs:
      'Las furgonetas de reparto provocan atascos en las calles laterales antes de las diez.',
    explanationEn:
      'While praising quieter streets and busier cafés, the speaker notes delivery vans now crowd side streets before 10:00 a.m.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 45 a 60 segundos las ventajas y el problema pendiente de la peatonalización descrita.',
    oralSummaryPromptEn:
      'Summarize aloud for 45 to 60 seconds the benefits and the remaining drawback of the pedestrianization described.',
  },
  {
    id: 'list-p1-22',
    title: 'Llamada de la aseguradora tras un golpe en el estacionamiento',
    format: 'voicemail',
    cefr: 'B2',
    dialect: 'es-419',
    topics: ['automobiles', 'economics'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Buenas tardes, señor Delgado, le habla Camila Ríos de Seguros Horizonte para darle seguimiento a su siniestro del martes. Ya revisamos el video del estacionamiento y usted no tendrá que pagar el deducible. Como el otro conductor reconoció su responsabilidad por escrito, solo falta que suba al portal la cotización firmada de hojalatería y pintura. Apenas recibamos ese archivo, en cuarenta y ocho horas hábiles le confirmamos la fecha de ingreso del vehículo.',
    translationEn:
      'Good afternoon, Mr. Delgado, this is Camila Ríos from Seguros Horizonte following up on your claim from Tuesday. We already reviewed the parking lot video and you will not have to pay the deductible. Since the other driver acknowledged responsibility in writing, all that remains is for you to upload the signed bodywork and paint estimate to the portal. As soon as we receive that file, within forty-eight business hours we will confirm the vehicle drop-off date.',
    shadowingSegmentsEs: [
      'Ya revisamos el video del estacionamiento',
      'usted no tendrá que pagar el deducible',
      'suba al portal la cotización firmada de hojalatería y pintura',
      'en cuarenta y ocho horas hábiles le confirmamos la fecha de ingreso',
    ],
    dictationTargetEs:
      'Ya revisamos el video del estacionamiento y usted no tendrá que pagar el deducible.',
    comprehensionQuestionEs: '¿Qué paso debe completar el señor Delgado para que la aseguradora libere el pago?',
    optionsEs: [
      'Subir al portal la cotización firmada de hojalatería y pintura.',
      'Presentar una denuncia policial adicional en cuarenta y ocho horas.',
      'Pagar primero el deducible y solicitar luego un reembolso.',
      'Entregar una copia del video de seguridad en la oficina central.',
    ],
    expectedAnswerEs: 'Subir al portal la cotización firmada de hojalatería y pintura.',
    explanationEn:
      'Because fault is already established, the only pending requirement is uploading the signed bodywork and paint quote ("la cotización firmada de hojalatería y pintura") to the portal.',
    oralSummaryPromptEs:
      'Explica en voz alta en 45 segundos la decisión de la aseguradora y qué trámite queda pendiente.',
    oralSummaryPromptEn:
      'Explain aloud in 45 seconds the insurer’s decision and what step remains pending.',
  },
  {
    id: 'list-p1-23',
    title: 'Revisión rápida antes de presentar el presupuesto anual',
    format: 'dialogue',
    cefr: 'B2',
    dialect: 'es-419',
    topics: ['business_strategy', 'economics'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Oye, Valeria, estuve repasando tus gráficos y el relato convence, pero el comité financiero seguro va a cuestionar la retención proyectada para el tercer trimestre. —¿Te parece que quedamos demasiado optimistas con el crecimiento de renovaciones? —Un poco sí. Todavía no medimos el impacto de la nueva tarifa en cuentas medianas. —Buen punto; entonces agrego una lámina con un escenario conservador para demostrar que igual mantenemos flujo de caja positivo.',
    translationEn:
      '—Hey Valeria, I was reviewing your charts and the narrative is convincing, but the finance committee is definitely going to question the projected retention for Q3. —Do you think we were too optimistic about renewal growth? —A little bit, yes. We still haven’t measured the impact of the new pricing on mid-sized accounts. —Good point; then I’ll add a slide with a conservative scenario to show we still maintain positive cash flow.',
    shadowingSegmentsEs: [
      'el comité financiero seguro va a cuestionar la retención proyectada',
      'Todavía no medimos el impacto de la nueva tarifa en cuentas medianas.',
      'agrego una lámina con un escenario conservador',
      'demostrar que igual mantenemos flujo de caja positivo',
    ],
    dictationTargetEs:
      'Todavía no medimos el impacto de la nueva tarifa en cuentas medianas.',
    comprehensionQuestionEs: '¿Por qué decide Valeria añadir una lámina con un escenario conservador?',
    optionsEs: [
      'Para probar que el flujo de caja sigue positivo aun si las renovaciones bajan tras la nueva tarifa.',
      'Porque el comité financiero pidió eliminar las proyecciones del tercer trimestre.',
      'Para justificar una reducción inmediata en las tarifas de cuentas medianas.',
      'Porque descubrieron un error aritmético en los gráficos originales.',
    ],
    expectedAnswerEs:
      'Para probar que el flujo de caja sigue positivo aun si las renovaciones bajan tras la nueva tarifa.',
    explanationEn:
      'Because the new pricing’s effect on mid-sized accounts is not yet measured, Valeria adds a conservative scenario to prove cash flow stays positive.',
    oralSummaryPromptEs:
      'Resume en voz alta en 45 segundos la observación que recibió Valeria y cómo va a fortalecer su presentación.',
    oralSummaryPromptEn:
      'Summarize aloud in 45 seconds the feedback Valeria received and how she will strengthen her presentation.',
  },
  {
    id: 'list-p1-24',
    title: 'Intervención vecinal en audiencia pública de zonificación',
    format: 'monologue',
    cefr: 'C1',
    dialect: 'es-419',
    topics: ['urban_housing', 'history_politics'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      'Buenas noches al concejo; hablo en nombre de la asociación de residentes del corredor sur, y quiero aclarar de entrada que no nos oponemos a densificar cerca del metro. De hecho, celebramos que se habiliten edificios de altura media con comercio en planta baja para aliviar la escasez de vivienda asequible. Lo que sí objetamos es que el borrador elimine las franjas de suelo permeable. Sin financiar antes una ampliación del drenaje pluvial, cada aguacero de octubre volverá a anegar los sótanos y el costo recaerá sobre las mismas familias que dicen proteger.',
    translationEn:
      'Good evening to the council; I speak on behalf of the south corridor residents’ association, and I want to make clear up front that we do not oppose increasing density near the metro. In fact, we welcome permitting mid-rise buildings with ground-floor retail to ease the shortage of affordable housing. What we do object to is that the draft eliminates permeable-soil buffers. Without first funding a stormwater drainage expansion, every October downpour will flood basements again and the cost will fall on the very families you claim to protect.',
    shadowingSegmentsEs: [
      'quiero aclarar de entrada que no nos oponemos a densificar cerca del metro',
      'aliviar la escasez de vivienda asequible',
      'el borrador elimine las franjas de suelo permeable',
      'Sin financiar antes una ampliación del drenaje pluvial',
    ],
    dictationTargetEs:
      'Lo que sí objetamos es que el borrador elimine las franjas de suelo permeable.',
    comprehensionQuestionEs: '¿Cuál es la postura exacta de la asociación de residentes frente al proyecto de zonificación?',
    optionsEs: [
      'Apoya la densidad media cerca del metro, pero rechaza quitar suelo permeable sin ampliar el drenaje.',
      'Rechaza cualquier construcción nueva de vivienda en todo el corredor sur.',
      'Exige que todos los edificios nuevos tengan estacionamiento subterráneo obligatorio.',
      'Pide posponer el debate hasta que baje el costo del transporte público.',
    ],
    expectedAnswerEs:
      'Apoya la densidad media cerca del metro, pero rechaza quitar suelo permeable sin ampliar el drenaje.',
    explanationEn:
      'The speaker explicitly backs mid-rise mixed-use housing near transit, while objecting to removing permeable buffers before upgrading stormwater drainage.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 50 a 60 segundos el matiz central del discurso vecinal y el riesgo concreto que advierte.',
    oralSummaryPromptEn:
      'Summarize aloud for 50 to 60 seconds the central nuance of the civic speech and the concrete risk it warns against.',
  },
  {
    id: 'list-p1-25',
    title: 'Negociación de flota corporativa híbrida con el concesionario',
    format: 'dialogue',
    cefr: 'C1',
    dialect: 'es-AR',
    topics: ['business_strategy', 'automobiles'],
    provenance: 'curated_original',
    provenanceNote: PROVENANCE_NOTE,
    scriptEs:
      '—Mirá, Federico, el precio unitario por las dieciocho unidades híbridas ya está cerca de nuestro techo. El directorio no firmará sin una cláusula de valor residual garantizado. —Entiendo la cautela, Elena; el mercado de usados híbridos todavía fluctúa, así que podemos garantizar un cincuenta y ocho por ciento a treinta y seis meses siempre que el kilometraje no supere los cien mil kilómetros. —Eso es razonable si, además, fijamos un tope anual de mantenimiento preventivo e incluimos el crédito de instalación para seis cargadores en nuestro depósito. —Dejame validar lo de los cargadores con finanzas hoy mismo; si cerramos la orden antes del viernes, creo que llegamos a un entendimiento.',
    translationEn:
      '—Look, Federico, the unit price for the eighteen hybrid vehicles is already close to our ceiling. The board will not sign without a guaranteed residual value clause. —I understand the caution, Elena; the used hybrid market still fluctuates, so we can guarantee fifty-eight percent at thirty-six months provided mileage does not exceed one hundred thousand kilometers. —That is reasonable if, in addition, we cap annual preventive maintenance and include the installation credit for six chargers at our depot. —Let me clear the chargers with finance today; if we lock in the order before Friday, I think we can reach an agreement.',
    shadowingSegmentsEs: [
      'El directorio no firmará sin una cláusula de valor residual garantizado.',
      'podemos garantizar un cincuenta y ocho por ciento a treinta y seis meses',
      'fijamos un tope anual de mantenimiento preventivo',
      'si cerramos la orden antes del viernes, creo que llegamos a un entendimiento',
    ],
    dictationTargetEs:
      'El directorio no firmará sin una cláusula de valor residual garantizado.',
    comprehensionQuestionEs: '¿Bajo qué condición acepta el concesionario garantizar el cincuenta y ocho por ciento del valor residual?',
    optionsEs: [
      'Siempre que cada vehículo no supere los cien mil kilómetros en treinta y seis meses.',
      'Siempre que la empresa compre al menos veinticinco unidades antes del viernes.',
      'Solo si la empresa renuncia al crédito para los seis cargadores del depósito.',
      'Únicamente si todo el mantenimiento se paga sin tope anual.',
    ],
    expectedAnswerEs:
      'Siempre que cada vehículo no supere los cien mil kilómetros en treinta y seis meses.',
    explanationEn:
      'Federico agrees to a 58% residual value guarantee at 36 months on the condition that mileage stays under 100,000 kilometers.',
    oralSummaryPromptEs:
      'Resume en voz alta durante 50 a 60 segundos las tres condiciones clave que negocian Elena y Federico para comprar la flota híbrida.',
    oralSummaryPromptEn:
      'Summarize aloud for 50 to 60 seconds the three key terms Elena and Federico negotiate for purchasing the hybrid fleet.',
  },
];
