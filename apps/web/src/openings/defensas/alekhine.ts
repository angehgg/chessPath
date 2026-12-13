// Defensa Alekhine: 1.e4 Nf6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 Nf6 e5 Nd5 d4 d6'

export const alekhine: OpeningData = {
  id: 'alekhine',
  name: 'Defensa Alekhine',
  side: 'b',
  summary:
    'Una defensa provocadora: las negras invitan a los peones blancos a avanzar para atacarlos después. El centro blanco es grande, pero puede convertirse en un blanco.',
  lines: [
    {
      name: 'Variante Moderna',
      moves: `${TRUNK} Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6`,
      plan: 'Presiona el centro blanco: …O-O, …Nc6 y …dxe5. El peón de e5 y el de d4 son tus blancos. Si cambias en f3, tus piezas atacarán d4 con más fuerza.',
    },
    {
      name: 'Ataque de los Cuatro Peones',
      moves: `${TRUNK} c4 Nb6 f4 dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6`,
      plan: 'El centro blanco está sobreextendido. Ataca d4 con …Qd7, …O-O-O y …Rd8, o con …Bb4 y …c5. Si el centro cae, las blancas tendrán debilidades por todas partes.',
    },
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} c4 Nb6 exd6 exd6 Nc3 Be7 Bd3 Nc6 Nge2 O-O O-O Bg4`,
      plan: 'Posición sólida y sin debilidades. Juega …Bf6 para presionar d4 y …Re8 para controlar la columna e. El caballo de b6 puede volver al centro por d7.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 Nf6': {
      name: 'Defensa Alekhine',
      comment: 'Atacas e4 con el caballo: invitas al peón blanco a avanzar.',
    },
    'e4 Nf6 e5': { comment: 'Las blancas ganan tiempo echando al caballo.' },
    'e4 Nf6 e5 Nd5': { comment: 'El caballo se va al centro, donde ningún peón lo ataca aún.' },
    [TRUNK]: { comment: 'Atacas e5 inmediatamente: empieza la lucha contra el centro.' },
    [`${TRUNK} Nf3`]: { comment: 'Las blancas no avanzan más: desarrollan y defienden e5.' },
    [`${TRUNK} Nf3 Bg4`]: { comment: 'Clava el caballo que defiende e5.' },
    [`${TRUNK} c4 Nb6`]: { comment: 'El caballo se retira a una casilla desde la que ataca c4.' },
    [`${TRUNK} c4 Nb6 f4`]: {
      comment: 'Cuatro peones en el centro: impresionante, pero difícil de mantener.',
    },
    [`${TRUNK} c4 Nb6 exd6`]: { comment: 'Las blancas cambian para evitar complicaciones.' },
  },
}
