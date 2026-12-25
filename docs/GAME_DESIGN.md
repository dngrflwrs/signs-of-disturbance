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
