# Ambiente de Paso de la Sal

Los dos materiales proceden de grabaciones de campo publicadas con la dedicación [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Los archivos preparados para Godot se distribuyen en el repositorio. El juego funciona sin conexión.

| Grabación en Freesound | Autor | Uso |
| --- | --- | --- |
| [Gentle Waves - Quiet Beach](https://freesound.org/people/amholma/sounds/376795/) | amholma | orilla.ogg · estéreo, 32 segundos. Extracto desde 00:03, filtrado, nivelado y unido con un fundido cruzado de 4 segundos. |
| [Seagulls calls distant many roof Stratford 12am 180722.mp3](https://freesound.org/people/TRP/sounds/572728/) | TRP | aves_1.ogg, aves_2.ogg y aves_3.ogg · cortes desde 00:06.2, 00:34 y 01:08, filtrados y con fundidos en los extremos. |

Se usaron las copias de escucha de Freesound en MP3 de alta calidad. Los cortes se codificaron en Ogg Vorbis a 32 kHz.

El oleaje empieza durante la transición en negro. El volumen varía según la posición del huésped. La duración de los silencios entre llamadas de gaviotas oscila entre 8 y 21 segundos y se evita repetir el mismo corte dos veces seguidas. Para probar el balance, escucha desde el patio, baja por el arco y continúa hasta la mesa del muelle.

La mezcla se controla en `game/audio/coast_sound.gd`. En **Ajustes → Ambiente sonoro** se pueden silenciar ambas capas durante la sesión.

En 0.2.0 los golpes, el acero, la esquiva y el tañido son efectos sintetizados localmente por `game/combat/effects.gd`. El ajuste de ambiente controla la costa y la campana. El combate conserva sus señales de impacto.
