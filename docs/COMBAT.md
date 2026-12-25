# Combate pendiente de migración

La referencia jugable es [el prototipo 0.7](PROTOTIPO_WEB.md). La versión nativa 0.1.0 solo incluye el prólogo.

- Duelo por turnos separado de la exploración. Durante la respuesta enemiga se puede cambiar de posición o desviar a tiempo. Las paradas cargan el arma para un golpe doble. La carga se comunica visualmente.
- Mantener internos los puntos de vida. Señalar heridas, sangrado, pérdida de equipo y cambios de conducta con textos breves sobre la escena. Cada ataque usa dos poses, anticipación y consecuencia.
- La cabeza es frágil y muy difícil de alcanzar. Las piernas abren la cabeza y los brazos protegen el torso. Las extremidades funcionan hasta su amputación. Perder las piernas por sí solo permite seguir luchando.
- El Verdugo suelta el hacha cuando pierde un brazo, usa el puño que le queda y puede embestir sin brazos si conserva una pierna. La pérdida de las cuatro extremidades termina el duelo por inmovilización.
- La Hiladora mantiene el escupitajo mientras tenga apéndice. Cada pata perdida aumenta la posibilidad de exponerlo. Sin él aún puede golpear con las patas.
- Antes de ajustar valores, comparar con rivals.js, encounter.js y las pruebas tests/rivals.mjs y tests/balance.mjs. Confirmar por separado reglas, lectura de las dos poses y sensación del tiempo de respuesta.
