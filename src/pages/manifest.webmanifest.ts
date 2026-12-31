import type { APIRoute } from 'astro';
import { withBase } from '../i18n/ui';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: '¿Quién es ese Pokémon?',
      short_name: '¿Quién es?',
      description: 'Adivina el Pokémon por su silueta o con el móvil en la frente.',
      lang: 'es',
      start_url: withBase('/'),
      scope: withBase('/'),
      display: 'fullscreen',
      background_color: '#050914',
      theme_color: '#050914',
      icons: [
        { src: withBase('/icons/icon-192.png'), sizes: '192x192', type: 'image/png' },
        { src: withBase('/icons/icon-512.png'), sizes: '512x512', type: 'image/png' },
        { src: withBase('/icons/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
