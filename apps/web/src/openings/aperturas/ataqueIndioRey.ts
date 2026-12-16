// Ataque Indio de Rey: d3, Nf3, g3, Bg2 y O-O, contra casi cualquier defensa

import type { OpeningData } from '../tree'

const FRANCESA = 'e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 g3 Nc6 Bg2 Be7 O-O O-O'

export const ataqueIndioRey: OpeningData = {
  id: 'ataque-indio-rey',
  name: 'Ataque Indio de Rey',
  alias: "King's Indian Attack",
  side: 'w',
  summary:
    'Un sistema: casi siempre las mismas jugadas (Nf3, g3, Bg2, O-O, d3 y e4) contra cualquier defensa. Poca teoría y un plan de ataque claro en el flanco de rey.',
  lines: [
    {
      name: 'Contra la Francesa',
      moves: `${FRANCESA} Re1 b5 e5 Nd7 Nf1`,
      plan: 'El peón de e5 te da espacio en el flanco de rey. Lleva el caballo de f1 a h2 o e3 y g4, empuja h4 y h5, y ataca al rey negro. Las negras atacarán en el otro flanco: sé más rápido.',
    },
    {
      name: 'Contra la Siciliana',
      moves: 'e4 c5 Nf3 Nc6 d3 g6 g3 Bg7 Bg2 e5 O-O Nge7 c3 O-O a3',
      plan: 'Prepara b4 para ganar espacio en el flanco de dama, o d4 para abrir el centro. Si las negras juegan …f5, cambia en f5 y presiona por la diagonal de tu alfil de g2.',
    },
    {
      name: 'Con 1.Nf3',
      moves: 'Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5 e4 dxe4 dxe4 Bc5 c3 O-O',
      plan: 'El centro está equilibrado. Juega h3 para preguntarle al alfil de g4, Qc2 y Nc4. Un plan habitual es b4 y a4 para ganar espacio en el flanco de dama.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    'e4 e6 d3': {
      name: 'Ataque Indio de Rey',
      comment: 'En lugar de d4, un centro más modesto pero muy sólido: d3 y e4.',
    },
    'e4 e6 d3 d5 Nd2': { comment: 'Defiende e4 con el caballo para no cambiar peones.' },
    [FRANCESA]: { comment: 'Ya tienes tu esquema: alfil en g2 y rey enrocado.' },
    [`${FRANCESA} Re1 b5 e5`]: {
      comment: 'Gana espacio y echa al caballo de f6, el mejor defensor del rey negro.',
    },
    [`${FRANCESA} Re1 b5 e5 Nd7 Nf1`]: {
      comment: 'El caballo va camino del flanco de rey para atacar.',
    },
    'e4 c5 Nf3 Nc6 d3': { comment: 'El mismo esquema también funciona contra la Siciliana.' },
    Nf3: { comment: 'También se puede empezar con el caballo y decidir más tarde.' },
    'Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5 e4': {
      comment: 'La ruptura central típica, apoyada por d3 y el caballo de d2.',
    },
  },
}
