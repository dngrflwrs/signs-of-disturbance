# Signs of Disturbance · 0.5

[Duelo](https://dngrflwrs.github.io/signs-of-disturbance/) · [Maniquí](https://dngrflwrs.github.io/signs-of-disturbance/editor/)

Abre `index.html` en un navegador con WebGL. El juego se ejecuta sin conexión y sin instalar paquetes. En GitHub Pages se publica la raíz de `main`.

## Duelo

Elige un rival arriba del escenario. Cambiarlo reinicia el duelo. Elige tu arma, pulsa sobre el maniquí o selecciona una de las seis zonas en la lista. Ganas al acertar en la cabeza o al agotar la integridad del torso. El rival sigue atacando incluso si pierde las dos piernas.

| Rival | Preparación | Ataques y defensa |
| --- | ---: | --- |
| Centinela | 1.5 s | Empieza con una estocada. El escudo amortigua los impactos en el torso. Sin el brazo de espada solo puede empujar. |
| Verdugo | 1.9 s | Alterna hachazo vertical, siega lateral y barrido total. Su bloqueo con el mango se ve al fallar un golpe a una zona vital. Si pierde cualquier brazo, suelta el hacha y empuja. |
| Duelista | 1 s por corte | Alterna izquierda y derecha. Cada tercer turno hace dos cortes consecutivos en sentidos opuestos. Con una sola daga ataca tu posición una vez. Sin dagas empuja. |

- **A / D** desplazan al protagonista una posición. El paso tarda 160 ms. Sal de las zonas marcadas antes del impacto.
- **Espacio** bloquea un golpe. El hacha hace daño considerable incluso al bloquear. Un barrido total cubre las tres posiciones.
- **F** desvía un ataque durante el tramo verde si tu posición está en peligro. Por defecto la ventana dura 225 ms. Si te adelantas, quedas expuesto. Con tres desvíos el arma se ilumina y el siguiente acierto hace daño doble. Fallar conserva la potencia.
- **M** activa o silencia los efectos. **Esc** pausa y reanuda un intercambio. Cambiar de pestaña también lo pausa. **R** reinicia el duelo.

Cada corte del ataque doble requiere una defensa propia. Las indicaciones 1/2 y 2/2 identifican el corte actual. Puedes combinar esquiva, bloqueo y parry. El turno avanza después del último golpe. El medio segundo de tu ataque queda fuera del tiempo de defensa. Los empujones tardan 250 ms adicionales.

## Probabilidades iniciales de fallo

| Blanco | Centinela | Verdugo | Duelista |
| --- | ---: | ---: | ---: |
| Cabeza | 95 % | 95 % | 97 % |
| Torso | 78 % | 52 % | 70 % |
| Brazo derecho | 15 % | 18 % | 28 % |
| Brazo izquierdo | 35 % | 18 % | 28 % |
| Cada pierna | 20 % | 16 % | 30 % |

Cada pierna amputada reduce el fallo de cabeza en 22 puntos porcentuales. Cada brazo amputado reduce el fallo de torso en 16 puntos, salvo el brazo del escudo del Centinela. Sin el escudo, el fallo base del torso pasa a 38 % y se elimina la amortiguación del daño. El daño parcial conserva la función de la extremidad hasta su amputación.

## Pruebas y ajustes

En **Probabilidad de fallo** y **Ritmo y efectos** puedes ajustar las probabilidades, los tiempos y los parries necesarios para cargar por separado para cada rival. También puedes mostrar el fallo efectivo de cada zona. Las ayudas, la animación en reposo, los efectos visuales y el audio son comunes.

**Configuración de pruebas** exporta los ajustes y guardias de los tres rivales, la selección actual, el estado del editor y el sonido. Importar el JSON reinicia el duelo. Las configuraciones de la versión 0.4 se aplican al Centinela y conservan los ajustes de los demás. El navegador guarda las preferencias localmente cuando el almacenamiento está disponible.

## Componer y dibujar

El selector de maniquí permite elegir los tres rivales y sus armas. Los botones de pose del Verdugo y el Duelista reutilizan fotogramas de sus ataques. Para el hacha, coloca las manos sobre el mismo mango con la derecha más cerca del filo. En poses extremas las manos pueden superar la longitud del mango.

- Arrastra para girar la cámara. Usa la rueda para acercarte y Mayús + arrastre para mover el encuadre. El botón de casa restablece la cámara.
- Las poses Guardia, Alzada, Estocada y Bloqueo usan exactamente los ángulos de los cuatro archivos de Santiago. La cámara inicial del editor también conserva su encuadre. Elige un maniquí base. Haz clic sobre una pieza o elige una articulación en la lista. Las rotaciones son locales. El esqueleto admite poses exageradas y no impone límites anatómicos ni evita intersecciones. Comprueba también el perfil.
- Usa la barra inferior para buscar un instante de la animación. Al cambiar una articulación en pausa ese fotograma se convierte en el punto de partida. Los extremos finales de los movimientos son predefinidos.
- En Equipo y dibujo elige volumen, contorno o silueta. Quita el equipo y los ejes si quieres. PNG conserva la proporción del visor y tiene 2400 px de lado largo. El fondo es transparente por defecto. La cuadrícula y la selección se excluyen del PNG.
- Exportar secuencia genera 4 columnas × 2 filas en orden de lectura. Cada cuadro tiene 960 px de lado largo. Son ocho instantes de referencia, no intervalos uniformes. Para repetir un encuadre conserva el tamaño de la ventana.
- Guarda poses en JSON para intercambiarlas. La copia del navegador es de conveniencia y puede perderse al borrar los datos locales.

**Usar guardia** abre el duelo con el rival del editor y guarda su postura y proporciones para ese rival. Para cambiar la orientación del cuerpo usa la articulación Cuerpo entero. La cámara y el equipo del rival se conservan. El daño se resuelve por zona, sin simular colisiones de armas. La visualización oculta las extremidades completas, sin física de miembros desprendidos. Las poses y los efectos se mantienen reutilizables para sprites 2D. La respiración del protagonista y las partículas del duelo se excluyen de las exportaciones.

## Proyecto

- `rivals.js` define perfiles, probabilidades, secuencias de ataque y resolución de la defensa. Puedes verificar sus reglas con `node tests/rivals.mjs`.
- `rig.js` contiene la geometría, las articulaciones, las poses y las animaciones.
- `studio.js` controla el editor, la exportación y el combate.
- `effects.js` crea los sonidos con Web Audio y dibuja los efectos sobre un lienzo independiente.
- `studio.css` e `index.html` definen la interfaz.
- `three.js` contiene una compilación local de Three.js 0.160.1 bajo licencia MIT, incluida en su encabezado.
