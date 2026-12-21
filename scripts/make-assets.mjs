// Genera iconos de la PWA e imágenes para redes sociales a partir de los sprites pixel art propios.
// Uso: npm run assets
import sharp from 'sharp';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spriteRects } from '../src/icons/pixel.mjs';

const pub = (p) => fileURLToPath(new URL(`../public/${p}`, import.meta.url));
await mkdir(pub('icons'), { recursive: true });

const NAVY = '#12132a';
const mark = spriteRects('orb', {}, 2, 2);

// Favicon e icono: esfera negra con interrogación sobre fondo amarillo (cuadrícula de 20×20).
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" shape-rendering="crispEdges">
  <rect width="20" height="20" rx="4" fill="#ffcf3f"/>${mark}</svg>`;
// Versión "maskable": fondo completo y logo dentro de la zona segura.
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 32 32" shape-rendering="crispEdges">
  <rect x="-6" y="-6" width="32" height="32" fill="#ffcf3f"/>${mark}</svg>`;

const png = (svg, size, file) =>
  sharp(Buffer.from(svg), { density: 600 }).resize(size, size, { kernel: 'nearest' }).png().toFile(pub(file));

await writeFile(pub('favicon.svg'), icon);
await png(icon, 192, 'icons/icon-192.png');
await png(icon, 512, 'icons/icon-512.png');
await png(maskable, 512, 'icons/icon-maskable-512.png');
await png(maskable, 180, 'icons/apple-touch-icon.png');

// Rayos de fondo para la imagen social.
const rays = Array.from({ length: 20 }, (_, i) => {
  const a1 = (i * 18 * Math.PI) / 180;
  const a2 = ((i * 18 + 9) * Math.PI) / 180;
  const cx = 900, cy = 330, r = 1400;
  return `<polygon points="${cx},${cy} ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} ${cx + r * Math.cos(a2)},${cy + r * Math.sin(a2)}" fill="#3b7de6"/>`;
}).join('');

const og = (title, sub) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="900" cy="330" r="330" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" x2="1"><stop offset=".38" stop-color="${NAVY}"/><stop offset=".62" stop-color="${NAVY}" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#5fa0ff"/>
  ${rays}
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect width="1200" height="630" fill="url(#fade)"/>
  <g transform="translate(720 150) scale(22)" shape-rendering="crispEdges">${spriteRects('orb')}</g>
  <text x="70" y="235" font-family="Segoe UI Black, Arial Black, Arial, sans-serif" font-weight="900" font-size="78" fill="#ffcf3f">${title[0]}</text>
  <text x="70" y="325" font-family="Segoe UI Black, Arial Black, Arial, sans-serif" font-weight="900" font-size="78" fill="#ffcf3f">${title[1]}</text>
  <text x="74" y="400" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#f4f1ff">${sub}</text>
  <text x="74" y="570" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#b3b1d9">Proyecto fan no oficial · Unofficial fan project</text>
</svg>`;

await sharp(Buffer.from(og(['¿Quién es ese', 'Pokémon?'], 'Siluetas, mímica y móvil en la frente'))).png().toFile(pub('og-es.png'));
await sharp(Buffer.from(og(['Who’s That', 'Pokémon?'], 'Silhouettes, charades and heads up'))).png().toFile(pub('og-en.png'));
console.log('Iconos e imágenes generados en public/');
