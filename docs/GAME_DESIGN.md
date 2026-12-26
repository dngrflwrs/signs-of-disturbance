# Diseño y decisiones

El jugador llega en mitad de una vida reconocible. La familiaridad de un gesto puede contrastar con la extrañeza de una conversación. El pueblo tiene valor para sus habitantes incluso después de descubrir el origen del mundo.

## Responsabilidad

El vínculo inicial es involuntario para ambas partes. La historia permite aprender lo que está en juego. Si una decisión va a tener un costo personal, el jugador debe poder anticipar el riesgo y contar con una alternativa practicable. Evitar los juicios retrospectivos por acciones obligatorias y los medidores ocultos de maldad.

En el prólogo se puede recordar una respuesta o pedir contexto, llevar el pan a cualquiera de las mesas, cambiar de idea y participar en la canción o escuchar. Ninguna opción castiga al jugador. El detalle de los dos golpes muestra familiaridad corporal sin introducir una voz del huésped que explique su vida.

## Conocimiento

Las observaciones proceden del oficio y la biografía del huésped. Las voces narrativas funcionan por separado. Para probar esta distinción se usan el poste de mareas, el arbusto y un objeto personal. El médico, el topógrafo y la boticaria, sus edades y las conversaciones son provisionales.

A futuro, recordar permite recuperar una capacidad del huésped y aprender permite adquirir una nueva. La misma acción, como vendar, puede llegar por ambas vías. Probar primero una acción común antes de diseñar árboles enteros.

## Base técnica

- Se eligió Godot 4 con GDScript para continuar como juego de escritorio. Resolución lógica de 1280 × 720 y relación 16:9. El mundo y la interfaz se dibujan por separado.
- `game/main.gd` coordina las escenas y el diálogo inicial. `game/core/hosts.gd` contiene los perfiles. `game/core/session.gd` mantiene la partida y valida el guardado. `game/core/controls.gd` registra acciones de teclado.
- `game/world/village.gd` contiene la primera zona, sus obstáculos y los puntos de interacción. `game/ui/interface.gd` dibuja las pantallas y define las áreas de clic.
- Para la segunda zona separar datos del mapa, representación y eventos. Para el duelo incorporar una escena propia y reglas que se puedan probar sin interfaz. Conservar los identificadores del guardado al ampliar los perfiles.

## Revisión 0.1.1

La plaza está en la parte alta de la costa. Dos torres enmarcan el descenso a la ribera y a un muelle sobre pilotes. Las ruinas mar adentro anticipan la zona de bajamar. El nivel del agua todavía es fijo.

La composición del mapa se guarda en `game/world/village.tscn`. El relieve y el dibujo provisional de cada pieza se separan en `coast.gd` y `piece.gd`. El controlador `village.gd` conecta cámara, movimiento y zonas interactivas. El historial conserva hasta 48 entradas durante la sesión de exploración y se limpia al volver al menú. El guardado conserva anfitrión, elección de mesa, posición de exploración y progreso del diagrama.

## Revisión 0.1.2

La apertura usa los dos versos de COMMON para todos los huéspedes. Los poemas individuales se conservan como borradores en hosts.gd. Tras 1.5 segundos de entrada, 4.3 de lectura y 1.35 de salida se mantienen los dos segundos en negro. El sonido de la costa comienza antes de que aparezca el pueblo.

El historial ahora pertenece a la conversación en curso. Al cerrarla se vacían tanto el registro como el texto visible. El retrato acompaña al panel flotante y queda fuera de su columna de texto. La cámara sigue al personaje hasta el muelle y no se reencuadra al hablar.

## Revisión 0.2.0

La campana es un motivo para visitar el lecho con dos rutas válidas. El jugador puede caminar alrededor del Verdugo o hablarle y desenvainar. La amenaza se explica antes de comprometerse. La elección no se puntúa. La reacción posterior de Mara depende de las lesiones, de la tregua o del sonido de la campana.

La bajamar está fija para esta prueba. La nueva ruta se abre junto al cobertizo al oeste de Silvio. La composición sigue en village.tscn. Condition representa el estado del cuerpo y los consumibles. Session guarda ese estado junto con el resultado y la campana. Las partidas antiguas se cargan con el cuerpo intacto, dos vendas y un tónico. Los eventos del duelo se resuelven en una copia aparte.
