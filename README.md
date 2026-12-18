# Signs of Disturbance · 0.4.1

[Duelo](https://dngrflwrs.github.io/signs-of-disturbance/) · [Maniquí](https://dngrflwrs.github.io/signs-of-disturbance/editor/)

Abre `index.html` en un navegador con WebGL. El juego se ejecuta sin conexión y sin instalar paquetes. En GitHub Pages se publica la raíz de `main`.

## Duelo

Elige un arma y pulsa sobre el centinela o sobre una de las seis zonas de la lista. Un acierto limpio a la cabeza es letal. Vences al acertar a la cabeza o agotar la integridad del torso. Perder ambas piernas no termina el duelo. La postura y las palabras del panel indican las lesiones. La barra que aparece durante la defensa mide el tiempo hasta el golpe del rival.

- **A / D** desplazan al protagonista una posición. Completa el paso antes del impacto para esquivar.
- **Espacio** levanta la guardia y reduce el daño. Un golpe amplio cubre las tres posiciones.
- **F** desvía el golpe si estás en peligro y presionas durante el tramo verde. Cada parry suma una unidad de potencia. Con tres unidades el arma se ilumina y el siguiente acierto hace daño doble. Fallar conserva la carga; la potencia no modifica la precisión. Si te adelantas, quedas expuesto.
- **M** activa o silencia los efectos. El audio comienza al interactuar con el juego. El control superior ajusta el volumen.
- **Esc** pausa y reanuda un intercambio. Cambiar de pestaña también lo pausa. **R** reinicia el duelo.

Tu ataque tarda medio segundo. Después, el centinela común tarda 1.5 s en responder y los últimos 225 ms permiten desviar. Si pierde la espada, solo empuja y tarda otros 250 ms.

## Probabilidad de fallo

| Zona del rival | Fallo inicial |
| --- | ---: |
| Cabeza | 95 % |
| Brazo de escudo | 35 % |
| Torso cubierto | 78 % |
| Pierna derecha | 20 % |
| Pierna izquierda | 20 % |
| Brazo de espada | 15 % |
| Torso sin escudo | 38 % |

El fallo de cabeza baja 22 puntos porcentuales por pierna amputada: con los valores iniciales, el acierto pasa del 5 % al 27 % y al 49 %. La pérdida de piernas no cambia la precisión de los demás blancos ni el tiempo de reacción. El fallo del torso baja 16 puntos si falta el brazo armado y pasa a su valor base desprotegido (38 %) si falta el brazo del escudo. Perder brazos no modifica la precisión de cabeza ni de las extremidades. Las probabilidades tienen un mínimo de cero. El daño parcial no deshabilita extremidades. Cuando una extremidad llega a cero, desaparece del maniquí, deja de ser un blanco y pierde su equipo. Los intentos fallidos a zonas vitales con escudo presente reutilizan la pose de bloqueo; otros fallos representan esquivas. El escudo amortigua los impactos de torso que sí conectan.

En **Probabilidad de fallo** puedes editar los valores base. En **Ritmo y efectos** puedes ajustar los tiempos, la cantidad de parries necesarios para cargar (2–6), mostrar el fallo efectivo y desactivar las marcas de peligro, el reposo y los efectos visuales. **Configuración de pruebas** permite exportar un JSON con los ajustes editables, el arma elegida, el estado del editor, la guardia personalizada y el sonido; importarlo reinicia el duelo. Se guardan los ajustes de la 0.4 en claves locales independientes de la 0.3. Los archivos de poses previos siguen siendo compatibles.

## Componer y dibujar

- Arrastra para girar la cámara. Usa la rueda para acercarte y Mayús + arrastre para mover el encuadre. El botón de casa restablece la cámara.
- Las poses Guardia, Alzada, Estocada y Bloqueo usan exactamente los ángulos de los cuatro archivos de Santiago. La cámara inicial del editor también conserva su encuadre. Elige un maniquí base. Haz clic sobre una pieza o elige una articulación en la lista. Las rotaciones son locales. El esqueleto admite poses exageradas y no impone límites anatómicos ni evita intersecciones. Comprueba también el perfil.
- Usa la barra inferior para buscar un instante de la animación. Al cambiar una articulación en pausa ese fotograma se convierte en el punto de partida. Los extremos finales de los movimientos son predefinidos.
- En Equipo y dibujo elige volumen, contorno o silueta. Quita el equipo y los ejes si quieres. PNG conserva la proporción del visor y tiene 2400 px de lado largo. El fondo es transparente por defecto. La cuadrícula y la selección se excluyen del PNG.
- Exportar secuencia genera 4 columnas × 2 filas en orden de lectura. Cada cuadro tiene 960 px de lado largo. Son ocho instantes de referencia, no intervalos uniformes. Para repetir un encuadre conserva el tamaño de la ventana.
- Guarda poses en JSON para intercambiarlas. La copia del navegador es de conveniencia y puede perderse al borrar los datos locales.

**Usar como guardia del rival** reinicia el duelo y aplica la postura y las proporciones. Para cambiar la orientación del cuerpo usa la articulación Cuerpo entero. La cámara y el equipo del rival se conservan. El daño se resuelve por zona, sin simular colisiones de armas. La visualización oculta las extremidades completas, sin física de miembros desprendidos. Las poses y los efectos se mantienen reutilizables para sprites 2D. La respiración del protagonista y las partículas del duelo se excluyen de las exportaciones.

## Proyecto

- `rig.js` contiene la geometría, las articulaciones, las poses y las animaciones.
- `studio.js` controla el editor, la exportación y el combate.
- `effects.js` crea los sonidos con Web Audio y dibuja los efectos sobre un lienzo independiente.
- `studio.css` e `index.html` definen la interfaz.
- `three.js` contiene una compilación local de Three.js 0.160.1 bajo licencia MIT, incluida en su encabezado.
