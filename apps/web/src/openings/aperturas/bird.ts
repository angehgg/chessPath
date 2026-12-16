// Apertura Bird: 1.f4

import type { OpeningData } from '../tree'

export const bird: OpeningData = {
  id: 'bird',
  name: 'Apertura Bird',
  alias: "Bird's Opening",
  side: 'w',
  summary:
    'Las blancas controlan e5 con el peón de f, como una Holandesa con los colores cambiados. Lleva a posiciones de ataque en el flanco de rey.',
  lines: [
    {
      name: 'Contra …d5',
      moves: 'f4 d5 Nf3 Nf6 e3 g6 b3 Bg7 Bb2 O-O Be2 c5 O-O Nc6',
      plan: 'Tu alfil de b2 y el peón de f4 dominan e5. Lleva el caballo a e5, juega Qe1–h4 y ataca en el flanco de rey. Si las negras juegan …d4, cierra con e4 o golpea con exd4.',
    },
    {
      name: 'Contra el Gambito From',
      moves: 'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5 g3 g4 Nh4 Ne7 d4',
      plan: 'Tienes un peón de más pero tu rey está algo expuesto. Desarrolla con Nc3, Bf4 y e4, cambia piezas y no tengas prisa por enrocar en el flanco de rey.',
    },
    {
      name: 'Esquema Leningrado',
      moves: 'f4 Nf6 Nf3 g6 e3 Bg7 Be2 O-O O-O d6 d3 c5 Qe1 Nc6',
      plan: 'Lleva la dama a h4 y prepara e4 para abrir el juego en el flanco de rey. El caballo de b1 puede ir a d2 o c3.',
    },
  ],
  notes: {
    f4: {
      name: 'Apertura Bird',
      comment: 'Controla e5 desde el flanco. A cambio, el rey queda un poco más expuesto.',
    },
    'f4 d5 Nf3': { comment: 'Desarrolla y refuerza el control de e5.' },
    'f4 d5 Nf3 Nf6 e3 g6 b3': { comment: 'El alfil irá a b2, también apuntando a e5.' },
    'f4 e5': {
      name: 'Gambito From',
      comment: 'Las negras sacrifican un peón para abrir líneas contra tu rey.',
    },
    'f4 e5 fxe5 d6 exd6 Bxd6 Nf3': {
      comment: 'Imprescindible: tapa la diagonal h4–e1 y evita …Qh4+.',
    },
    'f4 Nf6 Nf3 g6': { comment: 'Las negras preparan el fianchetto en g7.' },
  },
}
