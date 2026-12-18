# Signs of Disturbance · 0.2

Editor de maniquíes para ilustrar sprites 2D y laboratorio de combate en tres posiciones. Abre index.html con un navegador con WebGL. No requiere Node, paquetes ni servidor. Para GitHub Pages usa main, directorio raíz. La ruta editor/ abre el editor. El duelo se abre desde la pestaña Duelo o index.html#duelo.

## Componer y dibujar
- Arrastra para girar la cámara. Usa la rueda para acercarte y Mayús + arrastre para mover el encuadre. El botón de casa restablece la cámara.
- Elige un maniquí base. Haz clic sobre una pieza o elige una articulación en la lista. Las rotaciones son locales. El esqueleto admite poses exageradas y no impone límites anatómicos ni evita intersecciones. Comprueba también el perfil.
- Usa la barra inferior para buscar un instante de la animación. Al cambiar una articulación en pausa ese fotograma se convierte en el punto de partida. Los extremos finales de los movimientos son predefinidos.
- En Equipo y dibujo elige volumen, contorno o silueta. Quita el equipo y los ejes si quieres. PNG conserva la proporción del visor y tiene 2400 px de lado largo. El fondo es transparente por defecto. La cuadrícula y la selección se excluyen del PNG.
- Exportar secuencia genera 4 columnas × 2 filas en orden de lectura. Cada cuadro tiene 960 px de lado largo. Son ocho instantes de referencia, no intervalos uniformes. Para repetir un encuadre conserva el tamaño de la ventana.
- Guarda poses en JSON para intercambiarlas. La copia del navegador es de conveniencia y puede perderse al borrar los datos locales.

## Duelo
Usar como guardia del rival reinicia el duelo y aplica la postura y proporciones. La orientación de la cámara y las armas del duelo son fijas. Para cambiar la orientación del cuerpo usa la articulación Cuerpo entero. Si omites este paso se usa la última guardia aplicada o la guardia original.

Haz clic sobre el rival o en la lista. Durante la respuesta usa A/D para moverte, Espacio para bloquear o F para desviar en la ventana final verde. R reinicia. Ajusta los tiempos en la barra lateral. Los ataques dañan las zonas y modifican las respuestas. No hay simulación de contacto ni desmembramiento físico.

## Proyecto
- rig.js contiene la geometría, articulaciones, poses y animaciones.
- studio.js controla el editor, la exportación y el combate.
- studio.css e index.html definen la interfaz.
- three.js contiene una compilación local de Three.js 0.160.1 bajo licencia MIT, incluida en su encabezado.
