# 0.2.0 · Duelo en el lecho

El encuentro se activa con E junto al Verdugo y una confirmación. Puedes pasar a un lado sin hablarle. Ambos caminos permiten tocar la campana. Este encuentro se resuelve una vez por partida.

## Primer intento

1. Selecciona una pierna con 5 o 6. Confirma con E. Un fallo también provoca la respuesta del Verdugo.
2. Durante el primer hachazo vertical, sal de la posición marcada con una cruz usando A o D. Completa el paso antes del impacto. Al esquivarlo se abre una oportunidad para acertar a la cabeza.
3. Prueba a cortar un brazo. El Verdugo suelta el hacha en cuanto lo pierde. Si prefieres dejarlo armado, el tercer ataque es un barrido total. Usa Espacio para bloquear o F en el último tramo dorado.
4. Al regresar consulta I y habla con Mara. Puedes tratar un sangrado con B y recuperar fuerzas con T. Una venda no regenera una extremidad.

| Control | Efecto |
| --- | --- |
| 1–6, flechas o clic | Elegir cabeza, torso, brazos o piernas. Derecha e izquierda se refieren al rival. |
| E, Enter o clic en Atacar | Resolver el ataque. El porcentaje indica acierto. |
| B / T | Venda o tónico. En combate consumen el turno. |
| H | Proponer una tregua una sola vez. El rechazo consume el turno. |
| A / D, flechas o clic en el suelo | Dar un paso. Para cruzar dos posiciones hacen falta dos pulsaciones. |
| Espacio durante la defensa | Bloquear. Se fija la defensa hasta el impacto. |
| F durante la defensa | Desviar. Pulsar antes de tiempo compromete la defensa. |
| Esc | Pausar. Desde la pausa, R vuelve al momento previo al encuentro. |
| E al terminar | Volver al lecho y aplicar el resultado. |

## Reglas del prototipo que se conservan

La referencia está en [el laboratorio web 0.7](PROTOTIPO_WEB.md), rivals.js y encounter.js. En el juego se ocultan los valores de vida. La 0.2.0 implementa un rival y el equipo de espada y escudo.

| Zona | Resistencia | Acierto inicial | Daño con espada |
| --- | ---: | ---: | ---: |
| Cabeza | 18 | 5 % | 13 |
| Torso | 185 | 48 % | 24 |
| Cada brazo | 40 | 82 % | 24 |
| Cada pierna | 36 | 84 % | 23 |

- Cada pierna perdida aporta 22 puntos de acierto a la cabeza. Tras esquivar el hachazo vertical, el acierto durante un turno es 70 %, 80 % o 90 % según las piernas perdidas. Cada brazo perdido aporta 16 puntos al torso.
- El hacha cubre una, dos y después tres posiciones. Comienza con 1.9 segundos de anticipación. El tiempo disminuye cada tres turnos hasta el 70 %. El bloqueo se vuelve más costoso. Un paso dura 160 ms, o 300 ms con una pierna. Sin piernas no se puede esquivar.
- F desvía durante los últimos 225 ms. Tres desvíos duplican el siguiente acierto. Un fallo conserva la carga. Perder el brazo de la espada impide desviar. Perder el otro reduce la eficacia del bloqueo.
- Un hachazo sin defensa hace 40 de daño y puede causar amputación (42 %) o sangrado (20 %). Los golpes defendidos no abren heridas nuevas. La espada puede provocar sangrado (60 %). Cada herida resta 4 durante los tres turnos siguientes. Una venda detiene todos los sangrados del personaje. El tónico recupera hasta 28.
- Un brazo disponible permite al rival dar puñetazos. Sin brazos todavía puede embestir si conserva alguna pierna. El combate termina por cabeza, torso, inmovilización de las cuatro extremidades o tregua. Acepta negociar si perdió el hacha y le queda como máximo la mitad de la resistencia del torso.
- Cada duelo usa una copia del cuerpo y las existencias. La victoria, inmovilización o tregua se aplican al volver al lecho. La derrota y el abandono restauran el punto anterior. Los sangrados avanzan por intercambios de combate. El movimiento en la costa se ralentiza con las lesiones de piernas y se mantiene una velocidad mínima para poder regresar.

## Archivos

La escena es `game/combat/duel.tscn`. Las reglas se prueban en `game/tests/duel.gd`. Para repetir las pruebas desde la raíz ejecuta `godot --headless --path game --fixed-fps 60 --script res://tests/duel.gd`.
