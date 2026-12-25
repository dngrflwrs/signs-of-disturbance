# Paso de la Sal · Preparación del primer lote de sprites

## Construir en el editor

Abre `res://world/village.tscn` en la vista 2D. Selecciona un hijo de **Plaza** en el árbol de la izquierda y usa **W** para moverlo. La escena principal muestra una instancia del pueblo. Edita el archivo del pueblo para conservar los cambios. Prueba la partida completa con **F5**.

- La posición de **Huesped** marca el inicio de una partida nueva. Continuar recupera la posición guardada.
- Arrastra las escenas de `res://world/pieces/` a **Plaza** para añadir elementos. Las piezas decorativas se pueden duplicar. Para añadir decoración a partir de un objeto interactivo, deja vacío **Interaction** en la copia. Los identificadores de interacción son únicos.
- Las instancias de **Casa** y **Olivo** tienen tres estilos provisionales. Asigna un PNG transparente a **Artwork** para cambiar el dibujo y ajusta **Offset** para alinear su base. El origen de la textura es el centro inferior. Las unidades equivalen a píxeles del juego a resolución lógica. El dibujo de prueba se conserva al quitar la textura.
- Abre la escena de la pieza para editar **Huella**. Los cambios se aplican a sus instancias. Para una huella distinta, guarda una copia de la escena y haz único el recurso de colisión antes de modificarlo.
- En **Bordes → Orilla** se edita la frontera transitable. El terreno, la escalera y el muelle aún se dibujan en `coast.gd`. Rediseñar la costa exige ajustar ambos. Mover casas, vegetación, personajes y mobiliario se hace en la escena.

## Propuesta para Photoshop

Primero prueba una casa, un olivo, una mesa y un tramo de muralla. Comprueba la lectura de la silueta, la escala y el contraste junto al huésped antes de producir variantes. Conserva los PSD por capas. Exporta PNG con transparencia a la escala del juego. Para trabajar al doble de resolución, duplica las medidas de lienzo y reduce al exportar.

| Pieza | Lienzo sugerido | Huella actual | Capas que conviene separar en el PSD |
| --- | --- | --- | --- |
| Casa | 304 × 232 | 220 × 94 | Fachada, tejado, puerta, ventana, macetas, chimenea, sombra |
| Olivo | 192 × 160 | 31 × 22 | Tronco, copa, fruto, sombra |
| Mesa | 120 × 64 | 110 × 40 | Madera, mantel, vajilla. El pan se dibuja en el juego. |
| Muralla | 160 × 96 | 151 × 46 | Piedra, remate, musgo |
| Torre | 232 × 400 | 122 × 80 | Cuerpo, almenas, campana, tela |
| Arco | 192 × 224 | Paso libre | Dintel, arco, escudo. Deja el vano transparente en el PNG. |
| Habitante | 48 × 72 | 32 × 22 | Silueta, ropa, pelo |

Las medidas de lienzo son orientativas. Si quedan 12 px por debajo de los pies para la sombra, usa **Offset Y = 12**. Mantén las sombras orientadas hacia la derecha y abajo. El arte sustituible actual es una textura por pieza. Una colección de variantes de tejados y ventanas puede combinarse en Photoshop antes de exportar. La animación de un sprite personalizado del protagonista queda pendiente.

## Profundidad

Mantén el punto de apoyo a nivel del suelo. Las copas cubren a quien camine detrás. El arco se dibuja sobre el personaje y las dos torres delimitan el paso. La opacidad del escenario se conserva. Antes de aprobar un edificio grande, recorre sus cuatro lados y comprueba que la ruta resulte comprensible al entrar y al salir.

## Video opcional

En `main.tscn` selecciona **SignsOfDisturbance** y arrastra un archivo Ogg Theora (.ogv) a **First Bite**. La primera comida admite un plano breve y conserva la proporción del video. E, Enter, espacio o Esc permiten omitirlo. Sin archivo asignado se pasa directamente a la conversación. Usa únicamente grabaciones que quieras incluir en el proyecto público.
