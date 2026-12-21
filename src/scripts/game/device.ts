// Integración con el dispositivo: sensor de movimiento, pantalla encendida, pantalla completa, sonido y vibración.

type Answer = 'correct' | 'pass';

/** En iOS hay que pedir permiso explícito, y solo dentro de un gesto del usuario. */
export async function requestMotionPermission(): Promise<boolean> {
  const DME = (globalThis as any).DeviceMotionEvent;
  if (!DME) return false;
  if (typeof DME.requestPermission === 'function') {
    try {
      return (await DME.requestPermission()) === 'granted';
    } catch {
      return false;
    }
  }
  return true;
}

const TILT = 6.5; // m/s² en el eje z (~42°) para contar como respuesta
const NEUTRAL = 3.5; // hay que volver a la vertical (~21°) antes de la siguiente respuesta

/**
 * Detecta la inclinación usando la gravedad en el eje z del dispositivo.
 * Con el móvil vertical en la frente z ≈ 0; pantalla hacia el suelo z < 0 (acierto);
 * pantalla hacia el techo z > 0 (pasar). Funciona igual en horizontal izquierda o derecha.
 */
export class TiltDetector {
  z = Number.NaN;
  sign = 1;
  enabled = false;
  private armed = false;
  private lastEvent = 0;
  onAnswer: (a: Answer) => void = () => {};

  private handle = (e: DeviceMotionEvent) => {
    const g = e.accelerationIncludingGravity;
    if (!g || g.z == null) return;
    this.lastEvent = performance.now();
    this.z = Number.isNaN(this.z) ? g.z : this.z * 0.5 + g.z * 0.5;
    const z = this.z * this.sign;
    if (Math.abs(z) < NEUTRAL) {
      this.armed = true;
      return;
    }
    if (!this.enabled || !this.armed) return;
    if (z < -TILT) {
      this.armed = false;
      this.onAnswer('correct');
    } else if (z > TILT) {
      this.armed = false;
      this.onAnswer('pass');
    }
  };

  start() {
    addEventListener('devicemotion', this.handle);
  }
  stop() {
    removeEventListener('devicemotion', this.handle);
    this.enabled = false;
    this.z = Number.NaN;
  }
  /** ¿Llegan datos reales del sensor? */
  get alive() {
    return performance.now() - this.lastEvent < 1000 && !Number.isNaN(this.z);
  }
  get vertical() {
    return this.alive && Math.abs(this.z) < NEUTRAL;
  }
  /** Exige volver a la vertical antes de aceptar otra respuesta. */
  disarm() {
    this.armed = false;
  }
  /**
   * Calibra el signo: al pulsar «Empezar» la persona mira la pantalla, que apunta hacia arriba,
   * así que z debería ser positivo. Si es claramente negativo, el navegador usa el signo opuesto.
   */
  calibrate(invert: boolean) {
    const auto = this.alive && this.z < -2 ? -1 : 1;
    this.sign = auto * (invert ? -1 : 1);
  }
}

let wakeLock: WakeLockSentinel | null = null;
let wantAwake = false;

export async function keepAwake(on: boolean) {
  wantAwake = on;
  if (!on) {
    await wakeLock?.release().catch(() => {});
    wakeLock = null;
    return;
  }
  try {
    if ('wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = null));
    }
  } catch {
    /* sin batería suficiente o no permitido */
  }
}
document.addEventListener('visibilitychange', () => {
  if (wantAwake && document.visibilityState === 'visible') keepAwake(true);
});

export async function enterFullscreen(el: HTMLElement, landscape: boolean) {
  try {
    if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    /* iPhone no permite pantalla completa en elementos */
  }
  if (landscape) {
    try {
      await (screen.orientation as any)?.lock?.('landscape');
    } catch {
      /* solo funciona en pantalla completa y en algunos navegadores */
    }
  }
}

export async function exitFullscreen() {
  try {
    screen.orientation?.unlock?.();
  } catch {
    /* nada */
  }
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
}

// Sonidos sintetizados (sin archivos de audio de terceros).
let ctx: AudioContext | null = null;
let soundOn = true;
let vibrationOn = true;

export function initFeedback(sound: boolean, vibration: boolean) {
  soundOn = sound;
  vibrationOn = vibration;
  if (sound) {
    ctx ??= new AudioContext();
    ctx.resume().catch(() => {});
  }
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'square', vol = 0.07) {
  if (!soundOn || !ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  correct() {
    tone(660, 0, 0.1);
    tone(990, 0.09, 0.18);
  },
  pass() {
    tone(240, 0, 0.12, 'sawtooth', 0.05);
    tone(180, 0.1, 0.18, 'sawtooth', 0.05);
  },
  tick() {
    tone(880, 0, 0.06, 'sine', 0.09);
  },
  count() {
    tone(520, 0, 0.12, 'square', 0.06);
  },
  go() {
    tone(1040, 0, 0.25, 'square', 0.07);
  },
  end() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.2));
  },
};

export function vibrate(pattern: number | number[]) {
  if (vibrationOn && 'vibrate' in navigator) navigator.vibrate(pattern);
}
