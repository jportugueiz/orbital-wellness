# Manual de Wellness

Por orden expresa de Portu, el reparto adelante/atrás e izquierda/derecha, las distancias, los solos, los recorridos continuos y el rango vertical rigen en CADA sección de Wellness: Estudio, Sound Healing, Baño, Yoga, Chakras, Mudras, Instrumentos, Música, Respirar y Universo, siempre que se reproduzca audio espacial. La regla de solo se aplica cuando existe un solo musical.

## Alcance y autoridad · 15 de diciembre de 2026

Esta edición reúne las órdenes expresas de Portu recogidas en [AGENTS.md](AGENTS.md). Falta identificar con certeza el manual completo anterior. Esta recopilación conserva las instrucciones particulares de cada sección y deja abiertas las cuestiones sin respaldo. Solo Portu puede aprobar excepciones, modificaciones o revocaciones. Cada autorización vale únicamente para el cambio indicado.

La orden **WELLNESS-MANUAL-UNICO** abarca todas las plataformas y versiones, Sound Healing, las diez canciones importadas, las experiencias, el contenido futuro y las herramientas de generación e instalación.

Antes de implementar, regenerar o instalar, leer el manual vigente, identificar la instrucción aplicable a cada comportamiento y verificar el resultado contra ella. Si falta una instrucción, hay versiones contradictorias o existe cualquier duda sobre el manual, detener el cambio y consultar a Portu. El silencio, una petición general de corrección y los valores del código carecen de autoridad para resolver esas dudas.

## Sound Healing Auto

**Descenso frontal aprobado por Portu para Orbital 2 (15-12-2026).** La referencia es la segunda pasada de `Shaker-caida-acerca-aleja.wav`, probada después con Dunes. En este gesto la fuente empieza delante, a 0° físicos y 0,80 m del centro de escucha, y termina a −65° y 1,00 m tras cuatro segundos. El ángulo y el radio siguen juntos la curva suave `u²(3−2u)`, donde `u` avanza de 0 a 1. El refuerzo inferior se deriva por oído de la diferencia espectral del KU100 medido respecto al frente, con factor 0,55 y límite de ±4 dB antes de la ponderación en frecuencia. La referencia reproducible está en [el render de la comparación](estudio-escritorio/guiones-healing/shaker-caida-distancias.py). Portu percibió un efecto leve. Esta aprobación corresponde al gesto probado y conserva la distinción entre sus parámetros y los recorridos y distancias propios de cada canción.

Conservar los planes de las 19 canciones, sus distancias y sus solos. AInstein mueve únicamente los tramos quietos con figuras del banco oficial. Esto incluye acompañamiento y graves. Queda sustituida la antigua indicación de mantener una cama inmóvil. Se prohíbe añadir un giro global, regenerar los planes o extender esta intervención al modo Manual.

**Comprobación.** Comparar cada plan y sus distancias con el original. Localizar los intervalos antes quietos y comprobar que solo allí se añadió movimiento. Verificar que los solos y los demás tramos conservan sus recorridos y que Manual sigue intacto. Se admite el ajuste de altura durante la reproducción autorizado por Portu para satisfacer el reparto vertical.

**Aplicación del descenso frontal.** Portu eligió aplicar el refuerzo inferior cuando el recorrido existente pasa de frente hacia abajo. El motor usa la elevación física y el sentido de marcha de cada fuente. El ángulo, radio y reloj siguen siendo los de la figura. Los cuatro segundos y la apertura de 0,80 a 1,00 m describen la muestra de referencia.

## Banco y tiempo musical

AInstein elige según el audio y las reglas de la sección. El único banco contiene los 47 movimientos originales y los 31 de [movimientos31_xyz.json](ainstein-orden-20261212/movimientos31_xyz.json). Se excluyen los 15 experimentales. El tope es de 175 °/s. Compartir figuras con DJ no autoriza a trasladar sus criterios de dirección, velocidades por sección ni porcentajes de distribución.

| Obra | Regla que debe verificarse |
| --- | --- |
| Rua, versión aprobada | Ejecutar el banco al 56,25 % de la velocidad de la comparación de tres minutos. Conservar el tempo musical. |
| High Valley | Seguir el reloj del plan propio de Sound Healing y sus frases musicales. La reducción de Rua es exclusiva de Rua. |

## Recorrido espacial y escucha

La cabeza es la referencia de escucha. El sonido puede cruzar el centro tantas veces como marque su trayectoria y pasar por encima o por debajo. Evitar singularidades numéricas sin desplazar la fuente. Queda prohibido desviarla, frenarla o imponer un radio de exclusión. La vista superior debe proyectar la posición 3D real, incluida la altura.

El motor espacial de Orbital renderiza todo desplazamiento en 3D. Se prohíbe el paneo estéreo en todos los modos, efectos, transiciones y rutas de respaldo. Tampoco se permiten teletransportes ni fundidos entre lugares separados.

1. Al separarse, el sonido parte de la posición compartida y sigue sonando durante el trayecto. Completa el regreso hasta la posición del grupo en movimiento.
2. En espejo, recorrer la ida y la vuelta completas. Durante el tramo opuesto, si el grupo está en (x, y, z) respecto de la cabeza, la pista está en (−x, −y, −z) en ese mismo instante, con igual radio y rapidez.
3. En la secuencia de figuras, terminar cada recorrido antes de enlazar el siguiente.
4. Si se elige otro movimiento durante la reproducción, conservar el audio activo. Viajar desde la posición audible actual hasta el inicio de la figura elegida. Iniciar su reloj al llegar. Si cambia de nuevo la selección durante el enlace, partir del punto ya alcanzado. Mantener la ficha y el motor en la misma posición.

**Comprobación.** Usar la trayectoria del oyente como referencia. Comparar las coordenadas de salida, unión y regreso con las del grupo en cada instante correspondiente. Durante el espejo, la suma de ambos vectores relativos debe ser cero. Comprobar la continuidad del audio, la posición representada y el inicio del reloj también al cambiar dos veces de movimiento durante un enlace.

## Motores de escritorio

**Orbital 1** designa el motor aprobado KU100 con Reflector y Altura. **Orbital 2** designa la evolución compartida con DJ, con campo cercano por oído, armónicos de sala y ajustes de cara, nuca, paso inferior y mentón. Estos nombres identifican motores. La selección de motor y los cambios de recorrido, distancia, velocidad, nivel o mezcla requieren instrucción expresa de Portu.

## Fuentes históricas y cuestiones pendientes

El [criterio de IAH para Sound Healing](jorge_soundhealing/_src/iah_healing_criterio.js) se presenta como borrador v2 del 20 de noviembre. Sus umbrales de solo, velocidades y repartos carecen de confirmación como reglas actuales de Wellness. El [manual de experiencia 8D](jorge_soundhealing/docs/MANUAL_EXPERIENCIA_8D.md) recoge criterios de DJ y distingue el pulso de Sound Healing. Ninguno acredita por sí solo la versión integral vigente de Wellness.

Quedan pendientes de identificación la versión completa autorizada por Portu, las referencias exactas de los planes originales y la comparación de Rua. Esta edición tampoco establece valores adicionales de mezcla, distancias o velocidades ni completa las instrucciones particulares de Manual, las diez importaciones o las experiencias. Consultar a Portu antes de intervenir donde falte respaldo.

## Órdenes directas posteriores recogidas para revisión conjunta

En todo Wellness, por aclaración de Portu, AInstein completa cada figura y reparte los recorridos de forma pareja por delante, detrás, izquierda, derecha, arriba y abajo. El 20 % mencionado para la altura es una referencia orientativa. Se evalúa el conjunto de recorridos audibles y sus tramos sostenidos para detectar predominio de una zona. Cada figura conserva su geometría. El piso es −90°, la referencia frontal de la cara es −38° y el techo es +45°.

En Auto se respeta el plan de cada canción. En Manual se puede seleccionar y mover una fuente. Las figuras asignadas expresamente por el usuario continúan aunque cambie de modo. Las fichas pueden coincidir entre sí y con la cabeza. La música seleccionada se repite hasta que el usuario la detenga. Cuidar las entradas, salidas y cambios de sección para evitar golpes, cortes y clipping.

Las experiencias se ofrecen con guiones previamente aprobados. Sonidos, recorridos y transiciones se fijan en el guion. AInstein opera la experiencia y ajusta la intensidad solicitada. Cada escena respeta la ubicación física de sus fuentes y las familias de la biblioteca: mar a nivel del agua, aves volando a la altura correspondiente. La música acompaña en segundo plano y las salidas son suaves.

La edición para revisión recoge reglas de comportamiento sonoro. Las indicaciones particulares de una demo requieren autorización expresa para convertirse en reglas generales.

## Reparto horizontal, distancias y solos

La regla histórica atribuida expresamente a Jorge para Sound Healing pide equilibrio global izquierda/derecha y adelante/atrás. Se evalúan dos ejes independientes desde la cabeza. El criterio documenta media ponderada por nivel audible y protagonismo, con objetivo cero y tolerancia ±0,05 por eje. Para cada viajero o solista documenta hasta 60 % de su tiempo audible en un lado y un cruce por eje cada 20 segundos audibles aproximadamente. Verificar por canción, sección y pista. Portu aprobó el reparto horizontal, los límites por viajero o solista y las distancias por función el 15 de diciembre y extendió estas reglas a todas las secciones de Wellness. La orden vertical posterior figura en la sección anterior.

La orden directa es conservar las distancias de cada plan. Las referencias aprobadas en metros desde el oyente: posición base 1,65, acompañamiento 1,80, grave 1,60, viajero 1,25 y solista 1,10. Distinguir esas referencias del radio instantáneo durante una figura.

Solo los solos viajan solos. El plan conserva los solos existentes. Al separarse, la pista sale sonando desde el grupo, completa su figura y vuelve al grupo en movimiento. Durante un espejo mantiene el radio y la rapidez del grupo en la posición opuesta. La separación y el regreso mantienen la continuidad del nivel. El criterio histórico distingue detección de solo y entrada instrumental con figura; sus umbrales requieren cotejo antes de aplicarlos al conjunto de Wellness.

## Canciones por pistas de Sound Healing — referencia Valley

Por indicación de Portu, conservar la formación espacial de Valley mientras el tren viaja. Compartir el recorrido permite que cada instrumento mantenga su puesto y su radio. En estas canciones el tope de velocidad angular es 95°/s, incluidas la salida y la vuelta. El banco sigue teniendo 78 figuras y el piso es −90°. Cada frase puede recibir un tratamiento distinto: solo un solista puede salir, y puede hacer un espejo, completar otra figura o permanecer en su puesto. Un espejo completo mantiene el radio del tren en el tramo opuesto. Toda salida parte del asiento audible y termina en el asiento del tren en movimiento.

Por orden de Portu, cada fuente conserva la velocidad de su recorrido aunque llegue tarde. El reloj espacial puede acumular retraso. Ningún enlace, regreso al grupo ni cambio de ciclo debe acelerar para recuperar ese tiempo.

## Canciones 8D de Sound Healing — versiones grabadas por pistas

No hay un máximo de espejos por canción. Se evalúan todas las frases solistas. Una salida también puede ser un vuelo propio del instrumento, con una figura del banco, continuidad audible y regreso al grupo. La disponibilidad de espejos no obliga a aplicarlos en todas las frases.

Portu amplió la dirección de las canciones por pistas: todo instrumento audible, incluido el acompañamiento, debe tener ocasión de protagonizar un vuelo amplio de una a tres figuras completas. Elegir sus ventanas con el inventario de señal de la pista. También se permiten exhibiciones simultáneas de conjunto, rondas y juegos de seguimiento donde las pistas siguen al líder y después invierten orden y sentido. La fila con retardo es propia de ese juego. Fuera de él se conserva la formación de la canción. Mantener entradas y vueltas continuas, las distancias y el límite de velocidad de Sound Healing.

Por orden de Portu, cada canción tiene tres versiones espaciales preparadas fuera del reproductor. Cada guion fija desde el principio hasta el final los tiempos de grupo, el instrumento solista, su salida y su regreso. Al cargar una canción se elige una de sus tres versiones al azar. En Auto se lee la versión guardada con el reloj de la canción. AInstein y la app no seleccionan solos ni generan figuras durante la escucha. Manual permite intervenir y Auto retoma la misma versión. Esta orden específica sustituye la dirección automática anterior para estas canciones.
