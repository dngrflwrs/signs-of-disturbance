# Signs of Disturbance · 0.3

[Duelo](https://dngrflwrs.github.io/signs-of-disturbance/) · [Maniquí](https://dngrflwrs.github.io/signs-of-disturbance/editor/)

Abre `index.html` en un navegador con WebGL. El juego se ejecuta sin conexión y sin instalar paquetes. En GitHub Pages se publica la raíz de `main`.

## Duelo

Elige un arma y pulsa sobre el centinela o sobre una de las seis zonas de la lista. Vences al incapacitar la cabeza o el torso. La postura y las palabras del panel indican las lesiones. La barra que aparece durante la defensa mide el tiempo hasta el golpe del rival.

- **A / D** desplazan al protagonista una posición. Completa el paso antes del impacto para esquivar.
- **Espacio** levanta la guardia y reduce el daño. Un golpe amplio cubre las tres posiciones.
- **F** desvía el golpe si estás en peligro y presionas durante el tramo verde. Si lo logras, el siguiente ataque acierta y causa daño doble. Si te adelantas, quedas expuesto.
- **M** activa o silencia los efectos. El audio comienza al interactuar con el juego. El control superior ajusta el volumen.
- **Esc** pausa y reanuda un intercambio. Cambiar de pestaña también lo pausa. **R** reinicia el duelo.

Tu ataque tarda medio segundo. Después, el centinela común tarda 1.5 s en responder y los últimos 225 ms permiten desviar. Inutilizar una pierna retrasa su respuesta 450 ms. Si pierde la espada, solo empuja y tarda otros 250 ms.

## Probabilidad de fallo

| Zona del rival | Fallo inicial |
| --- | ---: |
| Cabeza | 35 % |
| Brazo de escudo | 25 % |
| Torso cubierto | 18 % |
| Pierna derecha | 10 % |
| Pierna izquierda | 10 % |
| Brazo de espada | 7 % |
| Torso sin escudo | 5 % |

Un fallo consume el turno y el rival esquiva sin sufrir daño. Si aciertas al torso cubierto, el escudo amortigua el golpe. Para probar la diferencia usa la maza contra el brazo del escudo y después ataca el torso con el estoque.

En **Probabilidad de fallo** puedes cambiar cada valor, elegir **Sin fallos** o volver a **Valores iniciales**. En **Ritmo y efectos** puedes ajustar los dos tiempos, probar el sonido del parry y desactivar las marcas de peligro, la animación en reposo y los efectos visuales. Con movimiento reducido en el sistema, los efectos visuales y la animación en reposo arrancan desactivados. El navegador intenta guardar las probabilidades, los interruptores y el volumen localmente.

## Componer y dibujar

- Arrastra para girar la cámara. Usa la rueda para acercarte y Mayús + arrastre para mover el encuadre. El botón de casa restablece la cámara.
- Elige un maniquí base. Haz clic sobre una pieza o elige una articulación en la lista. Las rotaciones son locales. El esqueleto admite poses exageradas y no impone límites anatómicos ni evita intersecciones. Comprueba también el perfil.
- Usa la barra inferior para buscar un instante de la animación. Al cambiar una articulación en pausa ese fotograma se convierte en el punto de partida. Los extremos finales de los movimientos son predefinidos.
- En Equipo y dibujo elige volumen, contorno o silueta. Quita el equipo y los ejes si quieres. PNG conserva la proporción del visor y tiene 2400 px de lado largo. El fondo es transparente por defecto. La cuadrícula y la selección se excluyen del PNG.
- Exportar secuencia genera 4 columnas × 2 filas en orden de lectura. Cada cuadro tiene 960 px de lado largo. Son ocho instantes de referencia, no intervalos uniformes. Para repetir un encuadre conserva el tamaño de la ventana.
- Guarda poses en JSON para intercambiarlas. La copia del navegador es de conveniencia y puede perderse al borrar los datos locales.

**Usar como guardia del rival** reinicia el duelo y aplica la postura y las proporciones. Para cambiar la orientación del cuerpo usa la articulación Cuerpo entero. La cámara y el equipo del rival se conservan. El daño se resuelve por zona, sin simular colisiones de las armas ni amputaciones físicas. La respiración del protagonista y las partículas del duelo se excluyen de las exportaciones.

## Proyecto

- `rig.js` contiene la geometría, las articulaciones, las poses y las animaciones.
- `studio.js` controla el editor, la exportación y el combate.
- `effects.js` crea los sonidos con Web Audio y dibuja los efectos sobre un lienzo independiente.
- `studio.css` e `index.html` definen la interfaz.
- `three.js` contiene una compilación local de Three.js 0.160.1 bajo licencia MIT, incluida en su encabezado.
