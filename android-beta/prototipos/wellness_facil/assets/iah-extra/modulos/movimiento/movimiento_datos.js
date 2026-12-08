/* IAH · Movimiento · datos: posturas, ejercicios y cursos de yoga y pilates (solo colchoneta)
   Fuente única: el módulo lo lee en el navegador y qa/movimiento/catalogo.js lo exporta al tomo «movimiento_cursos».
   Posturas:  f = figura (movimiento_figuras.js) · ci = ciclo [figura, fase in|ex|sos, segundos, texto, espejo] · lado = se hace a ambos lados
              en = cómo entrar (se dice en la transición) · al = alineación y sensaciones · ojo = cuidado · tags = para las adaptaciones · alt = reemplazo
   Sesión:    seq = [[clave, n, opciones]]  n = segundos (sostener; por lado si lado) o repeticiones (si la postura tiene ciclo)
   Ritmo de respiración por defecto [inhala, exhala] en segundos: sesión.ritmo o curso.ritmo. */
(function () {
  "use strict";
  var P = {
    /* ================= LLEGAR, RESPIRAR, CERRAR ================= */
    llegada_sentada: { n: "Llegar", f: "sentado", t: "ambos", en: ["Siéntate cómoda, con la espalda larga y los hombros suaves.", "Si la espalda reclama, siéntate sobre un cojín o en una silla."],
      al: ["Deja que el aire entre y salga por la nariz, sin forzar nada.", "Siente el apoyo de tu cuerpo en el suelo.", "Llegas aquí, a este momento, sin apuro.", "Suelta la mandíbula y la frente."] },
    llegada_tumbada: { n: "Llegar al suelo", f: "supino_rod", t: "ambos", tags: ["supino"], alt: "llegada_sentada", en: ["Túmbate boca arriba con las rodillas dobladas y los pies apoyados.", "Brazos sueltos a los lados, palmas hacia donde te acomode."],
      al: ["Deja que el suelo te reciba.", "La respiración va sola; solo obsérvala.", "Nota dónde hay tensión, sin querer cambiarla todavía."] },
    llegada_silla: { n: "Llegar a la silla", f: "silla_sent", t: "ambos", en: ["Siéntate en la mitad delantera de la silla, pies firmes en el suelo.", "Manos sobre los muslos."],
      al: ["Crece desde la coronilla, sin endurecer.", "Siente los dos huesitos de apoyo de la pelvis.", "Respira tres veces más lento que hace un minuto."] },
    llegada_pie: { n: "Llegar de pie", f: "tadasana", t: "ambos", en: ["De pie, pies al ancho de las caderas.", "Brazos sueltos."], al: ["Siente el peso repartido entre talones y dedos.", "Deja que la respiración se haga más lenta.", "Estás aquí."] },
    respiracion_vientre: { n: "Respiración en el vientre", f: "sentado_resp", t: "ambos", guia: true, ritmo: [4, 6],
      en: ["Una mano en el vientre y otra en el pecho."],
      al: ["Inhala y siente cómo el vientre se infla bajo tu mano.", "Exhala largo, más largo que la inhalación.", "Que la mano del pecho casi no se mueva.", "Si la mente se va, vuelve a la mano del vientre."] },
    respiracion_larga: { n: "Exhalación larga", f: "sentado_resp", t: "ambos", guia: true, ritmo: [4, 7],
      en: ["Quédate sentada; una mano en el vientre."],
      al: ["Inhala por la nariz contando hasta cuatro.", "Exhala despacio, como soplando una vela sin apagarla.", "La exhalación larga le dice al cuerpo que está a salvo.", "Si te mareas, vuelve a respirar normal."] },
    respiracion_costal: { n: "Respiración costal", f: "supino_rod", t: "pilates", guia: true, ritmo: [4, 5], tags: ["supino"], alt: "respiracion_costal_s",
      en: ["Boca arriba, rodillas dobladas, pies al ancho de las caderas.", "Lleva las manos a los costados de las costillas."],
      al: ["Inhala por la nariz y siente cómo las costillas se abren hacia los lados y hacia atrás, como un acordeón.", "Exhala por la boca: las costillas se cierran y el ombligo se hunde suave hacia la columna.", "Los hombros quedan lejos de las orejas.", "El vientre se mueve poco; la respiración vive en las costillas."] },
    respiracion_costal_s: { n: "Respiración costal sentada", f: "sentado_resp", t: "pilates", guia: true, ritmo: [4, 5],
      en: ["Siéntate alta y lleva las manos a los costados de las costillas."],
      al: ["Inhala abriendo las costillas hacia los lados y la espalda.", "Exhala cerrándolas, el ombligo suave hacia adentro.", "Hombros tranquilos, cuello largo."] },
    neutra_impronta: { n: "Pelvis neutra e impronta", f: "supino_rod", t: "pilates", tags: ["supino"], alt: "respiracion_costal_s",
      ci: [["supino_rod", "in", 4, "Inhala en pelvis neutra: el pubis y las crestas de la cadera en un mismo plano."], ["impronta", "ex", 5, "Exhala, hunde el ombligo y apoya suave la espalda baja: eso es la impronta."], ["impronta", "in", 4, "Inhala, suelta de nuevo a neutra."], ["supino_rod", "ex", 4, "Exhala, quédate en neutra, con la pequeña curva natural."]],
      en: ["Boca arriba, rodillas dobladas, manos en la pelvis formando un triángulo."],
      al: ["En neutra hay un pequeño espacio bajo la espalda baja.", "La impronta es suave: no aprietes los glúteos."] },
    centro_activo: { n: "Encender el centro", f: "impronta", t: "pilates", tags: ["supino"], alt: "respiracion_costal_s",
      ci: [["supino_rod", "in", 4, "Inhala preparando, costillas anchas."], ["impronta", "ex", 5, "Exhala hundiendo el ombligo, como si cerraras un cierre de abajo hacia arriba."]],
      en: ["Boca arriba, rodillas dobladas.", "Imagina un cinturón suave alrededor de la cintura."],
      al: ["Es un treinta por ciento de esfuerzo, no un cien.", "El suelo pélvico acompaña, sin apretar fuerte.", "Si se te tensa el cuello, empieza de nuevo más suave."] },
    cierre_sentado: { n: "Cierre", f: "sentado", t: "ambos", en: ["Vuelve a sentarte cómoda.", "Manos en las rodillas o en el corazón."],
      al: ["Nota cómo está tu cuerpo ahora.", "Agradécele, aunque sea un poquito.", "Lleva esta calma contigo al resto del día."] },
    savasana: { n: "Descanso final", sa: "Śavāsana", f: "savasana", t: "ambos", tags: ["supino"], alt: "descanso_lado",
      en: ["Túmbate boca arriba, piernas largas, brazos sueltos, palmas hacia arriba.", "Si la espalda baja molesta, pon un cojín bajo las rodillas."],
      al: ["Deja que el suelo te sostenga entera.", "Suelta la mandíbula, la frente, los ojos.", "No hay nada que hacer ahora.", "Solo respira y descansa."] },
    descanso_lado: { n: "Descanso de lado", f: "lado", t: "ambos", en: ["Túmbate de lado, con la cabeza sobre el brazo o un cojín.", "Un cojín entre las rodillas ayuda mucho."],
      al: ["Deja que el peso se entregue al suelo.", "Suelta los hombros y la cara.", "Respira lento, sin hacer nada más."] },
    descanso_ninos: { n: "Pausa", f: "nino", t: "ambos", tags: ["rodillas"], alt: "descanso_supino", en: ["Descansa en la postura del niño, o sentada si lo prefieres."], al: ["Recupera el aliento.", "Nada que demostrar."] },
    descanso_supino: { n: "Pausa boca arriba", f: "supino_rod", t: "ambos", tags: ["supino"], alt: "descanso_lado", en: ["Descansa boca arriba con las rodillas dobladas."], al: ["Deja que el corazón se calme.", "Siente lo que trabajaste."] },

    /* ================= DE PIE ================= */
    tadasana: { n: "Montaña", sa: "Tāḍāsana", f: "tadasana", t: "yoga", en: ["Ponte de pie, pies al ancho de las caderas, paralelos.", "Brazos sueltos a los lados."],
      al: ["Reparte el peso entre talones y dedos.", "Rodillas suaves, sin bloquearlas.", "Alarga la coronilla hacia el cielo y deja caer los hombros.", "Imagina la columna como un hilo de luz que sube."] },
    brazos_flujo: { n: "Brazos al cielo", f: "brazos_arriba", t: "yoga", ci: [["brazos_arriba", "in", 4, "Inhala, sube los brazos."], ["tadasana", "ex", 5, "Exhala, bájalos despacio."]],
      en: ["De pie, en montaña."], al: ["Los hombros bajan aunque los brazos suban.", "Mueve el cuerpo al ritmo de tu aire, no al revés."] },
    lateral_pie: { n: "Media luna de pie", f: "lateral_pie", t: "yoga", lado: true, en: ["Sube los brazos y toma una muñeca con la otra mano."],
      al: ["Inclínate hacia un lado, alargando el costado contrario.", "Pies firmes y caderas quietas.", "Respira hacia las costillas que se abren."] },
    flexion: { n: "Flexión adelante", sa: "Uttānāsana", f: "flexion", t: "yoga", tags: ["cabeza_abajo", "flexion"], alt: "media_flexion",
      en: ["Desde la cadera, baja el pecho hacia los muslos.", "Dobla las rodillas todo lo que necesites."],
      al: ["Deja colgar la cabeza, sin tensión en el cuello.", "Puedes tomarte los codos y mecerte suave.", "Siente un estiramiento amable detrás de las piernas."],
      ojo: "Si tienes glaucoma o presión alta, o te mareas, quédate en media flexión con las manos en los muslos. Para subir, hazlo despacio." },
    media_flexion: { n: "Media flexión", sa: "Ardha Uttānāsana", f: "media_flexion", t: "yoga", en: ["Manos en las espinillas o en los muslos.", "Espalda larga, como una mesa."],
      al: ["Empuja el suelo con los pies.", "El cuello sigue la línea de la espalda.", "Rodillas suaves si las necesitas."] },
    saludo_medio: { n: "Medio saludo al sol", f: "brazos_arriba", t: "yoga", tags: ["cabeza_abajo", "flexion"], alt: "brazos_flujo",
      ci: [["brazos_arriba", "in", 4, "Inhala, brazos arriba."], ["flexion", "ex", 5, "Exhala, dobla hacia adelante."], ["media_flexion", "in", 4, "Inhala, espalda larga."], ["flexion", "ex", 4, "Exhala, suelta."], ["brazos_arriba", "in", 5, "Inhala, sube con la espalda larga."], ["namaste", "ex", 4, "Exhala, manos al corazón."]],
      en: ["De pie, en montaña, manos al corazón."], al: ["Rodillas dobladas al bajar y al subir: cuidan tu espalda.", "Sube despacio para no marearte."] },
    saludo_suave: { max: [2, 3, 4], n: "Saludo al sol suave", f: "namaste", t: "yoga", tags: ["cabeza_abajo", "flexion", "carga_munecas", "rodillas"], alt: "brazos_flujo",
      ci: [["namaste", "ex", 4, "Exhala, manos al corazón."], ["brazos_arriba", "in", 4, "Inhala, brazos al cielo."], ["flexion", "ex", 5, "Exhala, dobla hacia adelante con las rodillas suaves."],
        ["estocada_manos", "in", 5, "Inhala, lleva el pie derecho atrás."], ["mesa", "ex", 4, "Exhala, rodillas al suelo, mesa."], ["cobra", "in", 5, "Inhala, baja y abre el pecho en cobra baja."],
        ["nino", "ex", 5, "Exhala, cadera a los talones."], ["perro_abajo", "in", 5, "Inhala, eleva la cadera."], ["perro_abajo", "ex", 5, "Exhala, perro boca abajo."],
        ["estocada_manos", "in", 5, "Inhala, el pie derecho adelante, entre las manos."], ["flexion", "ex", 5, "Exhala, junta los pies y suelta hacia adelante."],
        ["brazos_arriba", "in", 5, "Inhala, sube despacio, brazos al cielo."], ["namaste", "ex", 4, "Exhala, manos al corazón."]],
      en: ["De pie, al comienzo de tu colchoneta."], al: ["Cada movimiento dura una respiración.", "La próxima vuelta, el otro pie."] },
    saludo_sol: { max: [2, 3, 5], n: "Saludo al sol", sa: "Sūrya Namaskār", f: "namaste", t: "yoga", tags: ["cabeza_abajo", "flexion", "carga_munecas", "extension"], alt: "saludo_medio",
      ci: [["namaste", "ex", 3, "Exhala, manos al corazón."], ["brazos_arriba", "in", 4, "Inhala, brazos arriba."], ["flexion", "ex", 4, "Exhala, flexión adelante."], ["media_flexion", "in", 3, "Inhala, media flexión."],
        ["plancha", "ex", 4, "Exhala, pies atrás a plancha y baja, con las rodillas si quieres."], ["chaturanga", "ex", 2, ""], ["perro_arriba", "in", 4, "Inhala, abre el pecho: cobra o perro arriba."],
        ["perro_abajo", "ex", 5, "Exhala, perro boca abajo."], ["perro_abajo", "sos", 8, "Quédate aquí, dos respiraciones."], ["media_flexion", "in", 4, "Inhala, pies hacia las manos, media flexión."],
        ["flexion", "ex", 4, "Exhala, suelta."], ["brazos_arriba", "in", 4, "Inhala, sube con los brazos al cielo."], ["namaste", "ex", 3, "Exhala, manos al corazón."]],
      en: ["De pie, en montaña, al comienzo de la colchoneta."], al: ["Bajar con las rodillas en el suelo es igual de valioso.", "Si pierdes el ritmo, espera en perro y vuelve a entrar."] },
    estocada_baja: { n: "Estocada baja", sa: "Añjaneyāsana", f: "estocada_baja", alt: "guerrero1", t: "yoga", lado: true, tags: ["rodillas"],
      en: ["Desde la mesa, lleva un pie adelante, entre las manos.", "Apoya la rodilla de atrás; si molesta, pon una manta debajo."],
      al: ["Rodilla de adelante sobre el tobillo, no más allá.", "Sube el pecho y lleva las manos a los muslos o al cielo.", "Baja la cadera suave y siente el frente de la pierna de atrás."] },
    estocada_manos: { n: "Estocada con manos al suelo", f: "estocada_manos", alt: "guerrero1", t: "yoga", lado: true, tags: ["rodillas"], en: ["Desde la mesa, lleva un pie entre las manos y apoya la rodilla de atrás."],
      al: ["Las manos pueden ir sobre bloques o libros.", "Deja que la cadera se hunda despacio.", "Hombros suaves, mirada al suelo adelante."] },
    guerrero1: { n: "Guerrero I", sa: "Vīrabhadrāsana I", f: "guerrero1", t: "yoga", lado: true, en: ["Da un paso largo hacia atrás.", "Pie de atrás girado un poco hacia afuera, talón en el suelo."],
      al: ["Dobla la rodilla de adelante sobre el tobillo.", "Caderas hacia adelante, tanto como puedan.", "Brazos arriba, hombros lejos de las orejas.", "Siente la fuerza de las piernas y la ligereza de los brazos."] },
    guerrero2: { n: "Guerrero II", sa: "Vīrabhadrāsana II", f: "guerrero2", t: "yoga", lado: true, en: ["Abre las piernas, más anchas que los hombros.", "Gira el pie de adelante hacia afuera y el de atrás un poquito hacia adentro."],
      al: ["Dobla la rodilla de adelante; que mire al dedo chico del pie.", "Brazos abiertos a la altura de los hombros, largos como rayos.", "Mira por encima de la mano de adelante.", "Torso al centro, sin inclinarte."] },
    triangulo: { n: "Triángulo", sa: "Trikoṇāsana", f: "triangulo", t: "yoga", lado: true, en: ["Piernas abiertas y rectas, pie de adelante hacia afuera.", "Estira el brazo de adelante y alarga el torso en esa dirección."],
      al: ["Baja la mano a la espinilla o a un bloque; no hace falta tocar el suelo.", "El otro brazo sube hacia el cielo.", "Abre el pecho, como si estuvieras entre dos vidrios.", "Si el cuello molesta, mira al frente o al suelo."] },
    arbol: { n: "Árbol", sa: "Vṛkṣāsana", f: "arbol", t: "yoga", lado: true, tags: ["equilibrio"],
      en: ["Pasa el peso a una pierna.", "Apoya la planta del otro pie en el tobillo, la pantorrilla o el muslo; nunca sobre la rodilla."],
      al: ["Fija la mirada en un punto quieto.", "Manos al pecho o al cielo, como ramas.", "Si te balanceas, está bien: los árboles también se mueven."], ojo: "Si te cuesta el equilibrio, apoya una mano en la pared o en una silla." },
    silla_pose: { n: "Silla", sa: "Utkaṭāsana", f: "silla_pose", t: "yoga", en: ["Pies al ancho de las caderas.", "Dobla las rodillas como si te sentaras en una silla invisible."],
      al: ["Peso en los talones; puedes ver los dedos de tus pies.", "Brazos arriba o manos al pecho.", "El ombligo suave hacia adentro, sin apretar la espalda baja."] },
    cuadriceps: { n: "Estiramiento de cuádriceps", f: "cuadriceps", t: "ambos", lado: true, tags: ["equilibrio"], en: ["De pie, cerca de una pared o una silla.", "Dobla una rodilla y toma el empeine con la mano."],
      al: ["Rodillas juntas, la de atrás apuntando al suelo.", "Mete un poquito la pelvis para sentir el frente del muslo.", "Si no alcanzas el pie, usa una toalla o apóyalo en una silla detrás."] },
    pantorrilla: { n: "Pantorrilla en la pared", f: "pantorrilla", t: "ambos", lado: true, en: ["Manos en la pared, un pie adelante y otro atrás.", "Talón de atrás en el suelo."],
      al: ["Pierna de atrás larga; dobla la de adelante.", "Inclínate hacia la pared hasta sentir la pantorrilla.", "Luego dobla un poco la rodilla de atrás para llegar más abajo."] },
    isquios: { n: "Isquiotibiales de pie", f: "isquios", t: "ambos", lado: true, en: ["Lleva un talón un pasito adelante, dedos hacia arriba.", "Dobla la rodilla de atrás y lleva la cadera hacia atrás."],
      al: ["Espalda larga, manos en los muslos.", "Siente detrás de la pierna de adelante, sin rebotar."] },

    /* ================= CUATRO APOYOS Y BOCA ABAJO ================= */
    mesa: { n: "Mesa", f: "mesa", alt: "silla_gato_vaca", t: "ambos", tags: ["rodillas", "carga_munecas"], en: ["Manos bajo los hombros, rodillas bajo las caderas."], al: ["Espalda larga y cuello largo.", "Empuja el suelo con las manos.", "Reparte el peso entre manos y rodillas."] },
    gato_vaca: { n: "Gato y vaca", f: "mesa", t: "yoga", tags: ["rodillas", "carga_munecas", "flexion"], alt: "mesa_ola",
      ci: [["vaca", "in", 4, "Inhala, ombligo hacia el suelo, mirada adelante."], ["gato", "ex", 5, "Exhala, redondea la espalda, mentón al pecho."]],
      en: ["En cuatro apoyos: manos bajo los hombros, rodillas bajo las caderas."], al: ["Mueve la columna como una ola, vértebra a vértebra.", "El movimiento nace en la pelvis."],
      ojo: "Si te duelen las muñecas, apóyate en los puños o en los antebrazos." },
    mesa_ola: { n: "Vaca suave", f: "mesa", alt: "silla_gato_vaca", t: "yoga", tags: ["rodillas", "carga_munecas"], ci: [["vaca", "in", 4, "Inhala, abre el pecho suave."], ["mesa", "ex", 5, "Exhala, vuelve a la espalda larga."]],
      en: ["En cuatro apoyos, espalda larga."], al: ["Sin redondear: solo de neutra a una vaca amable."] },
    pajaro_perro: { n: "Pájaro-perro", f: "pajaro_perro", alt: "bicho_muerto", t: "ambos", tags: ["rodillas", "carga_munecas"],
      ci: [["mesa", "in", 3, "Inhala preparando."], ["pajaro_perro", "ex", 4, "Exhala, estira un brazo adelante y la pierna contraria atrás."], ["mesa", "in", 3, "Inhala, vuelve."], ["pajaro_perro~", "ex", 4, "Exhala, el otro lado."]],
      en: ["En cuatro apoyos, espalda larga."], al: ["Imagina un vaso de agua sobre la espalda baja: que no se derrame.", "Alarga más de lo que subes."] },
    nino: { n: "Postura del niño", sa: "Bālāsana", f: "nino", t: "ambos", tags: ["rodillas"], alt: "rodillas_pecho",
      en: ["Desde la mesa, lleva la cadera a los talones.", "Brazos largos adelante o a los lados del cuerpo."],
      al: ["Apoya la frente en el suelo o en un cojín.", "Abre las rodillas si necesitas espacio para el vientre.", "Respira hacia la espalda: siente cómo se ensancha."], ojo: "Si te molestan las rodillas, pon una manta entre los muslos y las pantorrillas." },
    perro_abajo: { n: "Perro boca abajo", sa: "Adho Mukha Śvānāsana", f: "perro_abajo", t: "yoga", tags: ["cabeza_abajo", "carga_munecas"], alt: "media_flexion",
      en: ["Desde la mesa, mete los dedos de los pies y eleva la cadera."],
      al: ["Rodillas dobladas al comienzo; lo importante es una espalda larga.", "Empuja el suelo y aleja el pecho de las manos.", "Talones hacia el suelo, sin necesidad de llegar.", "Cabeza suelta entre los brazos."],
      ojo: "Con glaucoma o presión alta, hazlo con las manos en una silla o en la pared." },
    plancha: { n: "Plancha", f: "plancha", t: "ambos", tags: ["carga_munecas", "core_intenso"], alt: "plancha_rod",
      en: ["Desde la mesa, estira las piernas atrás."], al: ["Una línea larga de los talones a la coronilla.", "Ombligo suave hacia adentro, glúteos activos.", "Si cuesta, baja las rodillas: sigue siendo plancha."] },
    plancha_rod: { n: "Plancha con rodillas", f: "plancha_rod", alt: "plancha_ante", t: "ambos", tags: ["carga_munecas", "rodillas"], en: ["Desde la mesa, camina las manos un poco adelante y baja la cadera."],
      al: ["Línea larga de las rodillas a la coronilla.", "Empuja el suelo; que el pecho no se hunda."] },
    plancha_ante: { n: "Plancha en antebrazos", f: "plancha_ante", t: "pilates", tags: ["core_intenso"], alt: "plancha_rod", en: ["Codos bajo los hombros, antebrazos paralelos.", "Estira las piernas atrás, una por una."],
      al: ["Ombligo hacia la columna, sin hundir la espalda baja.", "Si tiembla la espalda, baja las rodillas.", "Respira; no aguantes el aire."] },
    cobra: { n: "Cobra baja", sa: "Bhujaṅgāsana", f: "cobra", t: "yoga", tags: ["prono", "extension"], alt: "esfinge",
      en: ["Boca abajo, manos bajo los hombros, codos pegados al cuerpo."],
      al: ["Inhala y despega el pecho, poco a poco.", "Empuja el pubis contra el suelo y alarga la espalda baja.", "La fuerza viene de la espalda, no de los brazos."], ojo: "Si molesta la espalda baja, sube menos o quédate en esfinge." },
    esfinge: { n: "Esfinge", f: "esfinge", t: "ambos", tags: ["prono"], alt: "mesa", en: ["Boca abajo, codos bajo los hombros, antebrazos paralelos."],
      al: ["Deja que el vientre descanse en el suelo.", "Alarga el cuello y suaviza la mirada.", "Si sientes presión en la espalda baja, aleja un poco los codos."] },
    cobra_flujo: { n: "Cobra que respira", f: "cobra", t: "yoga", tags: ["prono", "extension"], alt: "mesa_ola",
      ci: [["boca_abajo", "ex", 4, "Exhala, frente al suelo."], ["cobra", "in", 4, "Inhala, despega el pecho."]], en: ["Boca abajo, manos bajo los hombros."], al: ["Sube solo hasta donde no duela.", "Codos cerca del cuerpo."] },

    /* ================= SENTADA ================= */
    sentado_cuello: { n: "Cuello lateral", f: "sentado_cuello", t: "ambos", lado: true, en: ["Siéntate alta y deja caer una oreja hacia el hombro."],
      al: ["El hombro contrario baja hacia el suelo.", "No empujes la cabeza: el peso basta.", "Respira hacia el costado del cuello."], ojo: "Si sientes hormigueo en el brazo, sal despacio de la postura." },
    sentado_lat: { n: "Flexión lateral sentada", f: "sentado_lat", t: "ambos", lado: true, en: ["Sentada, apoya una mano en el suelo al costado.", "Sube el otro brazo y arquéalo por encima de la cabeza."],
      al: ["Alarga el costado que se abre.", "Los dos glúteos siguen en el suelo.", "Respira hacia las costillas de arriba."] },
    sentado_giro: { n: "Giro sentado suave", f: "sentado_giro", t: "yoga", lado: true, tags: ["giro"], alt: "sentado_lat",
      en: ["Sentada, inhala y crece.", "Exhala y gira desde la cintura, una mano en la rodilla contraria."],
      al: ["Primero crece, después gira.", "Gira sin forzar con el brazo.", "La cabeza acompaña al final."], ojo: "Con osteoporosis, evita los giros profundos: hazlo muy pequeño o cámbialo por la flexión lateral." },
    sentado_brazos: { n: "Brazos y hombros", f: "sentado", t: "ambos", ci: [["sentado_arriba", "in", 4, "Inhala, brazos al cielo."], ["sentado", "ex", 5, "Exhala, bájalos como alas."]],
      en: ["Sentada, espalda larga."], al: ["Hombros lejos de las orejas.", "Que el movimiento siga a la respiración."] },
    pinza: { n: "Pinza sentada", sa: "Paścimottānāsana", f: "pinza", t: "yoga", tags: ["flexion"], alt: "dandasana",
      en: ["Sentada con las piernas largas al frente.", "Inhala y crece; exhala y bisagra desde la cadera."],
      al: ["Lleva las manos a las piernas, donde lleguen.", "Dobla las rodillas si tira mucho detrás.", "Más largo que profundo: el pecho hacia los pies, no la frente a las rodillas."] },
    dandasana: { n: "Bastón sentado", sa: "Daṇḍāsana", f: "dandasana", t: "ambos", en: ["Sentada, piernas largas al frente, manos junto a la cadera."], al: ["Empuja el suelo con las manos y crece.", "Pies flexionados, dedos hacia ti.", "Si la espalda se redondea, siéntate sobre un cojín."] },
    mariposa: { n: "Mariposa", sa: "Baddha Koṇāsana", f: "mariposa", t: "yoga", en: ["Junta las plantas de los pies y deja caer las rodillas a los lados."],
      al: ["Si las rodillas quedan altas, pon cojines debajo.", "Espalda larga; si quieres, inclínate un poco adelante.", "Que la cadera se abra sola, con el tiempo."] },
    sirena: { n: "Sirena", f: "sirena", t: "pilates", lado: true, en: ["Siéntate con las piernas dobladas hacia un lado.", "Apoya una mano en el suelo y sube el otro brazo."],
      al: ["Inhala y crece; exhala y arquéate hacia la mano del suelo.", "Costillas abiertas, como una vela al viento.", "Los dos isquiones buscan el suelo."] },

    /* ================= BOCA ARRIBA ================= */
    rodillas_pecho: { n: "Rodillas al pecho", sa: "Apānāsana", f: "rodillas_pecho", t: "ambos", tags: ["supino"], alt: "descanso_lado", en: ["Boca arriba, abraza las rodillas hacia el pecho."],
      al: ["Puedes mecerte suave de lado a lado.", "La espalda baja se ensancha en el suelo.", "Con cada exhalación, acércalas un poquito."] },
    giro_supino: { n: "Giro reclinado", f: "giro_supino", t: "ambos", lado: true, tags: ["supino"], alt: "sentado_lat",
      en: ["Boca arriba, rodillas dobladas, brazos abiertos en cruz.", "Deja caer las dos rodillas hacia un lado."],
      al: ["Los hombros siguen en el suelo; si una se eleva, sube menos las rodillas.", "Pon un cojín bajo las rodillas si quedan en el aire.", "Es un giro suave: deja que la gravedad haga el trabajo."] },
    puente: { n: "Puente", sa: "Setu Bandha", f: "puente", t: "yoga", tags: ["supino"], alt: "silla_pose",
      en: ["Boca arriba, rodillas dobladas, pies al ancho de las caderas, cerca de los glúteos.", "Empuja los pies y eleva la cadera."],
      al: ["Rodillas paralelas, apuntando adelante.", "El peso en los hombros, no en el cuello: no gires la cabeza.", "Abre el pecho hacia el mentón."], ojo: "Si sientes el cuello, baja un poco la cadera." },
    piernas_pared: { n: "Piernas en la pared", sa: "Viparīta Karaṇī", f: "piernas_pared", t: "ambos", tags: ["invertida", "supino"], alt: "descanso_lado",
      en: ["Siéntate de lado junto a una pared y gira para subir las piernas.", "La espalda descansa en el suelo, la cadera cerca de la pared."],
      al: ["Rodillas suaves; si quieres, deja caer las piernas en mariposa.", "Brazos abiertos, palmas hacia arriba.", "Siente cómo las piernas se vacían y descansan."], ojo: "Si tienes glaucoma, pon una manta bajo la cabeza o hazla sin pared, con las piernas sobre una silla." },
    feliz_bebe: { n: "Bebé feliz", sa: "Ānanda Bālāsana", f: "feliz_bebe", t: "yoga", tags: ["supino"], alt: "rodillas_pecho", en: ["Boca arriba, lleva las rodillas hacia las axilas.", "Toma los pies por fuera, o las pantorrillas."],
      al: ["Plantas mirando al techo.", "La espalda baja y el sacro descansan.", "Mécete si te hace bien."] },
    mariposa_rec: { n: "Mariposa reclinada", sa: "Supta Baddha Koṇāsana", f: "mariposa_rec", t: "yoga", tags: ["supino"], alt: "mariposa",
      en: ["Boca arriba, junta las plantas de los pies y deja abrir las rodillas.", "Cojines bajo los muslos si tiran."], al: ["Una mano en el vientre, otra en el corazón.", "Nada que abrir a la fuerza.", "Deja que la cadera se ablande con cada exhalación."] },

    /* ================= PILATES · BOCA ARRIBA ================= */
    puente_pilates: { n: "Puente articulado", f: "puente", t: "pilates", tags: ["supino"], alt: "sentadillas",
      ci: [["supino_rod", "in", 3, "Inhala preparando."], ["puente", "ex", 5, "Exhala, hunde el ombligo y despega la columna, vértebra a vértebra."], ["puente", "in", 3, "Inhala arriba, una línea de los hombros a las rodillas."], ["supino_rod", "ex", 5, "Exhala, baja vértebra a vértebra, hasta el sacro."]],
      en: ["Boca arriba, rodillas dobladas, pies paralelos al ancho de las caderas."], al: ["Empieza con una impronta suave y sigue como un collar de perlas.", "No subas tanto que se arquee la espalda baja."] },
    mesa_supina: { n: "Piernas en mesa", f: "mesa_supina", t: "pilates", tags: ["supino"], alt: "pajaro_perro",
      ci: [["supino_rod", "in", 3, "Inhala preparando."], ["toque_pie", "ex", 4, "Exhala hundiendo el ombligo, sube una pierna a mesa."], ["mesa_supina", "ex", 4, "Exhala otra vez, sube la otra."], ["toque_pie", "in", 3, "Inhala, baja una."], ["supino_rod", "ex", 4, "Exhala, baja la otra."]],
      en: ["Boca arriba, rodillas dobladas, columna en neutra o en impronta suave."], al: ["Rodillas sobre la cadera y espinillas paralelas al suelo.", "La pelvis no se mueve: es el centro el que sostiene."] },
    toque_pie: { n: "Toques de pie", f: "mesa_supina", t: "pilates", tags: ["supino"], alt: "pajaro_perro",
      ci: [["mesa_supina", "in", 3, "Inhala, piernas en mesa."], ["toque_pie", "ex", 3, "Exhala, baja un pie a tocar el suelo sin que se mueva la pelvis."], ["mesa_supina", "in", 3, "Inhala, vuelve."], ["toque_pie~", "ex", 3, "Exhala, la otra pierna."]],
      en: ["Boca arriba, piernas en mesa, espalda en impronta suave."], al: ["La rodilla mantiene su ángulo; se mueve desde la cadera.", "Si la espalda se despega, baja menos."] },
    bicho_muerto: { n: "Bicho muerto", f: "bicho_muerto", t: "pilates", tags: ["supino"], alt: "pajaro_perro",
      ci: [["bicho_muerto", "in", 3, "Inhala, brazos al techo y piernas en mesa."], ["bicho_ext", "ex", 4, "Exhala, alarga un brazo atrás y la pierna contraria."], ["bicho_muerto", "in", 3, "Inhala, vuelve al centro."], ["bicho_ext~", "ex", 4, "Exhala, el otro lado."]],
      en: ["Boca arriba, piernas en mesa y brazos hacia el techo."], al: ["Las costillas quedan pesadas en el suelo.", "Llega solo hasta donde la espalda se mantiene quieta."] },
    curl: { max: [5, 6, 8], n: "Elevación de cabeza y hombros", f: "curl", t: "pilates", tags: ["supino", "flexion", "cuello"], alt: "centro_activo",
      ci: [["supino_rod", "in", 3, "Inhala preparando."], ["curl", "ex", 4, "Exhala, asiente con la cabeza y eleva los hombros; costillas hacia la pelvis."], ["curl", "in", 3, "Inhala, quédate arriba."], ["supino_rod", "ex", 4, "Exhala, baja despacio."]],
      en: ["Boca arriba, rodillas dobladas.", "Si quieres, entrelaza las manos detrás de la cabeza para sostenerla."],
      al: ["Deja el espacio de un puño entre el mentón y el pecho.", "La mirada va a las rodillas.", "Sube con el abdomen, no con el cuello."], ojo: "Si te duele el cuello, deja la cabeza en el suelo y trabaja solo la respiración y el centro." },
    cien: { max: [5, 6, 10], n: "El cien", sa: "The Hundred", f: "cien", t: "pilates", tags: ["supino", "flexion", "cuello", "core_intenso"], alt: "cien_suave", pulso: true,
      ci: [["cien", "in", 5, "Inhala en cinco tiempos, bombeando los brazos: uno, dos, tres, cuatro, cinco."], ["cien", "ex", 5, "Exhala en cinco: uno, dos, tres, cuatro, cinco."]],
      en: ["Boca arriba, piernas en mesa.", "Eleva cabeza y hombros y estira los brazos junto al cuerpo, un poco sobre el suelo."],
      al: ["Brazos que bombean cortito y firme, desde los hombros.", "Ombligo hacia la columna durante toda la serie.", "Si se cansa el cuello, apoya la cabeza y sigue con los brazos."], ojo: "Con osteoporosis, dolor de cuello o diástasis, hazlo con la cabeza apoyada." },
    cien_suave: { n: "El cien con la cabeza apoyada", f: "mesa_supina", t: "pilates", tags: ["supino"], alt: "respiracion_costal_s", pulso: true,
      ci: [["mesa_supina", "in", 5, "Inhala en cinco, bombeando los brazos."], ["mesa_supina", "ex", 5, "Exhala en cinco."]],
      en: ["Boca arriba, cabeza apoyada, piernas en mesa o pies en el suelo."], al: ["Los brazos bombean cerca del suelo.", "El centro sostiene; el cuello descansa."] },
    una_pierna: { max: [6, 8, 10], n: "Estiramiento de una pierna", f: "una_pierna", t: "pilates", tags: ["supino", "flexion", "cuello", "core_intenso"], alt: "toque_pie",
      ci: [["una_pierna", "in", 2.5, "Inhala, cambia."], ["una_pierna_b", "in", 2.5, "Cambia."], ["una_pierna", "ex", 2.5, "Exhala, cambia."], ["una_pierna_b", "ex", 2.5, "Cambia."]],
      en: ["Boca arriba, eleva cabeza y hombros.", "Una rodilla al pecho y la otra pierna larga en diagonal."],
      al: ["Mano de afuera al tobillo, mano de adentro a la rodilla.", "La pierna larga, más alta si se arquea la espalda.", "El tronco quieto; solo cambian las piernas."] },
    doble_pierna: { max: [5, 8, 10], n: "Estiramiento de dos piernas", f: "doble_cerrada", t: "pilates", tags: ["supino", "flexion", "cuello", "core_intenso"], alt: "bicho_muerto",
      ci: [["doble_cerrada", "ex", 3, "Exhala, abrázate las espinillas."], ["doble_abierta", "in", 4, "Inhala, estira brazos y piernas lejos."], ["doble_cerrada", "ex", 4, "Exhala, círculo de brazos y vuelve al centro."]],
      en: ["Boca arriba, eleva cabeza y hombros y abraza las rodillas."], al: ["Al estirar, que la espalda baja siga pegada al suelo.", "Piernas más altas si cuesta."] },
    circulo_pierna: { n: "Círculos de una pierna", f: "circulo_pierna", t: "pilates", lado: true, tags: ["supino"], alt: "lado_pierna",
      ci: [["circulo_pierna", "in", 2.5, "Inhala, dibuja medio círculo hacia afuera."], ["circulo_b", "ex", 2.5, "Exhala, ciérralo hacia el centro."]],
      en: ["Boca arriba, una pierna hacia el techo y la otra larga en el suelo, o doblada."],
      al: ["Círculos del tamaño de un plato, no de una pizza.", "La pelvis no se mueve.", "Dobla la rodilla de arriba si tiran los isquios."] },
    puente_marcha: { n: "Puente con marcha", f: "puente", t: "pilates", tags: ["supino"], alt: "sentadillas",
      ci: [["puente", "in", 3, "Inhala arriba, en puente."], ["puente_pierna", "ex", 3, "Exhala, despega un pie sin que caiga la cadera."], ["puente", "in", 3, "Inhala, apóyalo."], ["puente_pierna~", "ex", 3, "Exhala, el otro."]],
      en: ["Sube a puente: rodillas dobladas, pies paralelos."], al: ["Las dos caderas a la misma altura.", "Pasos pequeños; la estabilidad manda."] },
    puente_una: { max: [4, 6, 8], n: "Puente a una pierna", f: "puente_pierna", t: "pilates", lado: true, tags: ["supino"], alt: "sentadillas",
      ci: [["supino_rod", "in", 3, "Inhala, estira una pierna larga."], ["puente_pierna", "ex", 4, "Exhala, empuja el otro pie y sube la cadera."], ["supino_rod", "in", 3, "Inhala, baja."]],
      en: ["Boca arriba, un pie apoyado y la otra pierna larga hacia el techo o en diagonal."], al: ["Empuja con el talón del pie apoyado.", "Que la cadera no se incline."] },

    /* ================= PILATES · SENTADA ================= */
    rodada_atras: { max: [4, 6, 8], n: "Rodada hacia atrás", f: "sentado_rod", t: "pilates", tags: ["flexion"], alt: "sentadillas",
      ci: [["sentado_rod", "in", 3, "Inhala, siéntate alta."], ["c_curva", "ex", 4, "Exhala, hunde el ombligo y rueda atrás en curva de C."], ["c_curva", "in", 3, "Inhala, quédate."], ["sentado_rod", "ex", 4, "Exhala, vuelve arriba, vértebra a vértebra."]],
      en: ["Sentada, rodillas dobladas y pies en el suelo, manos detrás de los muslos."], al: ["Es la espalda baja la que se redondea, no los hombros.", "Rueda solo hasta donde puedas volver con control."] },
    spine_stretch: { max: [4, 5, 6], n: "Estiramiento de columna", f: "dandasana", t: "pilates", tags: ["flexion"], alt: "dandasana",
      ci: [["dandasana", "in", 3, "Inhala, siéntate alta."], ["spine_stretch", "ex", 5, "Exhala, enrolla hacia adelante desde la cabeza, como una ola."], ["dandasana", "in", 4, "Inhala, apila la columna de vuelta."]],
      en: ["Sentada, piernas largas un poco más abiertas que la cadera.", "Brazos al frente, a la altura de los hombros."], al: ["Imagina que te curvas sobre una pelota grande.", "Isquiones firmes en el suelo."] },
    teaser_prep: { max: [3, 4, 6], n: "Preparación del teaser", f: "teaser_prep", t: "pilates", tags: ["flexion", "core_intenso"], alt: "plancha_rod",
      ci: [["sentado_rod", "in", 3, "Inhala, crece."], ["teaser_prep", "ex", 5, "Exhala, inclínate atrás y eleva las espinillas."], ["teaser_prep", "in", 3, "Inhala, abre el pecho."], ["sentado_rod", "ex", 4, "Exhala, vuelve con control."]],
      en: ["Sentada, rodillas dobladas, manos detrás de los muslos."], al: ["Los pies pueden quedar en el suelo al principio.", "El pecho abierto, sin colapsar."] },

    /* ================= PILATES · BOCA ABAJO Y CUATRO APOYOS ================= */
    cisne_prep: { max: [4, 6, 8], n: "Preparación del cisne", f: "boca_abajo", t: "pilates", tags: ["prono", "extension"], alt: "pajaro_perro",
      ci: [["boca_abajo", "ex", 3, "Exhala, ombligo suave hacia adentro."], ["cisne", "in", 4, "Inhala, alarga y despega el pecho; mirada al suelo."], ["cisne", "ex", 3, "Exhala, quédate largo."], ["boca_abajo", "in", 3, "Inhala, baja despacio."]],
      en: ["Boca abajo, manos junto a los hombros, piernas largas."], al: ["Alarga antes de subir: la coronilla busca la pared de enfrente.", "Los hombros se deslizan hacia la espalda."] },
    patada_prona: { n: "Patada de una pierna", f: "esfinge", t: "pilates", tags: ["prono"], alt: "patada_mesa",
      ci: [["patada_prona", "ex", 2.5, "Exhala, talón hacia el glúteo, dos pulsos."], ["esfinge", "in", 2.5, "Inhala, estira."], ["patada_prona~", "ex", 2.5, "Exhala, la otra pierna."], ["esfinge", "in", 2.5, "Inhala."]],
      en: ["Boca abajo sobre los antebrazos, pecho abierto."], al: ["Rodillas juntas.", "El pubis presiona el suelo para cuidar la espalda baja."] },
    natacion: { max: [5, 6, 8], n: "Natación", f: "natacion", t: "pilates", tags: ["prono", "extension"], alt: "pajaro_perro",
      ci: [["natacion", "in", 2, "Inhala, chapotea."], ["natacion~", "in", 2, ""], ["natacion", "ex", 2, "Exhala."], ["natacion~", "ex", 2, ""]],
      en: ["Boca abajo, brazos largos adelante.", "Eleva un poco brazos y piernas, la mirada al suelo."], al: ["Movimientos pequeños y rápidos, como nadar.", "Cuello largo, sin mirar adelante."] },
    patada_mesa: { n: "Patada en cuatro apoyos", f: "mesa", alt: "puente_pilates", t: "pilates", lado: true, tags: ["rodillas", "carga_munecas"],
      ci: [["mesa", "in", 3, "Inhala preparando."], ["patada_mesa", "ex", 3, "Exhala, empuja el talón hacia el techo."]],
      en: ["En cuatro apoyos, espalda larga."], al: ["El glúteo hace el trabajo; la espalda no se arquea.", "Rodilla doblada a noventa grados."] },
    plancha_pierna: { max: [4, 6, 8], n: "Plancha con pierna", f: "plancha", t: "pilates", tags: ["carga_munecas", "core_intenso"], alt: "plancha_rod",
      ci: [["plancha", "in", 3, "Inhala en plancha."], ["plancha_pierna", "ex", 3, "Exhala, eleva una pierna sin mover la cadera."], ["plancha", "in", 3, "Inhala, bájala."], ["plancha_pierna~", "ex", 3, "Exhala, la otra."]],
      en: ["Ve a plancha, manos bajo los hombros."], al: ["La cadera no baila.", "Baja las rodillas cuando lo necesites."] },
    plancha_lateral: { n: "Plancha lateral", f: "plancha_lat", t: "pilates", lado: true, tags: ["core_intenso"], alt: "lado_pierna",
      en: ["De lado, apoya el antebrazo bajo el hombro.", "Rodillas dobladas para empezar, o piernas largas."], al: ["Eleva la cadera: una línea de la cabeza a los pies.", "El hombro de abajo, lejos de la oreja.", "Respira; no aguantes el aire."] },

    /* ================= PILATES · DE LADO ================= */
    lado_pierna: { n: "Elevación lateral de pierna", f: "lado", t: "pilates", lado: true,
      ci: [["lado", "in", 3, "Inhala, alarga la pierna de arriba."], ["lado_pierna", "ex", 3, "Exhala, súbela sin mover la cintura."]],
      en: ["Túmbate de lado, cabeza sobre el brazo de abajo, piernas largas en línea con el cuerpo."], al: ["La cintura de abajo despega un poquito del suelo.", "Más largo que alto.", "El pie mira al frente, no al techo."] },
    almeja: { n: "Almeja", f: "almeja", t: "pilates", lado: true,
      ci: [["almeja", "in", 3, "Inhala preparando."], ["almeja_ab", "ex", 3, "Exhala, abre la rodilla de arriba, talones juntos, como una almeja."]],
      en: ["De lado, rodillas dobladas al frente, talones en línea con la espalda."], al: ["La pelvis no se va hacia atrás.", "Abre solo hasta donde la cadera se mantiene quieta.", "Siente el costado del glúteo."] },

    /* ================= PILATES · DE PIE ================= */
    sentadillas: { n: "Sentadillas", f: "tadasana", t: "pilates", ci: [["sentadilla", "in", 3, "Inhala, baja como si te sentaras."], ["tadasana", "ex", 3, "Exhala, sube empujando el suelo con los talones."]],
      en: ["De pie, pies al ancho de las caderas, puntas un poco afuera.", "Brazos al frente para equilibrar."], al: ["Rodillas en la línea de los pies.", "Pecho abierto, espalda larga.", "Baja solo hasta donde no duela."] },
    zancadas: { max: [6, 8, 10], n: "Zancadas en el lugar", f: "zancada", t: "pilates", lado: true, tags: ["equilibrio"], ci: [["zancada_baja", "in", 3, "Inhala, baja la rodilla de atrás hacia el suelo."], ["zancada", "ex", 3, "Exhala, sube empujando con el pie de adelante."]],
      en: ["Un paso largo: un pie adelante y otro atrás, talón de atrás despegado.", "Manos en la cadera o en una silla."], al: ["Baja recto, como un ascensor.", "La rodilla de adelante sobre el tobillo."], ojo: "Si las rodillas se quejan, baja menos o apóyate en una silla." },
    puntillas: { n: "Elevación de talones", f: "tadasana", t: "pilates", ci: [["puntillas", "ex", 3, "Exhala, sube a puntillas."], ["tadasana", "in", 3, "Inhala, baja despacio."]],
      en: ["De pie, cerca de una pared o una silla."], al: ["Sube derecha, sin irte hacia adelante.", "Baja más lento de lo que subes."] },

    /* ================= SILLA (escritorio) ================= */
    silla_cuello: { n: "Cuello lateral en la silla", f: "silla_cuello", t: "ambos", lado: true, en: ["Sentada, deja caer una oreja hacia el hombro."], al: ["El hombro contrario baja.", "Respira hacia el costado del cuello.", "Sin empujar con la mano."] },
    silla_hombros: { n: "Hombros que sueltan", f: "silla_sent", t: "ambos", ci: [["silla_arriba", "in", 4, "Inhala, brazos arriba."], ["silla_sent", "ex", 5, "Exhala, déjalos caer y suelta los hombros."]],
      en: ["Sentada en la silla, pies firmes."], al: ["Al bajar, suelta también la mandíbula.", "Que la exhalación sea un suspiro."] },
    silla_gato_vaca: { n: "Gato y vaca en la silla", f: "silla_sent", t: "ambos", ci: [["silla_vaca", "in", 4, "Inhala, abre el pecho y mira un poco arriba."], ["silla_gato", "ex", 5, "Exhala, redondea la espalda y suelta la cabeza."]],
      en: ["Sentada, manos en las rodillas."], al: ["El movimiento empieza en la pelvis.", "Amable con el cuello."] },
    silla_giro: { n: "Giro en la silla", f: "silla_giro", t: "ambos", lado: true, tags: ["giro"], alt: "silla_lat", en: ["Sentada de lado o derecha, inhala y crece.", "Exhala y gira con suavidad, una mano al respaldo."],
      al: ["Primero crece, después gira.", "Sin tirar con los brazos.", "Las rodillas quedan mirando al frente."], ojo: "Con osteoporosis, giros pequeños y lentos." },
    silla_lat: { n: "Costado largo en la silla", f: "silla_lat", t: "ambos", lado: true, en: ["Sentada, sube un brazo y arquéalo hacia el otro lado."], al: ["Los dos isquiones en la silla.", "Respira hacia las costillas que se abren."] },
    silla_brazos: { n: "Muñecas y dedos", f: "silla_brazos", t: "ambos", en: ["Estira los brazos al frente.", "Dibuja círculos con las muñecas, abre y cierra los dedos."], al: ["Cambia el sentido de los círculos.", "Sacude las manos al final, como si secaras agua."] },
    silla_flex: { n: "Flexión en la silla", f: "silla_flex", t: "ambos", tags: ["cabeza_abajo", "flexion"], alt: "silla_hombros", en: ["Abre las rodillas y deja caer el pecho entre los muslos."],
      al: ["Brazos y cabeza cuelgan.", "Sube despacio, vértebra a vértebra, la cabeza al final."], ojo: "Si te mareas o tienes glaucoma, quédate sentada derecha." },

    /* ================= YIN ================= */
    yin_mariposa: { n: "Mariposa yin", f: "mariposa", t: "yoga", tags: ["flexion"], alt: "mariposa",
      en: ["Junta las plantas de los pies, lejos de la pelvis, y deja caer la espalda hacia adelante.", "Apoya la cabeza en las manos o en un cojín."],
      al: ["Busca tu borde: la primera resistencia, nunca el dolor.", "Una vez ahí, quédate quieta.", "Deja que el tiempo haga el trabajo."] },
    yin_oruga: { n: "Oruga", f: "oruga", t: "yoga", tags: ["flexion"], alt: "dandasana", en: ["Piernas largas al frente y deja caer el tronco sobre ellas, sin esfuerzo.", "Un cojín bajo las rodillas si tira."],
      al: ["La espalda se redondea sola, como una oruga dormida.", "Si sientes hormigueo o tirón agudo, retrocede."] },
    yin_esfinge: { n: "Esfinge yin", f: "esfinge", t: "yoga", tags: ["prono"], alt: "mariposa", en: ["Boca abajo, codos un poco adelante de los hombros."], al: ["Deja que la espalda baja se entregue, sin empujar.", "Si hay presión, aleja más los codos."] },
    yin_dragon: { n: "Dragón", f: "dragon", t: "yoga", lado: true, tags: ["rodillas"], alt: "mariposa", en: ["Desde la mesa, lleva un pie adelante, por fuera de la mano.", "Rodilla de atrás en el suelo, sobre una manta."],
      al: ["Deja que la cadera baje, sin empujar.", "Manos en bloques o en un cojín.", "Siente el frente de la cadera de atrás."] },
    yin_nino: { n: "Niño yin", f: "nino", t: "yoga", tags: ["rodillas"], alt: "rodillas_pecho", en: ["Rodillas abiertas, pies juntos, cadera hacia los talones.", "Frente sobre un cojín, brazos donde descansen."],
      al: ["Nada que sostener.", "Que la respiración mueva la espalda."] },
    yin_giro: { n: "Giro reclinado yin", f: "giro_supino", t: "yoga", lado: true, tags: ["supino"], alt: "sentado_lat", en: ["Boca arriba, rodillas dobladas, déjalas caer hacia un lado."],
      al: ["Un cojín bajo las rodillas si quedan colgando.", "Mira hacia donde te resulte cómodo.", "Suelta en cada exhalación."] },
    yin_bebe: { n: "Bebé feliz yin", f: "feliz_bebe", t: "yoga", tags: ["supino"], alt: "rodillas_pecho", en: ["Boca arriba, toma los pies o las pantorrillas, rodillas hacia las axilas."], al: ["Deja que el sacro pese.", "Si cansan los brazos, toma detrás de los muslos."] }
  };

  /* ============================== CURSOS ============================== */
  // atajos para escribir las secuencias
  var A = function (k, n, o) { return o ? [k, n, o] : [k, n] };
  var C = [];

  /* ---------- YOGA 1 · DESPERTAR: 21 mañanas ---------- */
  var D = [
    ["Llegar al cuerpo", "Volver a habitarte, sin exigencias.", 10, [A("llegada_sentada", 45), A("respiracion_vientre", 60), A("sentado_cuello", 25), A("sentado_brazos", 4), A("gato_vaca", 6), A("nino", 40), A("tadasana", 35), A("brazos_flujo", 4), A("cierre_sentado", 40)]],
    ["La respiración que despierta", "Un aire largo para empezar el día.", 10, [A("llegada_sentada", 40), A("respiracion_vientre", 75), A("sentado_lat", 25), A("gato_vaca", 6), A("mesa", 20), A("nino", 40), A("tadasana", 30), A("lateral_pie", 20), A("cierre_sentado", 40)]],
    ["Columna como una ola", "Mover la espalda en todas las direcciones.", 11, [A("llegada_sentada", 40), A("sentado_brazos", 4), A("sentado_lat", 25), A("sentado_giro", 25), A("gato_vaca", 7), A("pajaro_perro", 3), A("nino", 40), A("brazos_flujo", 4), A("cierre_sentado", 40)]],
    ["Hombros que sueltan", "Dejar caer lo que cargas.", 10, [A("llegada_sentada", 40), A("sentado_cuello", 30), A("sentado_brazos", 5), A("gato_vaca", 6), A("nino", 45), A("tadasana", 30), A("brazos_flujo", 5), A("lateral_pie", 20), A("cierre_sentado", 35)]],
    ["Raíz", "Sentir los pies y el suelo.", 11, [A("llegada_pie", 40), A("tadasana", 45), A("brazos_flujo", 4), A("media_flexion", 30), A("flexion", 30), A("silla_pose", 25), A("tadasana", 25), A("gato_vaca", 6), A("nino", 40), A("cierre_sentado", 35)]],
    ["Caderas despiertas", "Abrir donde guardamos el día de ayer.", 12, [A("llegada_sentada", 40), A("mariposa", 50), A("gato_vaca", 6), A("estocada_baja", 30), A("nino", 40), A("rodillas_pecho", 40), A("giro_supino", 30), A("cierre_sentado", 40)]],
    ["Una semana contigo", "Repasar con cariño lo aprendido.", 12, [A("llegada_sentada", 40), A("respiracion_vientre", 45), A("sentado_brazos", 4), A("gato_vaca", 6), A("pajaro_perro", 3), A("nino", 35), A("tadasana", 30), A("brazos_flujo", 4), A("lateral_pie", 20), A("cierre_sentado", 40)]],
    ["El perro que se estira", "Conocer el perro boca abajo, sin apuro.", 12, [A("llegada_sentada", 35), A("gato_vaca", 6), A("mesa", 15), A("perro_abajo", 20), A("nino", 30), A("perro_abajo", 25), A("nino", 30), A("tadasana", 30), A("brazos_flujo", 4), A("cierre_sentado", 35)]],
    ["Medio saludo al sol", "Moverse con la respiración, de pie.", 12, [A("llegada_pie", 35), A("tadasana", 30), A("brazos_flujo", 3), A("saludo_medio", 3), A("media_flexion", 25), A("tadasana", 25), A("lateral_pie", 20), A("gato_vaca", 5), A("nino", 35), A("cierre_sentado", 35)]],
    ["Estocada", "Fuerza suave y espacio en la cadera.", 13, [A("llegada_sentada", 35), A("gato_vaca", 6), A("estocada_manos", 25), A("estocada_baja", 30), A("perro_abajo", 25), A("nino", 35), A("tadasana", 25), A("saludo_medio", 2), A("cierre_sentado", 35)]],
    ["Guerrera", "Pararte en tu lugar.", 13, [A("llegada_pie", 35), A("tadasana", 30), A("saludo_medio", 2), A("guerrero1", 30), A("tadasana", 20), A("guerrero1", 35), A("media_flexion", 25), A("nino", 35), A("cierre_sentado", 35)]],
    ["Espalda que se abre", "El pecho hacia la luz.", 13, [A("llegada_sentada", 35), A("gato_vaca", 6), A("cobra_flujo", 5), A("esfinge", 40), A("nino", 35), A("puente", 30), A("rodillas_pecho", 35), A("cierre_sentado", 35)]],
    ["Equilibrio", "Encontrar el centro, aunque tiemble.", 13, [A("llegada_pie", 35), A("tadasana", 30), A("brazos_flujo", 3), A("arbol", 30), A("silla_pose", 25), A("arbol", 30), A("flexion", 25), A("tadasana", 25), A("cierre_sentado", 40)]],
    ["Dos semanas", "Mira cuánto ya sabe tu cuerpo.", 14, [A("llegada_sentada", 30), A("gato_vaca", 5), A("perro_abajo", 25), A("estocada_baja", 25), A("tadasana", 20), A("saludo_medio", 3), A("guerrero1", 30), A("nino", 35), A("cierre_sentado", 35)]],
    ["Saludo al sol suave", "La secuencia completa, con las rodillas en el suelo.", 14, [A("llegada_pie", 30), A("tadasana", 25), A("saludo_medio", 2), A("saludo_suave", 2), A("nino", 35), A("tadasana", 20), A("saludo_suave", 1), A("cierre_sentado", 35)]],
    ["Guerrero II", "Abrir los brazos al día.", 14, [A("llegada_pie", 30), A("saludo_suave", 2), A("guerrero2", 30), A("triangulo", 25), A("tadasana", 20), A("lateral_pie", 20), A("nino", 30), A("cierre_sentado", 35)]],
    ["Lado a lado", "El costado, el giro y la respiración.", 13, [A("llegada_sentada", 30), A("sentado_lat", 25), A("sentado_giro", 25), A("gato_vaca", 6), A("pajaro_perro", 4), A("giro_supino", 30), A("rodillas_pecho", 30), A("cierre_sentado", 35)]],
    ["Fuego tranquilo", "Un poco más de fuerza, con calma.", 14, [A("llegada_pie", 30), A("saludo_suave", 2), A("silla_pose", 30), A("plancha_rod", 20), A("cobra_flujo", 4), A("perro_abajo", 30), A("nino", 35), A("cierre_sentado", 35)]],
    ["Saludo al sol", "La versión clásica, si hoy la quieres.", 15, [A("llegada_pie", 30), A("tadasana", 25), A("saludo_medio", 2), A("saludo_sol", 3), A("nino", 30), A("saludo_sol", 1), A("tadasana", 25), A("cierre_sentado", 35)]],
    ["Tu flujo", "Todo lo que aprendiste, unido.", 15, [A("llegada_pie", 25), A("saludo_suave", 1), A("saludo_sol", 2), A("guerrero2", 25), A("triangulo", 25), A("arbol", 25), A("nino", 30), A("cierre_sentado", 35)]],
    ["Veintiún mañanas", "Celebrar el camino, sin metas.", 15, [A("llegada_sentada", 40), A("respiracion_vientre", 40), A("gato_vaca", 5), A("saludo_sol", 2), A("guerrero1", 25), A("guerrero2", 25), A("arbol", 25), A("nino", 30), A("cierre_sentado", 50)]]
  ];
  C.push({ id: "despertar", t: "yoga", n: "Despertar", sub: "21 mañanas", nivel: "Principiante", cuando: "Mañana", musica: "M07", ritmo: [4, 4], color: "#f2b25c", gema: "citrino",
    d: "Diez a quince minutos cada mañana para despertar el cuerpo con cariño. La primera semana es suelo y respiración; la segunda te pone de pie; la tercera te regala el saludo al sol.",
    sesiones: D.map(function (x, i) { return { id: "despertar-" + (i + 1), n: "Día " + (i + 1) + " · " + x[0], d: x[1], min: x[2], nivel: i < 7 ? 1 : i < 14 ? 2 : 3, seq: x[3] } }) });

  /* ---------- YOGA 2 · ESPALDA ---------- */
  C.push({ id: "espalda", t: "yoga", n: "Yoga suave para la espalda", sub: "8 sesiones", nivel: "Suave", cuando: "Cualquier momento", musica: "M09", ritmo: [4, 6], color: "#e8a3a0", gema: "cuarzo_rosa",
    d: "Movimientos lentos para una espalda que pide cariño: movilidad, fuerza suave del centro y descanso. Si hay dolor fuerte, que se irradia a la pierna, o adormecimiento, primero consulta a tu médico.",
    sesiones: [
      { id: "espalda-1", n: "Escuchar la espalda", d: "Respiración y movimientos pequeños en el suelo.", min: 10, nivel: 1, seq: [A("llegada_tumbada", 60), A("respiracion_vientre", 45), A("rodillas_pecho", 45), A("giro_supino", 30), A("gato_vaca", 6), A("nino", 45), A("savasana", 60)] },
      { id: "espalda-2", n: "La ola de la columna", d: "Gato, vaca y la columna que se alarga.", min: 10, nivel: 1, seq: [A("llegada_sentada", 40), A("sentado_lat", 25), A("gato_vaca", 8), A("pajaro_perro", 3), A("nino", 45), A("rodillas_pecho", 40), A("savasana", 60)] },
      { id: "espalda-3", n: "Caderas que liberan", d: "Cuando la cadera se suelta, la espalda respira.", min: 20, nivel: 1, seq: [A("llegada_tumbada", 60), A("rodillas_pecho", 45), A("puente", 25), A("descanso_supino", 20), A("puente", 25), A("giro_supino", 40), A("gato_vaca", 6), A("estocada_baja", 35), A("nino", 50), A("mariposa", 50), A("pinza", 40), A("feliz_bebe", 40), A("savasana", 120)] },
      { id: "espalda-4", n: "Centro que sostiene", d: "Fuerza suave que protege la espalda baja.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 50), A("respiracion_costal", 50), A("centro_activo", 5), A("puente", 30), A("descanso_supino", 20), A("bicho_muerto", 4), A("pajaro_perro", 4), A("nino", 45), A("esfinge", 45), A("nino", 30), A("giro_supino", 40), A("savasana", 120)] },
      { id: "espalda-5", n: "Abrir el pecho", d: "Contra horas de pantalla y hombros adelante.", min: 10, nivel: 2, seq: [A("llegada_sentada", 35), A("sentado_brazos", 4), A("gato_vaca", 6), A("esfinge", 40), A("cobra_flujo", 4), A("nino", 40), A("puente", 25), A("savasana", 60)] },
      { id: "espalda-6", n: "De pie y liviana", d: "Llevar la espalda larga a la vida diaria.", min: 20, nivel: 2, seq: [A("llegada_pie", 40), A("tadasana", 45), A("brazos_flujo", 4), A("lateral_pie", 25), A("media_flexion", 30), A("silla_pose", 25), A("tadasana", 25), A("guerrero2", 25), A("gato_vaca", 6), A("pajaro_perro", 4), A("nino", 45), A("giro_supino", 35), A("savasana", 120)] },
      { id: "espalda-7", n: "Espalda y respiración", d: "Respirar hacia la espalda para soltarla.", min: 20, nivel: 2, seq: [A("llegada_sentada", 45), A("respiracion_larga", 60), A("sentado_cuello", 25), A("sentado_lat", 25), A("gato_vaca", 6), A("nino", 60), A("esfinge", 50), A("rodillas_pecho", 40), A("giro_supino", 40), A("piernas_pared", 90), A("savasana", 100)] },
      { id: "espalda-8", n: "Tu rutina para siempre", d: "Una secuencia corta para repetir cuando la espalda avise.", min: 10, nivel: 2, seq: [A("llegada_tumbada", 40), A("rodillas_pecho", 35), A("puente", 25), A("giro_supino", 25), A("gato_vaca", 6), A("pajaro_perro", 3), A("nino", 40), A("savasana", 60)] }
    ] });

  /* ---------- YOGA 3 · FLUJO DE ENERGÍA (vinyasa intermedio y los 7 chakras) ---------- */
  C.push({ id: "flujo", t: "yoga", n: "Flujo de energía", sub: "Vinyasa por los 7 chakras", nivel: "Intermedio", cuando: "Mañana o tarde", musica: "CH", ritmo: [4, 4], color: "#c07cf0", gema: "amatista",
    d: "Siete sesiones de vinyasa, una por cada chakra de la sección de Chakras: movimiento unido a la respiración, de la raíz a la corona. Los chakras son un mapa simbólico y meditativo; aquí sirven de inspiración, no de diagnóstico. Pide haber practicado antes el saludo al sol.",
    sesiones: [
      { id: "flujo-1", ck: 0, n: "Raíz · Muladhara", d: "Pies que sostienen: estar aquí.", min: 20, nivel: 3, seq: [A("llegada_pie", 40), A("tadasana", 45), A("saludo_medio", 2), A("saludo_sol", 2), A("guerrero1", 30), A("guerrero2", 30), A("silla_pose", 30), A("sentadillas", 6), A("tadasana", 30), A("nino", 40), A("pinza", 40), A("savasana", 120)] },
      { id: "flujo-2", ck: 1, n: "Sacro · Svadhisthana", d: "Caderas que fluyen como el agua.", min: 20, nivel: 3, seq: [A("llegada_sentada", 40), A("mariposa", 45), A("gato_vaca", 6), A("saludo_sol", 2), A("estocada_baja", 35), A("guerrero2", 30), A("triangulo", 30), A("yin_dragon", 40), A("mariposa_rec", 60), A("savasana", 100)] },
      { id: "flujo-3", ck: 2, n: "Plexo solar · Manipura", d: "Un fuego suave en el centro.", min: 30, nivel: 3, seq: [A("llegada_pie", 40), A("saludo_sol", 3), A("silla_pose", 30), A("guerrero1", 30), A("plancha", 30), A("nino", 30), A("teaser_prep", 4), A("plancha_lateral", 20), A("saludo_sol", 2), A("guerrero2", 30), A("sentado_giro", 30), A("puente", 30), A("rodillas_pecho", 40), A("savasana", 150)] },
      { id: "flujo-4", ck: 3, n: "Corazón · Anahata", d: "Abrir el pecho, ablandar la mirada.", min: 20, nivel: 3, seq: [A("llegada_sentada", 40), A("sentado_brazos", 4), A("gato_vaca", 6), A("saludo_sol", 2), A("cobra_flujo", 4), A("esfinge", 40), A("guerrero1", 30), A("puente", 30), A("descanso_supino", 15), A("puente", 30), A("mariposa_rec", 60), A("savasana", 120)] },
      { id: "flujo-5", ck: 4, n: "Garganta · Vishuddha", d: "Cuello libre, voz que respira.", min: 20, nivel: 3, seq: [A("llegada_sentada", 45), A("sentado_cuello", 30), A("sentado_brazos", 4), A("gato_vaca", 6), A("saludo_sol", 2), A("guerrero2", 30), A("lateral_pie", 25), A("puente", 30), A("rodillas_pecho", 35), A("respiracion_larga", 60), A("savasana", 100)] },
      { id: "flujo-6", ck: 5, n: "Tercer ojo · Ajna", d: "Quietud que ve con claridad.", min: 20, nivel: 3, seq: [A("llegada_sentada", 50), A("respiracion_vientre", 45), A("saludo_sol", 2), A("perro_abajo", 30), A("nino", 40), A("arbol", 35), A("flexion", 30), A("pinza", 45), A("nino", 40), A("savasana", 120)] },
      { id: "flujo-7", ck: 6, n: "Corona · Sahasrara", d: "Del movimiento al silencio.", min: 30, nivel: 3, seq: [A("llegada_sentada", 50), A("respiracion_vientre", 45), A("saludo_medio", 2), A("saludo_sol", 3), A("guerrero1", 30), A("guerrero2", 30), A("triangulo", 30), A("arbol", 35), A("pinza", 45), A("giro_supino", 35), A("piernas_pared", 90), A("savasana", 180), A("cierre_sentado", 60)] }
    ] });

  /* ---------- YOGA 4 · YIN Y DESCANSO (tarde) ---------- */
  C.push({ id: "yin", t: "yoga", n: "Yin y descanso", sub: "6 tardes lentas", nivel: "Todos los niveles", cuando: "Tarde", musica: "M01", ritmo: [4, 6], color: "#7f8fe8", gema: "lapislazuli",
    d: "Posturas en el suelo que se sostienen dos a cuatro minutos. Tres reglas: busca tu borde sin dolor, quédate quieta y deja que el tiempo trabaje. Ideal al terminar el día.",
    sesiones: [
      { id: "yin-1", n: "Caderas y calma", d: "Mariposa, dragón y el arte de quedarse.", min: 20, nivel: 1, seq: [A("llegada_sentada", 60), A("yin_mariposa", 150), A("dandasana", 20), A("yin_dragon", 100), A("yin_nino", 120), A("savasana", 150)] },
      { id: "yin-2", n: "Espalda que se rinde", d: "Oruga y esfinge para la columna.", min: 20, nivel: 1, seq: [A("llegada_sentada", 50), A("yin_oruga", 150), A("rodillas_pecho", 30), A("yin_esfinge", 120), A("yin_nino", 90), A("yin_giro", 75), A("savasana", 120)] },
      { id: "yin-3", n: "Soltar el día", d: "Para cuando la tarde pesa.", min: 30, nivel: 2, seq: [A("llegada_sentada", 60), A("respiracion_larga", 60), A("yin_mariposa", 180), A("yin_esfinge", 150), A("yin_nino", 120), A("yin_giro", 100), A("yin_bebe", 90), A("piernas_pared", 180), A("savasana", 180)] },
      { id: "yin-4", n: "Piernas cansadas", d: "Después de caminar o de estar de pie.", min: 20, nivel: 1, seq: [A("llegada_tumbada", 50), A("yin_oruga", 120), A("yin_dragon", 90), A("yin_bebe", 90), A("piernas_pared", 180), A("savasana", 90)] },
      { id: "yin-5", n: "Corazón blando", d: "Quietud que abre el pecho.", min: 20, nivel: 2, seq: [A("llegada_sentada", 50), A("yin_esfinge", 150), A("yin_nino", 100), A("mariposa_rec", 180), A("yin_giro", 90), A("savasana", 150)] },
      { id: "yin-6", n: "La larga quietud", d: "Pocas posturas, mucho tiempo.", min: 30, nivel: 2, seq: [A("llegada_sentada", 60), A("yin_mariposa", 240), A("yin_dragon", 150), A("yin_esfinge", 180), A("yin_giro", 120), A("savasana", 240)] }
    ] });

  /* ---------- YOGA 5 · PARA DORMIR ---------- */
  C.push({ id: "dormir", t: "yoga", n: "Yoga para dormir", sub: "6 noches", nivel: "Muy suave", cuando: "Noche", musica: "M08", ritmo: [4, 7], color: "#6a7bd0", gema: "amatista",
    d: "Secuencias lentas en la cama o en el suelo, con exhalaciones largas y la luz cada vez más tenue. Puedes quedarte dormida al final: la sesión termina sola.",
    sesiones: [
      { id: "dormir-1", n: "Bajar el ritmo", d: "Exhalaciones largas y el cuerpo que pesa.", min: 10, nivel: 1, seq: [A("llegada_tumbada", 60), A("respiracion_larga", 90), A("rodillas_pecho", 60), A("giro_supino", 45), A("savasana", 150)] },
      { id: "dormir-2", n: "Soltar los hombros", d: "Cuello, hombros y mandíbula.", min: 10, nivel: 1, seq: [A("llegada_sentada", 45), A("sentado_cuello", 35), A("sentado_brazos", 4), A("nino", 60), A("rodillas_pecho", 45), A("savasana", 150)] },
      { id: "dormir-3", n: "Piernas en la pared", d: "Que las piernas se vacíen y descansen.", min: 20, nivel: 1, seq: [A("llegada_tumbada", 60), A("respiracion_larga", 90), A("feliz_bebe", 60), A("giro_supino", 50), A("piernas_pared", 240), A("mariposa_rec", 120), A("savasana", 240)] },
      { id: "dormir-4", n: "Mente que se apaga", d: "Para cuando los pensamientos no paran.", min: 20, nivel: 1, seq: [A("llegada_sentada", 50), A("respiracion_larga", 120), A("nino", 90), A("yin_oruga", 120), A("rodillas_pecho", 45), A("giro_supino", 60), A("savasana", 300)] },
      { id: "dormir-5", n: "Corazón tranquilo", d: "Después de un día difícil.", min: 15, nivel: 1, seq: [A("llegada_tumbada", 60), A("respiracion_vientre", 90), A("mariposa_rec", 150), A("rodillas_pecho", 45), A("descanso_lado", 120), A("savasana", 180)] },
      { id: "dormir-6", n: "Antes de apagar la luz", d: "La más corta: para hacer en la cama.", min: 10, nivel: 1, seq: [A("llegada_tumbada", 45), A("respiracion_larga", 90), A("rodillas_pecho", 45), A("giro_supino", 40), A("feliz_bebe", 40), A("savasana", 180)] }
    ] });

  /* ---------- YOGA 6 · PÍLDORAS ---------- */
  C.push({ id: "pildoras_yoga", t: "yoga", pild: true, n: "Píldoras de yoga", sub: "5 a 10 minutos", nivel: "Para cualquier día", cuando: "Cuando lo necesites", musica: "M06", ritmo: [4, 5], color: "#ffcf7a", gema: "ojo_de_tigre",
    d: "Sesiones sueltas y cortas para momentos concretos. No son parte de un curso: tómalas cuando te hagan falta.",
    sesiones: [
      { id: "py-escritorio", n: "Escritorio", d: "En la silla, entre una cosa y otra.", min: 6, nivel: 1, seq: [A("llegada_silla", 30), A("silla_hombros", 4), A("silla_cuello", 20), A("silla_gato_vaca", 5), A("silla_giro", 20), A("silla_lat", 20), A("silla_brazos", 25), A("llegada_silla", 30)] },
      { id: "py-caminar", n: "Después de caminar", d: "Piernas largas y caderas libres.", min: 7, nivel: 1, seq: [A("llegada_pie", 25), A("cuadriceps", 25), A("pantorrilla", 25), A("isquios", 25), A("lateral_pie", 20), A("brazos_flujo", 3), A("tadasana", 25)] },
      { id: "py-ansiedad", n: "Ansiedad", d: "Exhalaciones largas y el suelo que sostiene.", min: 8, nivel: 1, seq: [A("llegada_sentada", 40), A("respiracion_larga", 100), A("nino", 60), A("rodillas_pecho", 45), A("descanso_lado", 90), A("cierre_sentado", 40)] },
      { id: "py-manana", n: "Mañana exprés", d: "Cinco minutos para encender el día.", min: 5, nivel: 1, seq: [A("llegada_pie", 20), A("brazos_flujo", 3), A("lateral_pie", 15), A("saludo_medio", 2), A("silla_pose", 20), A("tadasana", 25)] },
      { id: "py-caderas", n: "Caderas tras estar sentada", d: "Para las horas de silla o de auto.", min: 8, nivel: 1, seq: [A("llegada_sentada", 30), A("mariposa", 45), A("gato_vaca", 5), A("estocada_baja", 30), A("nino", 35), A("feliz_bebe", 35), A("giro_supino", 25), A("savasana", 40)] },
      { id: "py-noche", n: "Cerrar el día", d: "Diez minutos para soltar antes de dormir.", min: 10, nivel: 1, seq: [A("llegada_tumbada", 40), A("respiracion_larga", 75), A("rodillas_pecho", 40), A("giro_supino", 35), A("piernas_pared", 120), A("savasana", 120)] }
    ] });

  /* ---------- PILATES 1 · FUNDAMENTOS (4 semanas) ---------- */
  C.push({ id: "fundamentos", t: "pilates", n: "Pilates · Fundamentos", sub: "4 semanas", nivel: "Principiante", cuando: "Cualquier momento", musica: "M06", ritmo: [4, 5], color: "#5fd0c0", gema: "turquesa",
    d: "Tres sesiones por semana para aprender la base del pilates en colchoneta: respiración costal, encender el centro y encontrar la pelvis neutra. Sin máquinas, solo tu cuerpo y el suelo.",
    sesiones: [
      { id: "fundamentos-1", sem: 1, n: "Semana 1 · La respiración costal", d: "Respirar hacia los lados de las costillas.", min: 10, nivel: 1, seq: [A("llegada_tumbada", 45), A("respiracion_costal", 90), A("respiracion_costal_s", 60), A("centro_activo", 5), A("rodillas_pecho", 40), A("savasana", 60)] },
      { id: "fundamentos-2", sem: 1, n: "Semana 1 · Encontrar el centro", d: "El cinturón suave que sostiene.", min: 10, nivel: 1, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 60), A("centro_activo", 6), A("neutra_impronta", 3), A("pajaro_perro", 3), A("nino", 40), A("savasana", 50)] },
      { id: "fundamentos-3", sem: 1, n: "Semana 1 · Pelvis neutra", d: "Neutra e impronta, la brújula del pilates.", min: 10, nivel: 1, seq: [A("llegada_tumbada", 40), A("neutra_impronta", 5), A("centro_activo", 5), A("puente_pilates", 4), A("rodillas_pecho", 40), A("savasana", 50)] },
      { id: "fundamentos-4", sem: 2, n: "Semana 2 · Piernas en mesa", d: "El centro sostiene mientras las piernas se mueven.", min: 15, nivel: 1, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 45), A("neutra_impronta", 3), A("mesa_supina", 3), A("toque_pie", 4), A("puente_pilates", 4), A("lado_pierna", 6), A("nino", 40), A("savasana", 50)] },
      { id: "fundamentos-5", sem: 2, n: "Semana 2 · La cabeza que asiente", d: "Primeras elevaciones, cuidando el cuello.", min: 15, nivel: 1, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 45), A("centro_activo", 4), A("curl", 5), A("toque_pie", 4), A("pajaro_perro", 4), A("esfinge", 40), A("nino", 40), A("savasana", 50)] },
      { id: "fundamentos-6", sem: 2, n: "Semana 2 · Columna larga", d: "Articular la columna, vértebra a vértebra.", min: 15, nivel: 1, seq: [A("llegada_sentada", 40), A("respiracion_costal_s", 45), A("spine_stretch", 4), A("puente_pilates", 5), A("curl", 4), A("circulo_pierna", 5), A("nino", 40), A("savasana", 50)] },
      { id: "fundamentos-7", sem: 3, n: "Semana 3 · El cien, primera vez", d: "El clásico, a tu medida.", min: 15, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 40), A("centro_activo", 4), A("cien", 5), A("descanso_supino", 15), A("toque_pie", 4), A("puente_pilates", 4), A("almeja", 8), A("nino", 35), A("savasana", 45)] },
      { id: "fundamentos-8", sem: 3, n: "Semana 3 · Espalda fuerte", d: "Extensión suave para equilibrar.", min: 15, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 40), A("cisne_prep", 4), A("patada_prona", 4), A("nino", 35), A("pajaro_perro", 4), A("bicho_muerto", 4), A("rodillas_pecho", 35), A("savasana", 45)] },
      { id: "fundamentos-9", sem: 3, n: "Semana 3 · De lado", d: "Cadera estable, piernas largas.", min: 15, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 40), A("lado_pierna", 8), A("almeja", 8), A("sirena", 25), A("puente_pilates", 4), A("savasana", 50)] },
      { id: "fundamentos-10", sem: 4, n: "Semana 4 · Una pierna", d: "Coordinación y centro.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 40), A("cien", 6), A("una_pierna", 4), A("descanso_supino", 15), A("circulo_pierna", 5), A("rodada_atras", 4), A("spine_stretch", 3), A("cisne_prep", 4), A("nino", 40), A("savasana", 60)] },
      { id: "fundamentos-11", sem: 4, n: "Semana 4 · Fluidez", d: "Un ejercicio lleva al siguiente.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("cien", 6), A("rodada_atras", 4), A("una_pierna", 4), A("puente_pilates", 4), A("lado_pierna", 8), A("almeja", 8), A("patada_prona", 4), A("nino", 40), A("savasana", 60)] },
      { id: "fundamentos-12", sem: 4, n: "Semana 4 · Tu primera clase completa", d: "Todo lo aprendido, unido con la respiración.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 30), A("cien", 8), A("rodada_atras", 4), A("circulo_pierna", 5), A("una_pierna", 4), A("spine_stretch", 3), A("cisne_prep", 3), A("lado_pierna", 6), A("sirena", 20), A("savasana", 60)] }
    ] });

  /* ---------- PILATES 2 · CORE Y POSTURA ---------- */
  C.push({ id: "core", t: "pilates", n: "Core y postura", sub: "8 sesiones", nivel: "Principiante a intermedio", cuando: "Cualquier momento", musica: "M04", ritmo: [4, 5], color: "#e9a35a", gema: "cornalina",
    d: "Un centro fuerte y una espalda que se sostiene sola: abdominales profundos, extensión de la espalda y hombros en su lugar. Pide haber hecho la primera semana de Fundamentos.",
    sesiones: [
      { id: "core-1", n: "El centro despierta", d: "Respiración, impronta y piernas en mesa.", min: 20, nivel: 1, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 45), A("centro_activo", 5), A("mesa_supina", 3), A("toque_pie", 6), A("bicho_muerto", 5), A("puente_pilates", 5), A("pajaro_perro", 5), A("nino", 40), A("rodillas_pecho", 30), A("savasana", 60)] },
      { id: "core-2", n: "Hombros en su sitio", d: "Escápulas que se deslizan hacia la espalda.", min: 20, nivel: 1, seq: [A("llegada_sentada", 40), A("respiracion_costal_s", 40), A("sentado_brazos", 5), A("cisne_prep", 5), A("esfinge", 40), A("patada_prona", 4), A("nino", 35), A("plancha_rod", 25), A("pajaro_perro", 5), A("sirena", 25), A("savasana", 60)] },
      { id: "core-3", n: "El cien", d: "Respirar, bombear y sostener.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 40), A("curl", 5), A("cien", 6), A("descanso_supino", 20), A("toque_pie", 5), A("bicho_muerto", 5), A("puente_pilates", 5), A("lado_pierna", 8), A("nino", 40), A("savasana", 60)] },
      { id: "core-4", n: "Espalda fuerte, pecho abierto", d: "La extensión que equilibra el día sentada.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 30), A("cisne_prep", 6), A("nino", 30), A("natacion", 5), A("nino", 30), A("patada_prona", 5), A("pajaro_perro", 5), A("plancha_ante", 20), A("rodillas_pecho", 35), A("savasana", 60)] },
      { id: "core-5", n: "Oblicuos y cintura", d: "El costado que sostiene la columna.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 30), A("una_pierna", 5), A("bicho_muerto", 5), A("plancha_lateral", 20), A("lado_pierna", 8), A("sirena", 30), A("puente_marcha", 4), A("nino", 40), A("savasana", 60)] },
      { id: "core-6", n: "Postura de pie", d: "Llevar el centro a la vida diaria.", min: 20, nivel: 2, seq: [A("llegada_pie", 40), A("tadasana", 45), A("brazos_flujo", 4), A("sentadillas", 8), A("puntillas", 8), A("lateral_pie", 25), A("plancha_rod", 25), A("pajaro_perro", 5), A("cisne_prep", 4), A("nino", 40), A("savasana", 50)] },
      { id: "core-7", n: "Control", d: "Menos repeticiones, más precisión.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("cien", 8), A("rodada_atras", 5), A("una_pierna", 5), A("doble_pierna", 5), A("spine_stretch", 4), A("plancha_ante", 25), A("cisne_prep", 4), A("nino", 40), A("savasana", 60)] },
      { id: "core-8", n: "Centro y postura, unidos", d: "La sesión que puedes repetir siempre.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 35), A("respiracion_costal", 30), A("cien", 8), A("una_pierna", 5), A("puente_pilates", 5), A("plancha_lateral", 20), A("natacion", 5), A("pajaro_perro", 5), A("sirena", 25), A("nino", 35), A("savasana", 60)] }
    ] });

  /* ---------- PILATES 3 · PIERNAS Y GLÚTEOS ---------- */
  C.push({ id: "piernas", t: "pilates", n: "Piernas y glúteos", sub: "6 sesiones", nivel: "Principiante a intermedio", cuando: "Cualquier momento", musica: "M12", ritmo: [3, 3], color: "#f08a7a", gema: "cornalina",
    d: "Glúteos, caderas y piernas fuertes con el peso del cuerpo, cuidando rodillas y espalda baja. Las piernas fuertes sostienen la espalda y el equilibrio.",
    sesiones: [
      { id: "piernas-1", n: "Glúteos que despiertan", d: "Puente y almeja, la base.", min: 20, nivel: 1, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 40), A("puente_pilates", 6), A("descanso_supino", 15), A("almeja", 10), A("lado_pierna", 10), A("patada_mesa", 8), A("nino", 40), A("feliz_bebe", 35), A("savasana", 60)] },
      { id: "piernas-2", n: "De pie, firme", d: "Sentadillas y talones.", min: 20, nivel: 1, seq: [A("llegada_pie", 40), A("tadasana", 30), A("sentadillas", 8), A("puntillas", 10), A("silla_pose", 25), A("sentadillas", 8), A("cuadriceps", 25), A("isquios", 25), A("pantorrilla", 25), A("tadasana", 30)] },
      { id: "piernas-3", n: "Cadera estable", d: "Fuerza del costado de la cadera.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("puente_marcha", 5), A("almeja", 12), A("lado_pierna", 12), A("circulo_pierna", 6), A("patada_mesa", 10), A("nino", 40), A("giro_supino", 30), A("savasana", 60)] },
      { id: "piernas-4", n: "Zancadas", d: "Una pierna a la vez, con apoyo si lo necesitas.", min: 20, nivel: 2, seq: [A("llegada_pie", 40), A("sentadillas", 8), A("zancadas", 6), A("tadasana", 20), A("puntillas", 10), A("guerrero2", 25), A("cuadriceps", 25), A("isquios", 25), A("tadasana", 30)] },
      { id: "piernas-5", n: "Puente a una pierna", d: "Más carga, mismo control.", min: 20, nivel: 2, seq: [A("llegada_tumbada", 40), A("puente_pilates", 5), A("puente_una", 5), A("descanso_supino", 20), A("almeja", 12), A("lado_pierna", 10), A("patada_prona", 5), A("patada_mesa", 10), A("nino", 40), A("savasana", 50)] },
      { id: "piernas-6", n: "Piernas completas", d: "Todo junto, de pie y en el suelo.", min: 30, nivel: 2, seq: [A("llegada_pie", 40), A("sentadillas", 10), A("zancadas", 6), A("puntillas", 12), A("silla_pose", 30), A("puente_marcha", 6), A("puente_una", 5), A("almeja", 12), A("lado_pierna", 12), A("patada_mesa", 10), A("nino", 40), A("feliz_bebe", 40), A("savasana", 90)] }
    ] });

  /* ---------- PILATES 4 · INTERMEDIO ---------- */
  C.push({ id: "intermedio", t: "pilates", n: "Pilates intermedio", sub: "8 sesiones", nivel: "Intermedio", cuando: "Cualquier momento", musica: "M06", ritmo: [4, 5], color: "#57b9e0", gema: "turquesa",
    d: "Para cuando Fundamentos ya es tuyo: más repeticiones, el cien completo, ejercicios clásicos de la serie de colchoneta y transiciones fluidas. Cada sesión dura veinte o treinta minutos.",
    sesiones: [
      { id: "intermedio-1", n: "El cien completo", d: "Cien respiraciones de bombeo, a tu ritmo.", min: 20, nivel: 3, seq: [A("llegada_tumbada", 35), A("respiracion_costal", 30), A("cien", 10), A("rodada_atras", 5), A("circulo_pierna", 6), A("una_pierna", 6), A("doble_pierna", 5), A("spine_stretch", 4), A("nino", 35), A("savasana", 60)] },
      { id: "intermedio-2", n: "Serie abdominal", d: "Una y dos piernas, sin pausa.", min: 20, nivel: 3, seq: [A("llegada_tumbada", 35), A("cien", 8), A("una_pierna", 6), A("doble_pierna", 6), A("descanso_supino", 15), A("bicho_muerto", 6), A("teaser_prep", 4), A("puente_pilates", 5), A("rodillas_pecho", 30), A("savasana", 60)] },
      { id: "intermedio-3", n: "Espalda y natación", d: "Extensión con fuerza.", min: 20, nivel: 3, seq: [A("llegada_tumbada", 35), A("cien", 8), A("cisne_prep", 6), A("patada_prona", 6), A("natacion", 6), A("nino", 30), A("plancha_pierna", 4), A("plancha_lateral", 25), A("nino", 35), A("savasana", 60)] },
      { id: "intermedio-4", n: "Serie de lado", d: "Largo, estable y sin balanceo.", min: 20, nivel: 3, seq: [A("llegada_tumbada", 35), A("cien", 8), A("lado_pierna", 12), A("almeja", 12), A("plancha_lateral", 25), A("sirena", 30), A("puente_marcha", 5), A("savasana", 60)] },
      { id: "intermedio-5", n: "Clase de treinta", d: "La serie de colchoneta, adaptada.", min: 30, nivel: 3, seq: [A("llegada_tumbada", 40), A("respiracion_costal", 30), A("cien", 10), A("rodada_atras", 5), A("circulo_pierna", 6), A("una_pierna", 6), A("doble_pierna", 6), A("spine_stretch", 4), A("cisne_prep", 5), A("patada_prona", 5), A("lado_pierna", 10), A("almeja", 10), A("teaser_prep", 4), A("natacion", 5), A("plancha_pierna", 4), A("sirena", 25), A("savasana", 90)] },
      { id: "intermedio-6", n: "Plancha y control", d: "Hombros fuertes, centro firme.", min: 20, nivel: 3, seq: [A("llegada_sentada", 35), A("respiracion_costal_s", 30), A("plancha_ante", 30), A("nino", 25), A("plancha_pierna", 5), A("plancha_lateral", 25), A("pajaro_perro", 6), A("cisne_prep", 5), A("nino", 35), A("savasana", 60)] },
      { id: "intermedio-7", n: "Teaser", d: "Equilibrio sobre los isquiones.", min: 20, nivel: 3, seq: [A("llegada_tumbada", 35), A("cien", 8), A("rodada_atras", 6), A("teaser_prep", 5), A("descanso_supino", 15), A("doble_pierna", 6), A("spine_stretch", 4), A("puente_pilates", 5), A("rodillas_pecho", 30), A("savasana", 60)] },
      { id: "intermedio-8", n: "Clase completa de treinta", d: "Fluir de un ejercicio al siguiente.", min: 30, nivel: 3, seq: [A("llegada_tumbada", 35), A("cien", 10), A("rodada_atras", 6), A("circulo_pierna", 6), A("una_pierna", 6), A("doble_pierna", 6), A("spine_stretch", 4), A("cisne_prep", 5), A("natacion", 6), A("lado_pierna", 10), A("almeja", 10), A("plancha_pierna", 4), A("plancha_lateral", 25), A("teaser_prep", 4), A("puente_marcha", 5), A("sirena", 25), A("savasana", 90)] }
    ] });

  /* ---------- PILATES 5 · PÍLDORAS ---------- */
  C.push({ id: "pildoras_pilates", t: "pilates", pild: true, n: "Píldoras de pilates", sub: "5 a 10 minutos", nivel: "Para cualquier día", cuando: "Cuando lo necesites", musica: "M06", ritmo: [4, 5], color: "#8fe3d2", gema: "malaquita",
    d: "Sesiones cortas y sueltas: el centro, la postura en el escritorio, la espalda baja y las piernas cansadas.",
    sesiones: [
      { id: "pp-centro", n: "Centro exprés", d: "Siete minutos para el abdomen profundo.", min: 7, nivel: 1, seq: [A("llegada_tumbada", 25), A("respiracion_costal", 30), A("centro_activo", 4), A("toque_pie", 5), A("bicho_muerto", 4), A("puente_pilates", 4), A("rodillas_pecho", 25)] },
      { id: "pp-postura", n: "Postura en el escritorio", d: "Sentada y de pie, sin cambiarte de ropa.", min: 6, nivel: 1, seq: [A("llegada_silla", 25), A("respiracion_costal_s", 40), A("silla_hombros", 4), A("silla_gato_vaca", 5), A("silla_lat", 20), A("tadasana", 30), A("puntillas", 6), A("tadasana", 20)] },
      { id: "pp-lumbar", n: "Espalda baja", d: "Movilidad y centro, muy suave.", min: 8, nivel: 1, seq: [A("llegada_tumbada", 30), A("neutra_impronta", 4), A("puente_pilates", 4), A("rodillas_pecho", 35), A("pajaro_perro", 4), A("nino", 40), A("descanso_supino", 30)] },
      { id: "pp-piernas", n: "Piernas cansadas", d: "Para después de un día de pie.", min: 8, nivel: 1, seq: [A("llegada_tumbada", 25), A("circulo_pierna", 5), A("lado_pierna", 8), A("almeja", 8), A("piernas_pared", 90), A("savasana", 30)] }
    ] });

  // frases para los silencios largos y los cierres
  var FR = {
    presencia: ["Solo respira.", "Nota lo que cambia, sin buscar nada.", "Si la mente se va, vuelve al aire.", "Deja que el tiempo haga el trabajo.", "Suelta un poquito más con cada exhalación.", "Estás haciendo suficiente."],
    yin_salida: "Prepárate para salir despacio; el cuerpo puede sentirse frágil al moverse.",
    ultima: ["Última respiración aquí.", "Dos respiraciones más.", "Y suelta, despacio."],
    cambio: "Cambia de lado.",
    inicio: ["Bienvenida. Esta práctica es tuya: escucha a tu cuerpo por encima de mi voz.", "Bienvenida. Si algo duele, detente: el dolor nunca es parte del camino."],
    fin: ["Terminamos. Gracias por regalarte este tiempo.", "Aquí termina la práctica. Quédate el tiempo que quieras.", "Listo. Lleva esta calma contigo."],
    fin_noche: "Puedes quedarte aquí y dormir. Buenas noches.",
    // segunda frase de la apertura según el tipo de curso (la noche manda sobre el tipo)
    apertura: { yoga: "Llegamos despacio, con la respiración como guía.", pilates: "Hoy trabajamos desde el centro: control, precisión y respiración.", noche: "Esta práctica es para soltar el día." },
    // ánimo cálido a mitad de un ciclo largo (prioridad mínima: si la voz está ocupada, no se dice)
    animo: { yoga: ["A tu ritmo, con suavidad.", "Deja que la respiración mueva el cuerpo.", "Así, sin prisa."], pilates: ["Muy bien, a tu ritmo.", "Control, no fuerza.", "Sin prisa: la calidad importa más que la cantidad.", "Lo estás haciendo bien."] },
    // cuidado breve la primera vez que aparece un ciclo exigente
    seguro: { lumbar: "Cuida tu zona lumbar.", dolor: "Siempre sin dolor: si duele, detente." }
  };

  // condiciones de cuidado → etiquetas que se evitan (ver tomo movimiento_seguridad)
  var COND = {
    embarazo: { n: "Embarazo", evita: ["supino", "prono", "giro", "core_intenso", "flexion", "invertida"], nota: "Desde el segundo trimestre se evita estar boca arriba; nada de yoga ni pilates en calor; consulta con tu matrona o médico." },
    posparto: { n: "Posparto o diástasis", evita: ["core_intenso", "flexion"], nota: "Espera el alta de tu médico; si ves que el abdomen hace una «carpa» en la línea media, retrocede." },
    osteoporosis: { n: "Osteoporosis u osteopenia", evita: ["flexion", "giro"], nota: "Evitamos redondear la columna con carga y los giros profundos; espalda larga y bisagra de cadera." },
    glaucoma: { n: "Glaucoma o presión alta", evita: ["cabeza_abajo", "invertida"], nota: "Evitamos la cabeza por debajo del corazón; nunca aguantes el aire." },
    lumbar: { n: "Dolor lumbar", evita: ["extension"], nota: "Movimientos pequeños y sin dolor; si el dolor baja por la pierna o hay adormecimiento, consulta." },
    cuello: { n: "Cuello sensible", evita: ["cuello"], nota: "La cabeza queda apoyada en los ejercicios de abdomen." },
    rodillas: { n: "Rodillas sensibles", evita: ["rodillas"], nota: "Reemplazamos lo que carga las rodillas; usa una manta doblada cuando quieras arrodillarte." },
    munecas: { n: "Muñecas sensibles", evita: ["carga_munecas"], nota: "Cambiamos las posturas sobre las manos; puedes usar los puños o los antebrazos." }
  };

  window.MOV_DATOS = { P: P, C: C, FR: FR, COND: COND, v: "2026-11-07" };
})();
