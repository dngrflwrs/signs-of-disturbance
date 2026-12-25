# Signs of Disturbance

**Godot 2D · 0.1.0 alpha · Paso de la Sal**

Una mañana en un pueblo costero. Elige una identidad, entra en una conversación ya empezada y reúnete con los vecinos para comer. Prueba a examinar la planta y el poste de mareas con personajes distintos.

## Abrir en macOS

1. En GitHub Desktop usa **File → Clone Repository → URL** con https://github.com/dngrflwrs/signs-of-disturbance. Si ya lo clonaste, abre ese repositorio y pulsa **Fetch origin**.
2. En **Current Branch** selecciona **godot**. Para actualizar en el futuro, pulsa **Fetch origin** y después **Pull origin** si aparece.
3. En el administrador de proyectos de Godot 4 estándar, selecciona **Importar** y elige [game/project.godot](game/project.godot). Abre el proyecto y pulsa **▶** o **F5**. En algunos teclados de Mac, usa **fn + F5**.

El proyecto usa GDScript y el renderizador Compatibility. No requiere .NET, Node ni complementos. Mantén esta copia en la rama godot mientras trabajas en el editor. La rama main conserva la web y GitHub Pages. Cierra el editor antes de cambiar de rama.

## Controles

| Acción | Tecla |
| --- | --- |
| Caminar o elegir | WASD o flechas |
| Confirmar o interactuar cerca de un punto | E, Enter o espacio |
| Abrir o cerrar las pertenencias | I |
| Volver o hacer pausa | Esc |

También puedes hacer clic en las opciones. El poema avanza a tu ritmo. Después hay dos segundos de negro. En el pueblo, el triángulo señala a tu personaje y los círculos indican interacciones. Camina al oeste o al este, deja la hogaza en una mesa y vuelve a interactuar con ella para comer. El cierre permite regresar al momento previo a la comida.

Hay **una ranura local** en `user://paso_v1.json`. Una partida nueva sustituye la anterior al aceptar la hogaza, después de un aviso. Se guarda al cambiar el pan de lugar, pausar o cerrar normalmente durante la exploración. El guardado del navegador se mantiene aparte. Los ajustes de pantalla y movimiento duran una sesión.

## Desarrollo

- [Diseño y decisiones](docs/GAME_DESIGN.md) · [Dirección artística](docs/ART_DIRECTION.md) · [Combate](docs/COMBAT.md)
- [Alcance y próximos hitos](docs/ROADMAP.md) · [Historial](docs/CHANGELOG.md) · [Prototipo web 0.7](docs/PROTOTIPO_WEB.md)

Esta primera entrega nativa usa geometría provisional. El combate, el inventario de equipo, las voces y los efectos sonoros quedan pendientes de migración o desarrollo. El proyecto se ha probado en Linux con Godot 4.8 estable. Para repetir las pruebas desde la raíz, si Godot está en el PATH, ejecuta `godot --headless --path game --script res://tests/smoke.gd`.
