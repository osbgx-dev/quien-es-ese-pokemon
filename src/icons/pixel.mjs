// Sprites pixel art originales (16×16). Cada letra es un color de la paleta; "." es transparente.
// Se usan en la web (Astro y el script del juego) y en scripts/make-assets.mjs para los iconos.

export const palette = {
  k: '#10111f', // contorno
  K: '#000000', // silueta
  y: '#ffcf3f',
  Y: '#c99a12',
  w: '#f4f1ff',
  l: '#b3b1d9',
  b: '#4f8ff0',
  B: '#2c5fb8',
  g: '#2bd67b',
  o: '#ff7a45',
  p: '#a77bf2',
  r: '#ff5a6e',
  n: '#22254c',
  s: '#4a4d6e', // brillo de la esfera
};

export const sprites = {
  // Logo: esfera negra con interrogación
  orb: [
    '.....KKKKKK.....',
    '...KKKKKKKKKK...',
    '..KKssKKKKKKKK..',
    '.KKsKKwwwwKKKKK.',
    '.KsKKwwKKwwKKKK.',
    'KKKKKKKKKwwKKKKK',
    'KKKKKKKKwwKKKKKK',
    'KKKKKKKwwKKKKKKK',
    'KKKKKKKwwKKKKKKK',
    'KKKKKKKKKKKKKKKK',
    'KKKKKKKwwKKKKKKK',
    '.KKKKKKwwKKKKKK.',
    '.KKKKKKKKKKKKKK.',
    '..KKKKKKKKKKKK..',
    '...KKKKKKKKKK...',
    '.....KKKKKK.....',
  ],
  // Modo Clásico: bocadillo de pistas
  clues: [
    '................',
    '..kkkkkkkkkkkk..',
    '.kwwwwwwwwwwwwk.',
    'kwwwwwwwwwwwwwwk',
    'kwwwwwwwwwwwwwwk',
    'kwwkkwwkkwwkkwwk',
    'kwwkkwwkkwwkkwwk',
    'kwwwwwwwwwwwwwwk',
    'kwwwwwwwwwwwwwwk',
    '.kwwwwwwwwwwwwk.',
    '..kkkwwkkkkkkk..',
    '....kwwk........',
    '....kwk.........',
    '....kk..........',
    '................',
    '................',
  ],
  // Modo Preguntas y símbolo de interrogación
  question: [
    '.....kkkkkk.....',
    '....kyyyyyyk....',
    '...kyyyyyyyyk...',
    '..kyyykkkkyyyk..',
    '..kyyk....kyyk..',
    '..kkkk....kyyk..',
    '.........kyyyk..',
    '........kyyyk...',
    '.......kyyyk....',
    '......kyyyk.....',
    '......kyyk......',
    '......kkkk......',
    '................',
    '......kkkk......',
    '......kyyk......',
    '......kkkk......',
  ],
  // Modo Interrogatorio: lupa
  magnifier: [
    '................',
    '....kkkkkk......',
    '...kllllllk.....',
    '..klbbbbbblk....',
    '.klbwwbbbbblk...',
    '.klbwbbbbbblk...',
    '.klbbbbbbbblk...',
    '.klbbbbbbbblk...',
    '.klbbbbbbbblk...',
    '..klbbbbbblk....',
    '...kllllllkk....',
    '....kkkkkkYYk...',
    '..........kYYk..',
    '...........kYYk.',
    '............kYk.',
    '.............k..',
  ],
  // Modo Mímica: personaje con los brazos arriba
  mime: [
    '................',
    '......kkkk......',
    '.....kyyyyk.....',
    '.....kykkyk.....',
    '.....kyyyyk.....',
    '.k....kkkk....k.',
    'kyk..kppppk..kyk',
    '.kykkppppppkkyk.',
    '..kyyppppppyyk..',
    '...kkppppppkk...',
    '.....kppppk.....',
    '.....kpkkpk.....',
    '....kpk..kpk....',
    '....kpk..kpk....',
    '...kkk....kkk...',
    '................',
  ],
  // Pantalla de espera: móvil en horizontal
  phone: [
    '................',
    '................',
    '................',
    '.kkkkkkkkkkkkkk.',
    'kllllllllllllllk',
    'klbbbbbbbbbbbblk',
    'klbwbbbbbbbbbblk',
    'klbbbbbbbbbbbbyk',
    'klbbbbbbbbbbbblk',
    'klbbbbbbbbbbbblk',
    'kllllllllllllllk',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
  ],
  star: [
    '................',
    '.......kk.......',
    '......kyyk......',
    '......kyyk......',
    '.....kyyyyk.....',
    'kkkkkkyyyykkkkkk',
    'kyyyyyyyyyyyyyyk',
    '.kyyyyyyyyyyyyk.',
    '..kyyyyyyyyyyk..',
    '...kyyyyyyyyk...',
    '...kyyyyyyyyk...',
    '..kyyyykkyyyyk..',
    '..kyyyk..kyyyk..',
    '.kyyk......kyyk.',
    '.kkk........kkk.',
    '................',
  ],
  check: [
    '................',
    '................',
    '............kk..',
    '...........kggk.',
    '..........kggk..',
    '.........kggk...',
    '.kk.....kggk....',
    'kggk...kggk.....',
    '.kggk.kggk......',
    '..kggkggk.......',
    '...kgggk........',
    '....kgk.........',
    '.....k..........',
    '................',
    '................',
    '................',
  ],
  skip: [
    '................',
    '................',
    '................',
    '.kk.....kk......',
    'kook...kook.....',
    '.kook...kook....',
    '..kook...kook...',
    '...kook...kook..',
    '..kook...kook...',
    '.kook...kook....',
    'kook...kook.....',
    '.kk.....kk......',
    '................',
    '................',
    '................',
    '................',
  ],
};

for (const [name, rows] of Object.entries(sprites)) {
  if (rows.length !== 16 || rows.some((r) => r.length !== 16)) throw new Error(`Sprite ${name} no es 16×16`);
}

/**
 * Convierte un sprite en las <rect> de un SVG (une píxeles contiguos del mismo color).
 * `swap` permite cambiar colores, p. ej. { y: '#fff' }.
 */
export function spriteRects(name, swap = {}, dx = 0, dy = 0) {
  const rows = sprites[name];
  let out = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const c = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === c) end++;
      if (c !== '.') {
        const fill = swap[c] ?? palette[c];
        out += `<rect x="${x + dx}" y="${y + dy}" width="${end - x}" height="1" fill="${fill}"/>`;
      }
      x = end;
    }
  });
  return out;
}

export function spriteSvg(name, { size = 32, swap = {}, label = '' } = {}) {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="px" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges" ${a11y}>${spriteRects(name, swap)}</svg>`;
}
