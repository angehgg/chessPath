// Defensa Holandesa: 1.d4 f5

import type { OpeningData } from '../tree'

const FIANCHETTO = 'd4 f5 g3 Nf6 Bg2'

export const holandesa: OpeningData = {
  id: 'holandesa',
  name: 'Defensa Holandesa',
  alias: 'Dutch Defense',
  side: 'b',
  summary:
    'Las negras controlan e4 con el peón de f desde la primera jugada. Defensa agresiva y desequilibrada que prepara un ataque en el flanco de rey.',
  lines: [
    {
      name: 'Muro de Piedra',
      moves: `${FIANCHETTO} e6 Nf3 d5 O-O Bd6 c4 c6 b3 Qe7`,
      plan: 'Tus peones (c6, d5, e6, f5) forman un muro. Lleva el caballo a e4, y luego ataca con …g5, …Qh6 o …Rf6–h6. Tu problema es el alfil de c8: sácalo por d7–e8–h5.',
    },
    {
      name: 'Variante Leningrado',
      moves: `${FIANCHETTO} g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8`,
      plan: 'La dama va de e8 a h5 o f7. Prepara …e5 con …Nc6 o …Na6 para abrir tu alfil de g7. Con …h6 y …g5 puedes atacar en el flanco de rey.',
    },
    {
      name: 'Contra el Gambito Staunton',
      moves: 'd4 f5 e4 fxe4 Nc3 Nf6 Bg5 Nc6 d5 Ne5 Qd4 Nf7',
      plan: 'Tienes un peón de más, pero tu desarrollo va con retraso. Juega …e5 o …c6 para liberar tus piezas y …Qe7 para defender. Devolver el peón para terminar el desarrollo es una buena idea.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 f5': {
      name: 'Defensa Holandesa',
      comment: 'Controla e4 con un peón. Debilita un poco tu rey, pero gana espacio.',
    },
    [FIANCHETTO]: {
      comment: 'El alfil de g2 apunta a e4, la casilla que tú controlas.',
    },
    [`${FIANCHETTO} e6 Nf3 d5`]: {
      comment: 'Tus peones de d5 y f5 controlan e4: el caballo se instalará allí.',
    },
    [`${FIANCHETTO} e6 Nf3 d5 O-O Bd6 c4 c6`]: {
      name: 'Muro de Piedra',
      comment: 'La cadena c6–d5–e6–f5 no se puede romper con facilidad.',
    },
    [`${FIANCHETTO} g6`]: { comment: 'Fianchetto también para ti: el alfil irá a g7.' },
    [`${FIANCHETTO} g6 Nf3 Bg7 O-O O-O c4 d6`]: { comment: 'Prepara …e5.' },
    'd4 f5 e4': { comment: 'Gambito: las blancas atacan tu peón de f5 de inmediato.' },
    'd4 f5 e4 fxe4': { comment: 'Tomas el peón: si no lo haces, perderás tiempo.' },
    'd4 f5 e4 fxe4 Nc3 Nf6 Bg5': {
      comment: 'Las blancas presionan el caballo que defiende e4.',
    },
  },
}
