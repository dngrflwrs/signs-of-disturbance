# Signs of Disturbance · 0.7

[Mundo](https://dngrflwrs.github.io/signs-of-disturbance/#mundo) · [Duelo](https://dngrflwrs.github.io/signs-of-disturbance/#duelo) · [Maniquí](https://dngrflwrs.github.io/signs-of-disturbance/editor/)

Abre `index.html` en un navegador con WebGL. El juego se ejecuta sin conexión y sin instalar paquetes. En GitHub Pages se publica la raíz de `main`.

## Mundo · Paso de la Sal

El mapa cenital tiene tres encuentros opcionales, cinco cofres, un puente y ruinas. Los árboles son volúmenes geométricos vistos desde arriba. Se puede rodear a los rivales. Los rectángulos con sus nombres delimitan el espacio que ocupan.

| Control | Acción |
| --- | --- |
| WASD o flechas | Caminar. El río se cruza por el puente. |
| E | Abrir un cofre cercano, iniciar un encuentro o regresar al mapa al terminar. |
| I | Abrir o cerrar el inventario, equipar armas y usar consumibles. |
| Clic o toque | Caminar a un punto. Al elegir un cofre o enemigo, el personaje se acerca e interactúa. |
| Rueda o botones + y − | Acercar o alejar la cámara. |
| Ver todo | Consultar el registro de la partida. |

Prueba la primera caja junto al personaje, busca una maza en el aljibe al oeste y un estoque al otro lado del río. Cada cofre se abre una vez. Los objetos del mapa y los encuentros pertenecen a la misma partida. El estado se guarda en el navegador al explorar y al concluir el encuentro. Las heridas y el veneno avanzan por turnos de combate. Puedes curarte en el mapa antes de volver a pelear.

Si ganas, inmovilizas al rival o acuerdas una tregua, ese encuentro desaparece. Al perder, salir antes de terminar o recargar durante la pelea, vuelves al estado previo al encuentro. Reiniciar exploración borra la partida después de confirmar. La partida es local a este navegador y dirección del sitio. No se incluye en el archivo de ajustes.

## Duelo

Este laboratorio se puede usar sin afectar la partida de Mundo. Los mensajes de heridas y cambios de equipo aparecen dentro del escenario y se desvanecen. El registro del duelo conserva los mensajes durante el encuentro.

Elige un rival arriba del escenario. Cambiarlo reinicia el duelo. Puedes pulsar el modelo o la lista. Para vencer a un humano agota la resistencia de su cabeza o torso. Solo el abdomen es vital para la Hiladora. Las extremidades funcionan hasta que se pierden. Los humanos sin brazos hacen placajes de 7 de daño mientras conserven una pierna. Si pierden las cuatro extremidades, termina el duelo por inmovilización.

| Rival | Preparación inicial | Decisión |
| --- | ---: | --- |
| Centinela | 1.5 s | El escudo absorbe el 55 % del daño al torso. Una maza puede romper el brazo del escudo de un golpe. Si pierde primero la espada, golpea con el escudo. |
| Verdugo | 1.9 s | Esquivar el hachazo vertical baja el fallo de cabeza del 95 % al 30 % un turno. El barrido total cubre las tres posiciones. Al perder cualquier brazo, suelta el hacha y golpea con el puño libre. |
| Duelista | 1 s por corte | Cada tercer turno encadena dos cortes si tiene ambas dagas. Sus piernas son frágiles. Acepta una tregua al perder una daga. |
| Hiladora | 1.25 s | Alterna escupitajos y zarpazos. Cada pata perdida sube 12.5 puntos la probabilidad de exponer el apéndice un turno. Sin patas sigue escupiendo y queda expuesto permanentemente. Sin apéndice ataca con las patas. Si pierde el apéndice y las ocho patas queda inmovilizada. |

- **A / D** desplazan al protagonista una posición. El paso tarda 160 ms. Sal de las zonas marcadas antes del impacto.
- **Espacio** bloquea un golpe. El hacha hace daño considerable incluso al bloquear. Un barrido total cubre las tres posiciones.
- **F** desvía un ataque durante el tramo verde si tu posición está en peligro. Por defecto la ventana dura 225 ms. Si te adelantas, quedas expuesto. Con tres desvíos el arma se ilumina y el siguiente acierto hace daño doble. Fallar conserva la potencia.
- **M** activa o silencia los efectos. **Esc** pausa y reanuda un intercambio. Cambiar de pestaña también lo pausa. **R** reinicia el duelo.

Cada corte del ataque doble requiere una defensa propia. Las indicaciones 1/2 y 2/2 identifican el corte actual. Puedes combinar esquiva, bloqueo y parry. El turno avanza después del último golpe. El medio segundo de tu ataque queda fuera del tiempo de defensa. Cada tres turnos el tiempo de preparación disminuye un 10 % del valor inicial hasta el 70 %. Los placajes añaden 180 ms. El bloqueo cuesta un punto adicional cada tres turnos hasta cuatro extra, salvo para puños, empujones y placajes. La esquiva completa y el parry evitan el daño del impacto. El escupitajo admite solo esquiva y bloqueo.

## Acciones y estados

- **Examinar** anticipa el ataque y muestra pistas. Perder una parte puede cambiar el ataque previsto. **Inventario** muestra equipo, consumibles y heridas. Ambas consultas son gratuitas.
- **Objeto** gasta el turno. En el laboratorio empiezas con dos vendas que detienen todos los sangrados, un antídoto y un tónico que restaura 28 de salud.
- **Hablar** permite un intento por duelo. El Centinela acepta retirarse si perdió el escudo y sufrió una herida en el torso. El Verdugo debe haber perdido el hacha y al menos la mitad de la resistencia del torso. Tras cortar dos patas, gritar puede exponer el apéndice de la Hiladora. Intentarlo provoca una respuesta salvo que haya tregua.
- **Registro del duelo** conserva los eventos desde el último reinicio. **Balance de prueba** muestra la resistencia inicial y el daño normal con el equipo actual. La vida restante permanece oculta.

El protagonista empieza con 100 de salud. Un golpe sin defender puede amputar una extremidad o causar sangrado. Una pierna perdida aumenta el paso a 300 ms, dos impiden esquivar. Sin brazo derecho se pierden el arma, el parry y la carga. Se puede golpear con escudo (12) o con el cuerpo (7). Sin brazo izquierdo cubrirse deja pasar el 60 % del daño.

| Ataque recibido | Sangrado | Amputación |
| --- | ---: | ---: |
| Espada | 60 % | 12 % |
| Hacha | 20 % | 42 % |
| Daga | 78 % | 4 % |
| Garra | 35 % | 0 % |

Cada herida 🩸 resta 4 por turno a la zona del rival o a la salud del protagonista. El veneno siempre se aplica al recibir el escupitajo sin defensa y resta 6 por turno. Ambos duran tres turnos a partir del siguiente intercambio. Repetir un efecto en el mismo sitio renueva su duración. En un ataque doble solo se descuentan los efectos al final del segundo golpe.

| Zona | Centinela | Verdugo | Duelista | Hiladora |
| --- | ---: | ---: | ---: | ---: |
| Cabeza o apéndice | 12 | 18 | 10 | 23 |
| Torso o abdomen | 155 | 185 | 135 | 145 |
| Brazo derecho / izquierdo | 36 / 34 | 40 / 40 | 30 / 30 | — |
| Cada pierna o pata | 52 | 36 | 20 | 18 |

| Arma del jugador | Cabeza | Torso libre | Brazo o apéndice | Brazo del escudo | Pierna o pata | Sangrado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Espada | 13 | 24 | 24 | 10 | 23 | 60 % |
| Maza | 21 | 18 | 16 | 34 | 18 | 5 % |
| Estoque | 16 | 25 | 18 | 8 | 16 | 40 % |

El torso protegido por el escudo no sangra por ese impacto. La carga duplica el daño antes de aplicar la protección y redondear hacia abajo.

## Probabilidades iniciales de fallo

| Blanco | Centinela | Verdugo | Duelista |
| --- | ---: | ---: | ---: |
| Cabeza | 95 % | 95 % | 97 % |
| Torso | 78 % | 52 % | 70 % |
| Brazo derecho | 15 % | 18 % | 28 % |
| Brazo izquierdo | 35 % | 18 % | 28 % |
| Cada pierna | 20 % | 16 % | 30 % |

Cada pierna amputada reduce el fallo de cabeza en 22 puntos porcentuales para el Centinela y el Verdugo, y 34 para el Duelista. Durante la apertura especial del Verdugo cada pierna resta 10 puntos. Cada brazo amputado reduce el fallo de torso en 16 puntos, salvo el brazo del escudo del Centinela. Sin el escudo, el fallo base del torso pasa a 20 % y se elimina la amortiguación del daño. El daño parcial conserva la función de la extremidad hasta su amputación.

La Hiladora tiene 99 % de fallo en el apéndice, que baja al 5 % al exponerlo. Al destruirlo, el fallo de abdomen baja del 62 % al 12 %. Las patas tienen del 16 al 25 % de fallo según su posición.

## Pruebas y ajustes

Ejecuta `node tests/rivals.mjs` para verificar las reglas y `node tests/balance.mjs` para comparar estrategias. La simulación bloquea cada ataque desde el centro y permite cambiar de arma gratis. Cada ruta se ejecuta 5,000 veces con una semilla fija. La mediana mide los turnos teóricos para vencer aunque se agote antes la salud. El porcentaje de supervivencia sí exige llegar vivo al final. No estima el desempeño de jugadores reales.

En **Probabilidad de fallo** y **Ritmo y efectos** puedes ajustar las probabilidades, los tiempos y los parries necesarios para cargar por separado para cada rival. También puedes mostrar el fallo efectivo de cada zona. Las ayudas, la animación en reposo, los efectos visuales y el audio son comunes.

**Configuración de pruebas** exporta los ajustes de los cuatro rivales y las tres guardias humanas, la selección actual, el estado del editor y el sonido. Importar el JSON reinicia el duelo. Las configuraciones de la versión 0.4 se aplican al Centinela y conservan los ajustes de los demás. Las de 0.5 añaden la Hiladora con valores iniciales. El navegador guarda las preferencias localmente cuando el almacenamiento está disponible.

## Componer y dibujar

El selector de maniquí permite elegir los tres humanos y sus armas. La Hiladora solo está disponible en Duelo. Los botones de pose del Verdugo y el Duelista reutilizan fotogramas de sus ataques. Para el hacha, coloca las manos sobre el mismo mango con la derecha más cerca del filo. En poses extremas las manos pueden superar la longitud del mango.

- Arrastra para girar la cámara. Usa la rueda para acercarte y Mayús + arrastre para mover el encuadre. El botón de casa restablece la cámara.
- Las poses Guardia, Alzada, Estocada y Bloqueo usan exactamente los ángulos de los cuatro archivos de Santiago. La cámara inicial del editor también conserva su encuadre. Elige un maniquí base. Haz clic sobre una pieza o elige una articulación en la lista. Las rotaciones son locales. El esqueleto admite poses exageradas y no impone límites anatómicos ni evita intersecciones. Comprueba también el perfil.
- La barra inferior alterna entre anticipo e impacto. Puedes pausar, ajustar las articulaciones y exportar esa pose individual. Las secuencias usan las dos poses predefinidas de cada ataque.
- En Equipo y dibujo elige volumen, contorno o silueta. Quita el equipo y los ejes si quieres. PNG conserva la proporción del visor y tiene 2400 px de lado largo. El fondo es transparente por defecto. La cuadrícula y la selección se excluyen del PNG.
- Exportar secuencia genera una fila de dos cuadros de 960 px de lado largo. El anticipo va a la izquierda y el impacto a la derecha. Para repetir un encuadre conserva el tamaño de la ventana.
- Guarda poses en JSON para intercambiarlas. La copia del navegador es de conveniencia y puede perderse al borrar los datos locales.

**Usar guardia** abre el duelo con el rival del editor y guarda su postura y proporciones para ese rival. Para cambiar la orientación del cuerpo usa la articulación Cuerpo entero. La cámara y el equipo del rival se conservan. El daño se resuelve por zona, sin simular colisiones de armas. La visualización oculta las extremidades completas, sin física de miembros desprendidos. Las poses y los efectos se mantienen reutilizables para sprites 2D. La respiración del protagonista y las partículas del duelo se excluyen de las exportaciones.

## Proyecto

- `world.js` conecta los encuentros con el mapa, el inventario, el historial y el guardado.
- `terrain.js` dibuja el plano en Canvas y define los obstáculos. `world.css` presenta el mapa y los mensajes.

- `rivals.js` define perfiles, probabilidades, secuencias de ataque y resolución de la defensa. Puedes verificar sus reglas con `node tests/rivals.mjs`.
- `rig.js` contiene la geometría, las articulaciones, las poses y las animaciones.
- `spider.js` crea la Hiladora y articula sus patas y apéndice.
- `encounter.js` controla las heridas, los objetos, el diálogo y el registro.
- `studio.js` controla el editor, la exportación y el combate.
- `effects.js` crea los sonidos con Web Audio y dibuja los efectos sobre un lienzo independiente.
- `studio.css` e `index.html` definen la interfaz.
- `three.js` contiene una compilación local de Three.js 0.160.1 bajo licencia MIT, incluida en su encabezado.
