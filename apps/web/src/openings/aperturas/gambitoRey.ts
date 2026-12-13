// Gambito de Rey: 1.e4 e5 2.f4

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 f4'

export const gambitoRey: OpeningData = {
  id: 'gambito-rey',
  name: 'Gambito de Rey',
  alias: "King's Gambit",
  side: 'w',
  summary:
    'La apertura romántica: las blancas entregan un peón para abrir la columna f y atacar al rey negro. Partidas agudas en las que la iniciativa vale más que el material.',
  lines: [
    {
      name: 'Gambito Kieseritzky',
      moves: `${TRUNK} exf4 Nf3 g5 h4 g4 Ne5`,
      plan: 'El caballo de e5 es fuerte: apóyalo con d4 y recupera el peón de f4 con Bxf4. El flanco de rey negro está lleno de agujeros (f6, h6, f5): lleva tus piezas hacia allí.',
    },
    {
      name: 'Defensa Moderna',
      moves: `${TRUNK} exf4 Nf3 d5 exd5 Nf6 Bb5+ c6 dxc6 bxc6 Bc4`,
      plan: 'Has quedado con un peón menos pero estructura sana. Enroca, juega d4 y recupera el peón de f4 con Bxf4. Tu alfil de c4 sigue apuntando a f7.',
    },
    {
      name: 'Gambito Rehusado',
      moves: `${TRUNK} Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2`,
      plan: 'Tienes el centro ideal (e4 y d4) y la columna f semiabierta. Desarrolla con Nc3 y Bd3, enroca y empuja e5 cuando puedas para echar al caballo de f6.',
    },
    {
      name: 'Contragambito Falkbeer',
      moves: `${TRUNK} d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5 Qe2`,
      plan: 'La dama clava el caballo de e4 contra el rey. Desarrolla con Be3 o Nc3 y enroca largo si hace falta. Tienes un peón de más en d5: consérvalo.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    [TRUNK]: {
      name: 'Gambito de Rey',
      comment:
        'Ofrece un peón para quitar el peón negro de e5 y abrir la columna f contra el rey negro.',
    },
    [`${TRUNK} exf4`]: {
      name: 'Gambito de Rey Aceptado',
      comment: 'Las negras toman el peón. Ahora el centro es de las blancas.',
    },
    [`${TRUNK} exf4 Nf3`]: { comment: 'Impide …Qh4+ y prepara d4.' },
    [`${TRUNK} exf4 Nf3 g5`]: { comment: 'Las negras defienden el peón de f4 con otro peón.' },
    [`${TRUNK} exf4 Nf3 g5 h4`]: { comment: 'Golpea la cadena de peones por la base.' },
    [`${TRUNK} exf4 Nf3 g5 h4 g4 Ne5`]: {
      comment: 'El caballo salta a una casilla central y ataca g4 y f7.',
    },
    [`${TRUNK} exf4 Nf3 d5`]: {
      comment: 'Las negras devuelven un peón para desarrollarse rápido.',
    },
    [`${TRUNK} Bc5`]: {
      comment: 'Rehúsa el gambito: el alfil impide enrocar a las blancas (controla g1).',
    },
    [`${TRUNK} Bc5 Nf3 d6 c3`]: { comment: 'Prepara d4 para echar al alfil.' },
    [`${TRUNK} d5`]: { comment: 'Contragambito: las negras responden atacando ellas.' },
    [`${TRUNK} d5 exd5 e4`]: { comment: 'El peón de e4 molesta el desarrollo blanco.' },
  },
}
