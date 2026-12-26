# Signs of Disturbance

**Godot 2D · 0.2.0 alpha · La campana hundida**

Una mañana en un pueblo costero. Elige una identidad, entra en una conversación ya empezada y reúnete con los vecinos para comer. Prueba a examinar la planta y el poste de mareas con personajes distintos.

![El lecho, guardia y respuesta del Verdugo](docs/Verdugo.jpg)

## Probar la 0.2.0

Puedes continuar una partida de la 0.1.2. Desde la plaza baja por la puerta entre las torres. Al llegar a la ribera gira a la izquierda y busca la segunda escalera junto al cobertizo de techo verde. El Verdugo está abajo. Acércate con E y elige desenvainar o camina a su alrededor para llegar a la campana. La bajamar permanece fija en esta prueba.

En duelo, **1–6** o clic eligen el blanco y **E** confirma. Durante la respuesta usa **A/D** para esquivar, **Espacio** para bloquear o **F** en el tramo dorado para desviar. **B** usa una venda, **T** un tónico y **H** propone una tregua. **Esc** pausa el combate. Al terminar, vuelve con Mara y revisa tus pertenencias con **I**.

Consulta la [guía del combate](docs/COMBAT.md) para conocer los riesgos y las condiciones de la tregua. El duelo se resuelve una vez por partida. Al perder o salir desde la pausa se vuelve al punto anterior.

## Abrir en macOS

1. En GitHub Desktop usa **File → Clone Repository → URL** con https://github.com/dngrflwrs/signs-of-disturbance. Si ya lo clonaste, abre ese repositorio y pulsa **Fetch origin**.
2. En **Current Branch** selecciona **godot**. Para actualizar en el futuro, pulsa **Fetch origin** y después **Pull origin** si aparece.
3. En el administrador de proyectos de Godot 4.8 estándar, selecciona **Importar** y elige [game/project.godot](game/project.godot). Abre el proyecto y pulsa **▶** o **F5**. En algunos teclados de Mac, usa **fn + F5**.

El proyecto usa GDScript y el renderizador Compatibility. No requiere .NET, Node ni complementos. Mantén esta copia en la rama godot mientras trabajas en el editor. La rama main conserva la web y GitHub Pages. Cierra el editor antes de cambiar de rama.

## Controles

| Acción | Tecla |
| --- | --- |
| Caminar o elegir | WASD o flechas |
| Confirmar o interactuar cerca de un punto | E, Enter o espacio |
| Abrir o cerrar las pertenencias | I |
| Volver o hacer pausa | Esc |

También puedes hacer clic en las opciones. El poema se desvanece automáticamente. Puedes adelantarlo con Enter, E, espacio o clic. Después hay dos segundos de negro. En el pueblo, el triángulo señala a tu personaje y los círculos indican interacciones. Camina al oeste o al muelle bajando entre las torres y girando a la derecha, deja la hogaza en una mesa y vuelve a interactuar con ella para comer. El cierre permite regresar al momento previo a la comida.

Hay **una ranura local** en `user://paso_v1.json`. Una partida nueva sustituye la anterior al aceptar la hogaza, después de un aviso. Se guarda al cambiar el pan de lugar, pausar o cerrar normalmente durante la exploración. Al regresar de un duelo resuelto se conservan las lesiones y los objetos gastados. El guardado del navegador se mantiene aparte. Los ajustes de pantalla y movimiento duran una sesión.

## Desarrollo

- [Diseño y decisiones](docs/GAME_DESIGN.md) · [Dirección artística](docs/ART_DIRECTION.md) · [Combate](docs/COMBAT.md)
- [Alcance y próximos hitos](docs/ROADMAP.md) · [Historial](docs/CHANGELOG.md) · [Prototipo web 0.7](docs/PROTOTIPO_WEB.md)

Se ha integrado el primer rival con sus capas originales. El protagonista y el paisaje siguen siendo provisionales. El equipo intercambiable, los otros rivales y las voces quedan pendientes. El proyecto se ha probado en Linux con Godot 4.8 estable. Para repetir las pruebas desde la raíz, si Godot está en el PATH, ejecuta `godot --headless --path game --script res://tests/smoke.gd`.

## Diálogos y ambiente en 0.1.2

![Poema, conversaciones y muelle en Godot](docs/Paso-de-la-Sal.jpg)

Los números eligen respuestas. La rueda o el trackpad sobre la conversación permiten consultar las líneas de esa conversación. El retrato aparece al lado del panel sin mover la cámara. En Ajustes puedes desactivar el ambiente o reducir el movimiento. Consulta los [créditos de las grabaciones](docs/SONIDO.md). Al volver al título después de la comida, observa el diagrama. Las partidas de 0.1.0 conservan el oficio y la elección de mesa y comienzan en la plaza para evitar coordenadas inválidas en la nueva costa.

Para editar las piezas, abre **res://world/village.tscn** y selecciona un hijo de **Plaza**. Consulta la [guía de piezas y sprites](docs/PIEZAS.md). La prueba de recorrido se ejecuta con `godot --headless --path game --fixed-fps 60 --script res://tests/coast.gd`.

La prueba de sonido, fundidos y panel interactivo se ejecuta con `godot --headless --path game --fixed-fps 60 --script res://tests/atmosphere.gd`.
