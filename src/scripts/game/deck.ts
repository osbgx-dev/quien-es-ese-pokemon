import type { Settings } from './settings';

/** Formato compacto generado por scripts/fetch-pokemon.mjs */
export interface Mon {
  id: number;
  n?: string; // nombre igual en ambos idiomas
  es?: string;
  en?: string;
  g: number; // generación
  t: string[]; // tipos
  b?: 1; // primera etapa
  f?: 1; // no evoluciona más
  l?: 1; // legendario
  m?: 1; // singular
  s?: 1; // inicial
}

export const nameOf = (m: Mon, lang: string) => m.n ?? (lang === 'es' ? m.es : m.en) ?? '';

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
export const spriteUrl = (id: number, art: Settings['art']) =>
  art === 'pixel' ? `${SPRITES}/${id}.png` : `${SPRITES}/other/official-artwork/${id}.png`;

export function filterPool(list: Mon[], s: Settings): Mon[] {
  const gens = new Set(s.gens);
  const types = new Set(s.types);
  return list.filter((m) => {
    if (!gens.has(m.g)) return false;
    if (types.size && !m.t.some((t) => types.has(t))) return false;
    if (s.stage === 'first' && !m.b) return false;
    if (s.stage === 'final' && !m.f) return false;
    if (!s.legendary && m.l) return false;
    if (!s.mythical && m.m) return false;
    if (s.starters && !m.s) return false;
    return true;
  });
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Mazo sin repeticiones: solo vuelve a barajar cuando se acaba. */
export class Deck {
  private cards: Mon[] = [];
  private last?: Mon;
  constructor(private pool: Mon[]) {}

  draw(): Mon {
    if (!this.cards.length) {
      this.cards = shuffle(this.pool);
      // Evita que la última carta del mazo anterior salga primera.
      if (this.cards.length > 1 && this.cards[this.cards.length - 1] === this.last) {
        this.cards.unshift(this.cards.pop()!);
      }
    }
    this.last = this.cards.pop()!;
    return this.last;
  }
}
