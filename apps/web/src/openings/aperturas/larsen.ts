// Apertura Larsen: 1.b3

import type { OpeningData } from '../tree'

export const larsen: OpeningData = {
  id: 'larsen',
  name: 'Apertura Larsen',
  alias: 'Nimzo-Larsen Attack',
  side: 'w',
  summary:
    'El alfil sale por b2 y vigila la gran diagonal y la casilla e5. Flexible y poco teórica: las blancas deciden el centro más tarde.',
  lines: [
    {
      name: 'Contra 1…e5',
      moves: 'b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6 f4 Qh4+ g3 Qe7 Nf3',
      plan: 'Presiona e5 con el alfil de b2, f4 y Nf3; el Bb5 aumenta la presión sobre el caballo que lo defiende. Enroca corto y cambia en c6 cuando ganes el peón de e5.',
    },
    {
      name: 'Contra 1…d5',
      moves: 'b3 d5 Bb2 Nf6 e3 e6 Nf3 c5 c4 Nc6 cxd5 exd5 Be2 Be7 O-O O-O d4',
      plan: 'Las negras tienen un peón aislado o colgante. Bloquéalo con piezas (Nc3, Rc1, dxc5) y cambia piezas menores: en el final ese peón será débil.',
    },
    {
      name: 'Contra 1…Nf6',
      moves: 'b3 Nf6 Bb2 g6 c4 Bg7 g3 O-O Bg2 d6 Nf3 e5 O-O',
      plan: 'Dos fianchettos: tus alfiles barren el tablero. Juega d3, Nc3 y prepara b4 para ganar espacio en el flanco de dama.',
    },
  ],
  notes: {
    b3: {
      name: 'Apertura Larsen',
      comment: 'Prepara el fianchetto: el alfil irá a b2.',
    },
    'b3 e5': { comment: 'Las negras ocupan el centro y tapan la diagonal.' },
    'b3 e5 Bb2': { comment: 'El alfil ya ataca e5.' },
    'b3 e5 Bb2 Nc6 e3 d5 Bb5': { comment: 'Más presión: ataca al defensor de e5.' },
    'b3 d5 Bb2 Nf6 e3 e6 Nf3 c5 c4': { comment: 'Golpea el centro negro desde el flanco.' },
    'b3 Nf6 Bb2 g6': { comment: 'Las negras oponen su propio alfil en la gran diagonal.' },
  },
}
