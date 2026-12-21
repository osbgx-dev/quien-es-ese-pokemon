import {
  loadSettings,
  saveSettings,
  readForm,
  writeForm,
  isForeheadMode,
  isSilhouette,
  type Settings,
} from './settings';
import { Deck, filterPool, nameOf, spriteUrl, type Mon } from './deck';
import {
  TiltDetector,
  requestMotionPermission,
  keepAwake,
  enterFullscreen,
  exitFullscreen,
  initFeedback,
  sfx,
  vibrate,
} from './device';

type Screen = 'ready' | 'wait' | 'countdown' | 'play' | 'turn' | 'final';
type Answer = 'correct' | 'pass';
interface Participant {
  name: string;
  score: number;
}
interface LogEntry {
  mon: Mon;
  ok: boolean;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export function initGame() {
  const { lang, text } = JSON.parse($('game-text').textContent ?? '{}') as {
    lang: string;
    text: Record<string, string> & { types: Record<string, string> };
  };
  const T = (k: string) => text[k] ?? k;

  // --- Elementos ---
  const form = $<HTMLFormElement>('setup-form');
  const poolCount = $<HTMLOutputElement>('pool-count');
  const startBtn = $<HTMLButtonElement>('start-btn');
  const startLabel = $('start-label');
  const namesBox = $('team-names');
  const stage = $('stage');
  const pauseDialog = $<HTMLDialogElement>('pause-dialog');
  const whoDialog = $<HTMLDialogElement>('who-dialog');
  const cardFigure = $('card-figure');
  const cardImg = $<HTMLImageElement>('card-img');
  const cardName = $('card-name');
  const cardInfo = $('card-info');
  const revealMsg = $('reveal-msg');
  const timerEl = $('timer');
  const timebar = $('timebar');
  const scoreEl = $('score');
  const feedback = $('feedback');

  // --- Estado ---
  let list: Mon[] = [];
  let pool: Mon[] = [];
  let settings: Settings = loadSettings();
  let deck: Deck | null = null;
  let players: Participant[] = [];
  let turn = 0;
  let totalTurns = 0;
  let log: LogEntry[] = [];
  let current: Mon | null = null;
  let next: Mon | null = null;
  let control: 'tilt' | 'tap' = 'tap';
  let screenName: Screen = 'ready';
  let endAt = 0;
  let totalMs = 1;
  let remaining = 0;
  let lastSecond = -1;
  let busy = false;
  let paused = false;
  let choosing = false;
  let cardTimerActive = false;
  let cardIndex = 0;
  let imgRetries = 0;
  let raf = 0;
  let timeouts: number[] = [];
  let onTimeout: () => void = () => {};
  const tilt = new TiltDetector();
  tilt.onAnswer = (a) => answer(a);

  const silhouette = () => isSilhouette(settings.mode);
  const later = (fn: () => void, ms: number) => timeouts.push(window.setTimeout(fn, ms));
  const clearLater = () => {
    timeouts.forEach(clearTimeout);
    timeouts = [];
    cancelAnimationFrame(raf);
  };
  const pointsText = (n: number) => `${n} ${n === 1 ? T('turn.point') : T('turn.points')}`;
  const iconFrom = (id: string) => ($<HTMLTemplateElement>(id).content.firstElementChild as Element).cloneNode(true);

  // --- Configuración ---
  writeForm(form, settings);
  syncModeUI();
  renderNames();

  import('../../data/pokemon.json').then((mod) => {
    list = (mod.default as { list: Mon[] }).list;
    updatePool();
  });

  function syncModeUI() {
    const mode = (form.querySelector<HTMLInputElement>('input[name="mode"]:checked')?.value ?? 'silhouette');
    form.dataset.mode = mode;
  }

  function defaultName(i: number, groupBy = settings.groupBy) {
    return `${groupBy === 'teams' ? T('game.team') : T('game.player')} ${i + 1}`;
  }

  function renderNames() {
    const countInput = form.elements.namedItem('count') as HTMLInputElement;
    const n = Math.min(12, Math.max(1, Number(countInput.value) || 1));
    const groupBy = (form.querySelector<HTMLInputElement>('input[name="groupBy"]:checked')?.value ??
      'players') as Settings['groupBy'];
    const values = Array.from(namesBox.querySelectorAll('input')).map((i) => i.value);
    namesBox.replaceChildren(
      ...Array.from({ length: n }, (_, i) => {
        const input = document.createElement('input');
        input.type = 'text';
        input.name = 'name';
        input.maxLength = 24;
        input.autocomplete = 'off';
        input.placeholder = defaultName(i, groupBy);
        input.setAttribute('aria-label', input.placeholder);
        input.value = values[i] ?? settings.names[i] ?? '';
        return input;
      }),
    );
  }

  function updatePool() {
    settings = readForm(form);
    saveSettings(settings);
    if (!list.length) return;
    pool = filterPool(list, settings);
    poolCount.value = String(pool.length);
    startBtn.disabled = pool.length === 0;
    startLabel.textContent = pool.length ? startLabel.dataset.ready! : T('filters.empty');
  }

  form.addEventListener('input', (e) => {
    const name = (e.target as HTMLInputElement).name;
    if (name === 'count' || name === 'groupBy') renderNames();
    if (name === 'mode') syncModeUI();
    updatePool();
  });

  form.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-check]');
    if (!btn) return;
    const all = btn.dataset.value === 'all';
    form.querySelectorAll<HTMLInputElement>(`input[name="${btn.dataset.check}"]`).forEach((i) => (i.checked = all));
    updatePool();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    updatePool();
    if (pool.length) startGame();
  });

  // --- Escenario ---
  function show(name: Screen) {
    screenName = name;
    stage.dataset.screen = name;
    stage.querySelector<HTMLElement>(`[data-for="${name}"] .btn-primary`)?.focus({ preventScroll: true });
  }

  function openStage() {
    stage.hidden = false;
    stage.dataset.mode = silhouette() ? 'silhouette' : 'turns';
    stage.dataset.forehead = isForeheadMode(settings.mode) ? '1' : '0';
    stage.dataset.control = control;
    $('pause-end').textContent = silhouette() ? T('pause.endGame') : T('pause.endTurn');
    $('label-pass').textContent = T('play.skip');
    $('label-correct').textContent = silhouette() ? T('play.correctBtn') : T('play.guessed');
    document.documentElement.classList.add('is-playing');
    history.pushState({ stage: true }, '');
    enterFullscreen(stage, isForeheadMode(settings.mode));
    // Fuera de iOS el sensor no pide permiso: leerlo ya permite calibrar al pulsar «Empezar».
    if (control === 'tilt') tilt.start();
  }

  function closeStage(fromHistory = false) {
    if (stage.hidden) return;
    clearLater();
    paused = false;
    choosing = false;
    if (pauseDialog.open) pauseDialog.close();
    if (whoDialog.open) whoDialog.close();
    tilt.stop();
    keepAwake(false);
    exitFullscreen();
    stage.hidden = true;
    document.documentElement.classList.remove('is-playing');
    stage.classList.remove('is-hurry');
    if (!fromHistory && history.state?.stage) history.back();
    startBtn.focus({ preventScroll: true });
  }

  addEventListener('popstate', () => closeStage(true));

  const wantsTilt = () =>
    settings.control === 'tilt' || (settings.control === 'auto' && isForeheadMode(settings.mode));

  function startGame() {
    deck = new Deck(pool);
    next = null;
    players = Array.from({ length: settings.count }, (_, i) => ({
      name: settings.names[i] || defaultName(i),
      score: 0,
    }));
    turn = 0;
    totalTurns = silhouette() ? 1 : settings.count * settings.rounds;
    control = !silhouette() && wantsTilt() ? 'tilt' : 'tap';
    openStage();
    showReady();
  }

  const currentPlayer = () => players[turn % players.length];

  function showReady() {
    const sil = silhouette();
    const forehead = isForeheadMode(settings.mode);
    $('turn-of').hidden = sil;
    $('ready-icon').hidden = !sil;
    $('ready-turn-label').textContent = T('ready.turn');
    $('ready-team').textContent = currentPlayer().name;
    $('ready-round').textContent =
      !sil && settings.rounds > 1 ? `${T('round')} ${Math.floor(turn / players.length) + 1}/${settings.rounds}` : '';
    $('ready-main').textContent = sil ? T('ready.silhouette') : forehead ? T('ready.forehead') : T('ready.hand');
    $('ready-sub').textContent = sil
      ? T('ready.silhouette.sub')
      : control === 'tilt'
        ? T('ready.tilt')
        : forehead
          ? T('ready.tap')
          : T('ready.buttons');
    stage.dataset.control = control;
    show('ready');
  }

  $('ready-start').addEventListener('click', async () => {
    initFeedback(settings.sound, settings.vibration);
    keepAwake(true);
    enterFullscreen(stage, isForeheadMode(settings.mode));

    if (control === 'tilt') {
      const granted = await requestMotionPermission();
      if (granted) {
        tilt.start(); // en iOS recién ahora llegan datos
        await new Promise((r) => setTimeout(r, 400));
      }
      if (!granted || !tilt.alive) {
        control = 'tap';
        stage.dataset.control = 'tap';
        $('ready-sub').textContent = T('ready.motionDenied');
        return;
      }
      tilt.calibrate(settings.invert);
      waitForForehead();
    } else {
      countdown();
    }
  });

  function waitForForehead() {
    show('wait');
    let since = 0;
    const check = (now: number) => {
      if (screenName !== 'wait') return;
      if (tilt.vertical) {
        since ||= now;
        if (now - since > 500) return countdown();
      } else since = 0;
      raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
  }

  stage.querySelector('[data-for="wait"]')!.addEventListener('click', () => {
    if (screenName === 'wait') {
      cancelAnimationFrame(raf);
      countdown();
    }
  });

  function countdown() {
    show('countdown');
    const el = $('countdown');
    [3, 2, 1].forEach((n, i) =>
      later(() => {
        el.textContent = String(n);
        sfx.count();
        vibrate(30);
      }, i * 800),
    );
    later(silhouette() ? startSilhouette : startTurn, 3 * 800);
  }

  // --- Reloj compartido ---
  function loop(now: number) {
    if (screenName !== 'play' || paused || choosing) return;
    remaining = Math.max(0, endAt - now);
    const secs = Math.ceil(remaining / 1000);
    if (secs !== lastSecond) {
      lastSecond = secs;
      timerEl.textContent = String(secs);
      stage.classList.toggle('is-hurry', secs <= 5);
      if (secs <= 5 && secs > 0) sfx.tick();
    }
    timebar.style.scale = `${remaining / totalMs} 1`;
    if (remaining <= 0) {
      if (!busy) onTimeout();
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  function resumeClock() {
    endAt = performance.now() + remaining;
    lastSecond = -1;
    raf = requestAnimationFrame(loop);
  }

  // --- Cartas ---
  function nextCard() {
    imgRetries = 0;
    current = next ?? deck!.draw();
    next = deck!.draw();
    renderCard(current);
    if (silhouette() || settings.display !== 'name') new Image().src = spriteUrl(next.id, settings.art);
  }

  function renderCard(mon: Mon) {
    const sil = silhouette();
    const showImage = sil || settings.display !== 'name';
    const name = nameOf(mon, lang);
    cardName.textContent = sil || settings.display === 'image' ? '' : name;
    cardFigure.hidden = !showImage;
    cardImg.dataset.pixel = settings.art === 'pixel' ? '1' : '';
    cardInfo.textContent = settings.info
      ? [...mon.t.map((t) => text.types[t] ?? t), `${T('filters.gen')} ${mon.g}`].join(' · ')
      : '';
    if (!showImage) return;

    // Oculta la imagen anterior hasta que cargue la nueva: si no, el nombre y la imagen no coinciden.
    const src = spriteUrl(mon.id, settings.art);
    let shown = false;
    const onShown = () => {
      if (shown || cardImg.src !== src) return;
      shown = true;
      cardFigure.style.visibility = '';
      if (sil) startCardTimer();
    };
    cardFigure.style.visibility = 'hidden';
    cardImg.onload = onShown;
    cardImg.onerror = () => {
      if (cardImg.src !== src) return;
      if (sil && imgRetries++ < 5) {
        // Sin imagen no hay silueta: se cambia por otro Pokémon.
        current = next ?? deck!.draw();
        next = deck!.draw();
        return renderCard(current);
      }
      cardFigure.hidden = true;
      cardName.textContent = name;
      if (sil) startCardTimer();
    };
    cardImg.src = src;
    if (cardImg.complete && cardImg.naturalWidth) onShown();
  }

  function answer(a: Answer) {
    if (screenName !== 'play' || busy || paused || choosing || !current) return;
    if (silhouette()) {
      if (a === 'pass') return reveal(null);
      if (players.length === 1) return reveal(0);
      return openWho();
    }
    busy = true;
    log.push({ mon: current, ok: a === 'correct' });
    scoreEl.textContent = String(log.filter((l) => l.ok).length);
    if (a === 'correct') {
      sfx.correct();
      vibrate(60);
    } else {
      sfx.pass();
      vibrate([30, 40, 30]);
    }
    feedback.textContent = a === 'correct' ? T('play.correct') : T('play.pass');
    stage.dataset.feedback = a;
    later(() => {
      stage.dataset.feedback = '';
      busy = false;
      tilt.disarm();
      if (screenName !== 'play') return;
      if (endAt - performance.now() <= 0) timeUp();
      else nextCard();
    }, 700);
  }

  stage.querySelector('#tap-zones')!.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-answer]');
    if (btn && control === 'tap') answer(btn.dataset.answer as Answer);
  });

  document.addEventListener('keydown', (e) => {
    if (stage.hidden || screenName !== 'play' || paused || choosing) return;
    if (e.key === 'ArrowRight') answer('correct');
    else if (e.key === 'ArrowLeft') answer('pass');
    else if (e.key === 'Escape') pause();
    else return;
    e.preventDefault();
  });

  // --- Modos por turnos ---
  function startTurn() {
    log = [];
    busy = false;
    paused = false;
    scoreEl.textContent = '0';
    stage.dataset.feedback = '';
    totalMs = settings.duration * 1000;
    remaining = totalMs;
    onTimeout = timeUp;
    nextCard();
    show('play');
    sfx.go();
    tilt.enabled = control === 'tilt';
    tilt.disarm();
    resumeClock();
  }

  function timeUp() {
    if (screenName !== 'play') return;
    tilt.enabled = false;
    cancelAnimationFrame(raf);
    stage.classList.remove('is-hurry');
    sfx.end();
    vibrate([120, 60, 120]);
    feedback.textContent = T('play.timeUp');
    stage.dataset.feedback = 'time';
    later(endTurn, 1100);
  }

  function endTurn() {
    stage.dataset.feedback = '';
    tilt.enabled = false;
    cancelAnimationFrame(raf);
    const player = currentPlayer();
    const points = log.filter((l) => l.ok).length;
    player.score += points;
    $('turn-score').textContent = `${player.name}: ${pointsText(points)}`;

    const items = log.map(({ mon, ok }) => {
      const li = document.createElement('li');
      li.className = ok ? 'is-ok' : 'is-pass';
      const img = document.createElement('img');
      img.src = spriteUrl(mon.id, 'pixel');
      img.alt = '';
      img.width = 48;
      img.height = 48;
      const name = document.createElement('span');
      name.textContent = nameOf(mon, lang);
      const mark = document.createElement('span');
      mark.className = 'mark';
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', ok ? T('play.correct') : T('play.pass'));
      mark.append(iconFrom(ok ? 'icon-check' : 'icon-skip'));
      li.append(img, name, mark);
      return li;
    });
    if (!items.length) {
      const li = document.createElement('li');
      li.textContent = T('turn.empty');
      items.push(li);
    }
    $('turn-log').replaceChildren(...items);

    $('turn-next').textContent =
      turn + 1 < totalTurns ? `${T('turn.next')}: ${players[(turn + 1) % players.length].name}` : T('turn.results');
    show('turn');
  }

  $('turn-next').addEventListener('click', () => {
    turn++;
    if (turn < totalTurns) showReady();
    else showFinal();
  });

  // --- Modo silueta ---
  function startSilhouette() {
    cardIndex = 0;
    paused = false;
    stage.dataset.feedback = '';
    show('play');
    sfx.go();
    silNext();
  }

  function silNext() {
    busy = false;
    cardTimerActive = false;
    cancelAnimationFrame(raf);
    stage.classList.remove('is-hurry');
    if (screenName !== 'play') return;
    if (cardIndex >= settings.cards) return showFinal();
    cardIndex++;
    scoreEl.textContent = `${cardIndex}/${settings.cards}`;
    stage.dataset.reveal = '';
    revealMsg.textContent = '';
    timerEl.textContent = settings.cardTime ? String(settings.cardTime) : '';
    timebar.style.scale = '1 1';
    nextCard();
  }

  /** El reloj de cada silueta arranca cuando la imagen ya se ve. */
  function startCardTimer() {
    if (!settings.cardTime || busy || cardTimerActive) return;
    cardTimerActive = true;
    totalMs = settings.cardTime * 1000;
    remaining = totalMs;
    onTimeout = () => reveal(null);
    if (!paused && !choosing) resumeClock();
  }

  function openWho() {
    choosing = true;
    cancelAnimationFrame(raf);
    if (cardTimerActive) remaining = Math.max(0, endAt - performance.now());
    $('who-list').replaceChildren(
      ...players.map((p, i) => {
        const b = document.createElement('button');
        b.className = 'btn';
        b.value = String(i);
        b.textContent = p.name;
        return b;
      }),
    );
    whoDialog.showModal();
  }

  whoDialog.addEventListener('close', () => {
    const choice = whoDialog.returnValue;
    whoDialog.returnValue = '';
    if (!choosing) return;
    choosing = false;
    if (choice !== '') return reveal(Number(choice));
    if (cardTimerActive && !paused) resumeClock();
  });

  function reveal(winner: number | null) {
    if (!current || busy) return;
    busy = true;
    cancelAnimationFrame(raf);
    stage.classList.remove('is-hurry');
    stage.dataset.reveal = '1';
    cardName.textContent = nameOf(current, lang);
    if (winner !== null) {
      players[winner].score++;
      revealMsg.textContent = `${T('reveal.point')} ${players[winner].name}`;
      revealMsg.dataset.kind = 'point';
      sfx.correct();
      vibrate(60);
    } else {
      revealMsg.textContent = T('reveal.nobody');
      revealMsg.dataset.kind = 'none';
      sfx.pass();
    }
    later(silNext, 2600);
  }

  // --- Resultados ---
  function showFinal() {
    clearLater();
    stage.classList.remove('is-hurry');
    const ranking = players.slice().sort((a, b) => b.score - a.score);
    const top = ranking[0];
    const tie = ranking.length > 1 && ranking[1].score === top.score;
    $('final-winner').textContent =
      ranking.length === 1 ? pointsText(top.score) : tie ? T('final.tie') : `${T('final.winner')}: ${top.name}`;
    $('scoreboard').replaceChildren(
      ...ranking.map((p) => {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = p.name;
        const score = document.createElement('strong');
        score.textContent = String(p.score);
        li.append(name, score);
        return li;
      }),
    );
    sfx.end();
    show('final');
  }

  $('final-again').addEventListener('click', () => {
    players.forEach((p) => (p.score = 0));
    turn = 0;
    showReady();
  });

  stage.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-action="quit"]')) closeStage();
  });

  // --- Pausa ---
  function pause() {
    if (screenName !== 'play' || paused || choosing || (silhouette() && busy)) return;
    paused = true;
    cancelAnimationFrame(raf);
    if (!silhouette() || cardTimerActive) remaining = Math.max(0, endAt - performance.now());
    tilt.enabled = false;
    pauseDialog.showModal();
  }

  $('pause-btn').addEventListener('click', pause);

  pauseDialog.addEventListener('close', () => {
    const choice = pauseDialog.returnValue;
    pauseDialog.returnValue = '';
    if (!paused) return;
    paused = false;
    if (choice === 'quit') return closeStage();
    if (choice === 'end') return silhouette() ? showFinal() : timeUp();
    if (silhouette()) {
      if (cardTimerActive && !busy) resumeClock();
      return;
    }
    tilt.enabled = control === 'tilt';
    tilt.disarm();
    resumeClock();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') pause();
  });
}
