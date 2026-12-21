# ¿Quién es ese Pokémon? · Who’s That Pokémon?

Juego de fiesta para adivinar Pokémon por su silueta, con el móvil en la frente o con mímica. Funciona en el navegador, sin instalar nada y sin conexión después de la primera visita.

> Proyecto fan no oficial y sin ánimo de lucro. Pokémon y los nombres de los personajes son marcas de Nintendo, Game Freak y Creatures Inc. Este proyecto no está afiliado ni respaldado por ellos.

## Modos

| Modo | Quién ve la pantalla | Cómo se juega |
| --- | --- | --- |
| ¿Quién es ese Pokémon? | Todos | Aparece la silueta negra con una interrogación. Quien diga primero el nombre gana el punto: «Correcto», se elige quién acertó y se revela el Pokémon. |
| Clásico | Los demás | El jugador lleva el móvil en la frente y los demás dan pistas. |
| Preguntas | Los demás | El jugador hace preguntas de sí o no. |
| Interrogatorio | Solo el jugador | Los demás preguntan para adivinarlo. |
| Mímica | Solo el jugador | El jugador lo representa sin hablar. |

Ajustes: generaciones, tipos, etapa evolutiva, legendarios, singulares, solo iniciales, jugar por equipos o por jugadores (con nombres y orden de turno), rondas, tiempo por turno, Pokémon por partida y tiempo por Pokémon en el modo silueta, imagen o nombre, estilo de imagen, control por inclinación o toque, sonido y vibración. Los ajustes se guardan en el navegador.

## Cómo funciona

- **Astro** genera HTML estático en español (`/`) y en inglés (`/en/`) con `hreflang`, sitemap, datos estructurados e imágenes para redes sociales.
- **Datos**: `npm run data` consulta la API GraphQL de [PokeAPI](https://pokeapi.co) una sola vez y guarda un JSON compacto (`src/data/pokemon.json`, ~60 KB). El build no vuelve a llamar a la API.
- **Imágenes**: se cargan directamente del repositorio [PokeAPI/sprites](https://github.com/PokeAPI/sprites); no se copian a este repositorio.
- **Inclinación**: se usa la gravedad en el eje z (`devicemotion`), que es igual en horizontal izquierda o derecha. En iOS se pide permiso al pulsar «Empezar». Se calibra el signo solo y se puede invertir en los ajustes.
- **Pantalla**: Wake Lock para que no se apague, pantalla completa y bloqueo en horizontal donde el navegador lo permite.
- **Sin conexión**: un service worker guarda las páginas y las imágenes ya vistas.
- **Sonidos**: sintetizados con Web Audio; no hay archivos de audio de terceros.
- **Gráficos propios**: los iconos son sprites pixel art originales definidos en `src/icons/pixel.mjs`; el mismo archivo genera el favicon, los iconos de la app y las imágenes para redes (`npm run assets`). No se usan emojis.

## Desarrollo

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # genera dist/
npm run data      # vuelve a descargar los datos de PokeAPI
npm run assets    # regenera iconos e imágenes OG
```

En el escritorio se juega con las flechas ← (pasar) y → (acierto), y Esc para pausar.

Para probar la inclinación en un móvil durante el desarrollo hace falta HTTPS (el sensor no funciona en `http://` salvo en `localhost`). Lo más simple es publicar en GitHub Pages o usar un túnel HTTPS.

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub con la rama `main`.
2. En **Settings → Pages**, elige **Source: GitHub Actions**.
3. Cada push a `main` publica el sitio. La URL y la ruta base se calculan solas a partir del nombre del repositorio.
4. Con dominio propio, crea la variable de repositorio `SITE_URL` (por ejemplo `https://mi-dominio.example`).

Nota de SEO: los buscadores solo leen `robots.txt` en la raíz del dominio. En un sitio de proyecto (`usuario.github.io/repo/`) envía el sitemap (`/repo/sitemap-index.xml`) desde Google Search Console.

## Licencia

Código bajo licencia MIT. La licencia no cubre las marcas ni las imágenes de terceros.
