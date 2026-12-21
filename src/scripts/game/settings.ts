export type Mode = 'silhouette' | 'classic' | 'ask' | 'interrogate' | 'charades';
export type Control = 'auto' | 'tilt' | 'tap';

export interface Settings {
  mode: Mode;
  gens: number[];
  types: string[];
  stage: 'all' | 'first' | 'final';
  legendary: boolean;
  mythical: boolean;
  starters: boolean;
  duration: number;
  groupBy: 'players' | 'teams';
  count: number;
  rounds: number;
  names: string[];
  cards: number;
  cardTime: number;
  display: 'both' | 'name' | 'image';
  art: 'hd' | 'pixel';
  control: Control;
  info: boolean;
  invert: boolean;
  sound: boolean;
  vibration: boolean;
}

/** Modos en los que el móvil va en la frente. */
export const isForeheadMode = (mode: Mode) => mode === 'classic' || mode === 'ask';
/** Modo silueta: todos ven la pantalla y no hay turnos. */
export const isSilhouette = (mode: Mode) => mode === 'silhouette';

const KEY = 'quien-es:settings:v2';

export const DEFAULTS: Settings = {
  mode: 'silhouette',
  gens: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  types: [],
  stage: 'all',
  legendary: true,
  mythical: true,
  starters: false,
  duration: 60,
  groupBy: 'players',
  count: 2,
  rounds: 1,
  names: [],
  cards: 20,
  cardTime: 15,
  display: 'both',
  art: 'hd',
  control: 'auto',
  info: false,
  invert: false,
  sound: true,
  vibration: true,
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n) || min));

export function loadSettings(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { ...DEFAULTS, ...saved };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* modo privado o almacenamiento lleno: no pasa nada */
  }
}

/** Lee los ajustes desde el formulario. */
export function readForm(form: HTMLFormElement): Settings {
  const fd = new FormData(form);
  const str = (k: string) => String(fd.get(k) ?? '');
  const on = (k: string) => fd.get(k) !== null;
  return {
    mode: str('mode') as Mode,
    gens: fd.getAll('gens').map(Number),
    types: fd.getAll('types').map(String),
    stage: str('stage') as Settings['stage'],
    legendary: on('legendary'),
    mythical: on('mythical'),
    starters: on('starters'),
    duration: Number(str('duration')) || DEFAULTS.duration,
    groupBy: str('groupBy') === 'teams' ? 'teams' : 'players',
    count: clamp(Number(str('count')), 1, 12),
    rounds: clamp(Number(str('rounds')), 1, 10),
    names: fd.getAll('name').map((v) => String(v).trim().slice(0, 24)),
    cards: Number(str('cards')) || DEFAULTS.cards,
    cardTime: Number(str('cardTime')),
    display: str('display') as Settings['display'],
    art: str('art') as Settings['art'],
    control: str('control') as Control,
    info: on('info'),
    invert: on('invert'),
    sound: on('sound'),
    vibration: on('vibration'),
  };
}

/** Vuelca los ajustes guardados en el formulario. */
export function writeForm(form: HTMLFormElement, s: Settings) {
  for (const el of Array.from(form.elements)) {
    if (!(el instanceof HTMLInputElement) || !el.name) continue;
    const value = (s as unknown as Record<string, unknown>)[el.name];
    if (el.type === 'radio') el.checked = String(value) === el.value;
    else if (el.type === 'checkbox') {
      el.checked = Array.isArray(value)
        ? (value as unknown[]).map(String).includes(el.value)
        : Boolean(value);
    } else if (el.type === 'number' && value !== undefined) el.value = String(value);
  }
}
