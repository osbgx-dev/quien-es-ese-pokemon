export const siteNames = { es: '¿Quién es ese Pokémon?', en: 'Who’s That Pokémon?' } as const;
export const siteName = (lang: 'es' | 'en') => siteNames[lang];

export const languages = { es: 'Español', en: 'English' } as const;
export type Lang = keyof typeof languages;

/** Rutas equivalentes en cada idioma (sin base, con barra final). */
export const routes = {
  home: { es: '/', en: '/en/' },
  legal: { es: '/aviso-legal/', en: '/en/legal/' },
} as const;
export type RouteKey = keyof typeof routes;

export const typeNames: Record<Lang, Record<string, string>> = {
  es: {
    normal: 'Normal', fire: 'Fuego', water: 'Agua', grass: 'Planta', electric: 'Eléctrico',
    ice: 'Hielo', fighting: 'Lucha', poison: 'Veneno', ground: 'Tierra', flying: 'Volador',
    psychic: 'Psíquico', bug: 'Bicho', rock: 'Roca', ghost: 'Fantasma', dragon: 'Dragón',
    dark: 'Siniestro', steel: 'Acero', fairy: 'Hada',
  },
  en: {
    normal: 'Normal', fire: 'Fire', water: 'Water', grass: 'Grass', electric: 'Electric',
    ice: 'Ice', fighting: 'Fighting', poison: 'Poison', ground: 'Ground', flying: 'Flying',
    psychic: 'Psychic', bug: 'Bug', rock: 'Rock', ghost: 'Ghost', dragon: 'Dragon',
    dark: 'Dark', steel: 'Steel', fairy: 'Fairy',
  },
};

export const regions = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Teselia', 'Kalos', 'Alola', 'Galar', 'Paldea'];
export const regionsEn = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar', 'Paldea'];

export const ui = {
  es: {
    'meta.title': '¿Quién es ese Pokémon? · Juego de adivinar para jugar con amigos',
    'meta.description':
      'Adivina el Pokémon por su silueta o con el móvil en la frente. Gratis, sin instalar nada, con más de 1000 Pokémon, filtros por generación y tipo, equipos o jugadores y modo sin conexión.',
    'nav.play': 'Jugar',
    'nav.how': 'Cómo se juega',
    'nav.faq': 'Preguntas',
    'nav.legal': 'Aviso legal',
    'nav.lang': 'English',
    'skip': 'Saltar al juego',

    'hero.kicker': 'Juego de fiesta',
    'hero.title': '¿Quién es ese Pokémon?',
    'hero.lead':
      'Adivina por la silueta, con el móvil en la frente o con mímica. Elige el modo, ajusta qué Pokémon entran y juega por equipos o cada uno por su cuenta.',

    'modes.title': '1. Elige el modo',
    'mode.classic': 'Clásico',
    'mode.classic.desc': 'Móvil en la frente. Tus amigos te dan pistas sin decir el nombre.',
    'mode.ask': 'Preguntas',
    'mode.ask.desc': 'Móvil en la frente. Tú haces preguntas de sí o no hasta dar con él.',
    'mode.interrogate': 'Interrogatorio',
    'mode.interrogate.desc': 'Solo tú ves la pantalla. Los demás te preguntan para adivinarlo.',
    'mode.charades': 'Mímica',
    'mode.charades.desc': 'Solo tú ves la pantalla y lo representas sin hablar.',
    'mode.silhouette': '¿Quién es ese Pokémon?',
    'mode.silhouette.desc': 'Todos ven la silueta. El punto es para quien diga primero el nombre.',

    'filters.title': '2. Qué Pokémon entran',
    'filters.gens': 'Generaciones',
    'filters.gen': 'Gen',
    'filters.all': 'Todas',
    'filters.none': 'Ninguna',
    'filters.types': 'Tipos',
    'filters.types.hint': 'Si no marcas ninguno, entran todos.',
    'filters.clear': 'Quitar',
    'filters.stage': 'Etapa evolutiva',
    'filters.stage.all': 'Todas',
    'filters.stage.first': 'Primeras etapas',
    'filters.stage.final': 'Evoluciones finales',
    'filters.legendary': 'Legendarios',
    'filters.mythical': 'Singulares',
    'filters.starters': 'Solo iniciales',
    'filters.count': 'Pokémon en el mazo',
    'filters.empty': 'Ningún Pokémon cumple esos filtros.',

    'game.title': '3. La partida',
    'game.duration': 'Tiempo por turno',
    'game.seconds': 's',
    'game.teams': 'Equipos',
    'game.team': 'Equipo',
    'game.player': 'Jugador',
    'game.groupBy': 'Se juega por',
    'game.byTeams': 'Equipos',
    'game.byPlayers': 'Jugadores',
    'game.count': 'Participantes',
    'game.rounds': 'Rondas',
    'game.names': 'Nombres (en orden de turno)',
    'game.cards': 'Pokémon por partida',
    'game.cardTime': 'Tiempo por Pokémon',
    'game.noLimit': 'Sin límite',

    'display.title': '4. Pantalla y controles',
    'display.show': 'Qué se muestra',
    'display.both': 'Imagen y nombre',
    'display.name': 'Solo nombre',
    'display.image': 'Solo imagen',
    'display.art': 'Estilo de imagen',
    'display.art.hd': 'Ilustración',
    'display.art.pixel': 'Pixel',
    'display.info': 'Mostrar tipo y generación (ayuda a dar pistas)',
    'controls.title': 'Control',
    'controls.auto': 'Automático',
    'controls.tilt': 'Inclinar',
    'controls.tap': 'Tocar',
    'controls.invert': 'Invertir inclinación',
    'controls.sound': 'Sonido',
    'controls.vibration': 'Vibración',

    'start': '¡A jugar!',
    'loading': 'Cargando Pokémon…',

    'ready.forehead': 'Ponte el móvil en la frente, en horizontal y con la pantalla hacia tus amigos.',
    'ready.hand': 'Mira la pantalla solo tú. Que nadie más la vea.',
    'ready.tilt': 'Inclina hacia abajo si aciertas y hacia arriba para pasar.',
    'ready.tap': 'Toca a la derecha si aciertas y a la izquierda para pasar.',
    'ready.buttons': 'Usa los botones de abajo para marcar acierto o pase.',
    'ready.turn': 'Turno de',
    'ready.start': 'Empezar',
    'ready.motionDenied': 'No se pudo usar el sensor de movimiento. Juega tocando la pantalla.',
    'ready.silhouette': 'Todos miran la pantalla. Quien diga primero el nombre se lleva el punto.',
    'ready.silhouette.sub': 'Pulsa «Correcto» y elige quién acertó.',
    'ready.rotate': 'Gira el móvil a horizontal para verlo mejor.',
    'wait.forehead': 'Colócalo en la frente…',
    'wait.skip': 'Toca para empezar ya',

    'play.correct': '¡Correcto!',
    'play.pass': 'Paso',
    'play.timeUp': '¡Tiempo!',
    'play.pause': 'Pausa',
    'play.guessed': 'Adivinado',
    'play.skip': 'Pasar',
    'play.correctBtn': 'Correcto',
    'who.title': '¿Quién acertó?',
    'who.cancel': 'Cancelar',
    'reveal.point': '+1 para',
    'reveal.nobody': 'Nadie acertó',
    'pause.title': 'Partida en pausa',
    'pause.resume': 'Continuar',
    'pause.endTurn': 'Terminar turno',
    'pause.endGame': 'Terminar partida',
    'pause.quit': 'Salir al menú',

    'turn.title': 'Fin del turno',
    'turn.points': 'puntos',
    'turn.point': 'punto',
    'turn.next': 'Siguiente turno',
    'turn.results': 'Ver resultados',
    'turn.empty': 'No salió ninguna carta.',
    'final.title': 'Resultados',
    'final.winner': 'Gana',
    'final.tie': 'Empate',
    'final.again': 'Jugar otra vez',
    'final.settings': 'Cambiar ajustes',
    'round': 'Ronda',

    'how.title': 'Cómo se juega',
    'how.1.t': 'Prepara la partida',
    'how.1.d':
      'Elige el modo y qué Pokémon pueden salir: por generación, tipo, etapa evolutiva o solo los iniciales. Juega por equipos o escribe el nombre de cada jugador para repartir los turnos.',
    'how.2.t': 'Móvil a la frente',
    'how.2.d':
      'En los modos Clásico y Preguntas, quien juega se pone el móvil en la frente en horizontal. Solo los demás ven qué Pokémon salió.',
    'how.3.t': 'Inclina para responder',
    'how.3.d':
      'Si aciertas, inclina la pantalla hacia el suelo. Si quieres pasar, hacia el techo. También puedes jugar tocando la pantalla o con las flechas del teclado.',
    'how.4.t': 'Suma puntos',
    'how.4.d':
      'Cada acierto vale un punto. Al terminar el tiempo ves qué cartas salieron y le toca al siguiente equipo.',

    'faq.title': 'Preguntas frecuentes',
    'faq.1.q': '¿Es gratis? ¿Hay que instalar algo?',
    'faq.1.a':
      'Es gratis y se juega desde el navegador. Si quieres, puedes añadirlo a la pantalla de inicio y abrirlo como una app.',
    'faq.2.q': 'En iPhone no funciona la inclinación, ¿qué hago?',
    'faq.2.a':
      'Safari pide permiso para usar el sensor de movimiento. Acepta el aviso al pulsar «Empezar». Si lo rechazaste, cierra la pestaña, vuelve a abrir la página y acepta.',
    'faq.3.q': '¿Funciona sin internet?',
    'faq.3.a':
      'Sí, después de la primera visita. Los nombres se guardan en el móvil; las imágenes que ya se vieron también. Si falta una imagen, se muestra el nombre.',
    'faq.6.q': '¿Cómo funciona el modo «¿Quién es ese Pokémon?»?',
    'faq.6.a':
      'Aparece la silueta negra de un Pokémon y todos miran la pantalla. Quien diga primero el nombre gana el punto: pulsa «Correcto», elige quién acertó y se revela el Pokémon.',
    'faq.4.q': '¿Cuántos Pokémon hay?',
    'faq.4.a': 'Todos los de las nueve generaciones, más de mil. Puedes filtrarlos para que la partida sea más fácil o más difícil.',
    'faq.5.q': '¿Es un juego oficial?',
    'faq.5.a':
      'No. Es un proyecto fan sin ánimo de lucro, sin anuncios y de código abierto. Pokémon y sus nombres son marcas de Nintendo, Game Freak y Creatures.',

    'footer.disclaimer':
      'Proyecto fan no oficial y sin ánimo de lucro. Pokémon y los nombres de los personajes son marcas registradas de Nintendo, Game Freak y Creatures Inc. Este sitio no está afiliado ni respaldado por ellos.',
    'footer.data': 'Datos de',
    'footer.code': 'Código abierto en GitHub',

    'legal.title': 'Aviso legal y privacidad',
    'legal.description': 'Información sobre derechos, fuentes de datos y privacidad de este proyecto fan.',
    'notfound.title': 'Página no encontrada',
    'notfound.text': 'Esta página no existe. Vuelve al inicio para jugar.',
    'notfound.back': 'Ir al inicio',
  },
  en: {
    'meta.title': 'Who’s That Pokémon? · Guessing party game to play with friends',
    'meta.description':
      'Guess the Pokémon from its silhouette or with the phone on your forehead. Free, no install, over 1000 Pokémon, filters by generation and type, teams or players and offline play.',
    'nav.play': 'Play',
    'nav.how': 'How to play',
    'nav.faq': 'FAQ',
    'nav.legal': 'Legal',
    'nav.lang': 'Español',
    'skip': 'Skip to the game',

    'hero.kicker': 'Party game',
    'hero.title': 'Who’s That Pokémon?',
    'hero.lead':
      'Guess from the silhouette, with the phone on your forehead or by acting it out. Pick a mode, choose which Pokémon show up and play in teams or on your own.',

    'modes.title': '1. Pick a mode',
    'mode.classic': 'Classic',
    'mode.classic.desc': 'Phone on your forehead. Friends give clues without saying the name.',
    'mode.ask': 'Questions',
    'mode.ask.desc': 'Phone on your forehead. You ask yes-or-no questions until you get it.',
    'mode.interrogate': 'Interrogation',
    'mode.interrogate.desc': 'Only you see the screen. The others ask questions to guess it.',
    'mode.charades': 'Charades',
    'mode.charades.desc': 'Only you see the screen and act it out without talking.',
    'mode.silhouette': 'Who’s That Pokémon?',
    'mode.silhouette.desc': 'Everyone sees the silhouette. First to say the name gets the point.',

    'filters.title': '2. Which Pokémon',
    'filters.gens': 'Generations',
    'filters.gen': 'Gen',
    'filters.all': 'All',
    'filters.none': 'None',
    'filters.types': 'Types',
    'filters.types.hint': 'Leave all unchecked to include every type.',
    'filters.clear': 'Clear',
    'filters.stage': 'Evolution stage',
    'filters.stage.all': 'All',
    'filters.stage.first': 'First stages',
    'filters.stage.final': 'Final evolutions',
    'filters.legendary': 'Legendary',
    'filters.mythical': 'Mythical',
    'filters.starters': 'Starters only',
    'filters.count': 'Pokémon in the deck',
    'filters.empty': 'No Pokémon match these filters.',

    'game.title': '3. The game',
    'game.duration': 'Time per turn',
    'game.seconds': 's',
    'game.teams': 'Teams',
    'game.team': 'Team',
    'game.player': 'Player',
    'game.groupBy': 'Play as',
    'game.byTeams': 'Teams',
    'game.byPlayers': 'Players',
    'game.count': 'Participants',
    'game.rounds': 'Rounds',
    'game.names': 'Names (in turn order)',
    'game.cards': 'Pokémon per game',
    'game.cardTime': 'Time per Pokémon',
    'game.noLimit': 'No limit',

    'display.title': '4. Screen and controls',
    'display.show': 'What is shown',
    'display.both': 'Image and name',
    'display.name': 'Name only',
    'display.image': 'Image only',
    'display.art': 'Image style',
    'display.art.hd': 'Artwork',
    'display.art.pixel': 'Pixel',
    'display.info': 'Show type and generation (helps giving clues)',
    'controls.title': 'Control',
    'controls.auto': 'Automatic',
    'controls.tilt': 'Tilt',
    'controls.tap': 'Tap',
    'controls.invert': 'Invert tilt',
    'controls.sound': 'Sound',
    'controls.vibration': 'Vibration',

    'start': 'Play!',
    'loading': 'Loading Pokémon…',

    'ready.forehead': 'Put the phone on your forehead, landscape, with the screen facing your friends.',
    'ready.hand': 'Only you look at the screen. Keep it hidden.',
    'ready.tilt': 'Tilt down when you get it right, tilt up to pass.',
    'ready.tap': 'Tap the right side when you get it, the left side to pass.',
    'ready.buttons': 'Use the buttons below to mark a guess or a pass.',
    'ready.turn': 'Up next:',
    'ready.start': 'Start',
    'ready.motionDenied': 'The motion sensor is not available. Play by tapping the screen.',
    'ready.silhouette': 'Everyone watches the screen. First to say the name gets the point.',
    'ready.silhouette.sub': 'Press “Correct” and pick who got it.',
    'ready.rotate': 'Turn your phone sideways for a better view.',
    'wait.forehead': 'Place it on your forehead…',
    'wait.skip': 'Tap to start now',

    'play.correct': 'Correct!',
    'play.pass': 'Pass',
    'play.timeUp': 'Time!',
    'play.pause': 'Pause',
    'play.guessed': 'Got it',
    'play.skip': 'Pass',
    'play.correctBtn': 'Correct',
    'who.title': 'Who got it?',
    'who.cancel': 'Cancel',
    'reveal.point': '+1 for',
    'reveal.nobody': 'Nobody got it',
    'pause.title': 'Game paused',
    'pause.resume': 'Resume',
    'pause.endTurn': 'End turn',
    'pause.endGame': 'End game',
    'pause.quit': 'Back to menu',

    'turn.title': 'Turn over',
    'turn.points': 'points',
    'turn.point': 'point',
    'turn.next': 'Next turn',
    'turn.results': 'See results',
    'turn.empty': 'No cards came up.',
    'final.title': 'Results',
    'final.winner': 'Winner',
    'final.tie': 'Tie',
    'final.again': 'Play again',
    'final.settings': 'Change settings',
    'round': 'Round',

    'how.title': 'How to play',
    'how.1.t': 'Set up the game',
    'how.1.d':
      'Pick a mode and which Pokémon can show up: by generation, type, evolution stage or starters only. Play in teams, or enter each player’s name to share out the turns.',
    'how.2.t': 'Phone to forehead',
    'how.2.d':
      'In Classic and Questions modes, the player holds the phone on their forehead in landscape. Only the others can see the Pokémon.',
    'how.3.t': 'Tilt to answer',
    'how.3.d':
      'Got it? Tilt the screen toward the floor. Want to pass? Tilt it toward the ceiling. You can also tap the screen or use the arrow keys.',
    'how.4.t': 'Score points',
    'how.4.d': 'Each correct guess is one point. When time runs out you see every card, and the next team plays.',

    'faq.title': 'FAQ',
    'faq.1.q': 'Is it free? Do I need to install anything?',
    'faq.1.a': 'It is free and runs in the browser. You can add it to your home screen to open it like an app.',
    'faq.2.q': 'Tilting does not work on my iPhone. What now?',
    'faq.2.a':
      'Safari asks for permission to use the motion sensor. Accept the prompt when you press “Start”. If you denied it, close the tab, open the page again and accept.',
    'faq.3.q': 'Does it work offline?',
    'faq.3.a':
      'Yes, after your first visit. Names are stored on your phone, and so are the images you have already seen. If an image is missing, the name is shown.',
    'faq.6.q': 'How does “Who’s That Pokémon?” mode work?',
    'faq.6.a':
      'A black silhouette of a Pokémon appears and everyone watches the screen. The first to say the name gets the point: press “Correct”, pick who got it and the Pokémon is revealed.',
    'faq.4.q': 'How many Pokémon are there?',
    'faq.4.a': 'Every one from the nine generations, over a thousand. Filter them to make the game easier or harder.',
    'faq.5.q': 'Is this an official game?',
    'faq.5.a':
      'No. It is a non-profit, ad-free, open-source fan project. Pokémon and character names are trademarks of Nintendo, Game Freak and Creatures.',

    'footer.disclaimer':
      'Unofficial, non-profit fan project. Pokémon and character names are trademarks of Nintendo, Game Freak and Creatures Inc. This site is not affiliated with or endorsed by them.',
    'footer.data': 'Data from',
    'footer.code': 'Open source on GitHub',

    'legal.title': 'Legal notice and privacy',
    'legal.description': 'Rights, data sources and privacy information for this fan project.',
    'notfound.title': 'Page not found',
    'notfound.text': 'This page does not exist. Go back home to play.',
    'notfound.back': 'Go home',
  },
} as const;

export type UIKey = keyof (typeof ui)['es'];

export function useTranslations(lang: Lang) {
  return (key: UIKey): string => ui[lang][key] ?? ui.es[key];
}

/** Añade la base del sitio (p. ej. /mi-repo/) a una ruta interna. */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path}`;
}
