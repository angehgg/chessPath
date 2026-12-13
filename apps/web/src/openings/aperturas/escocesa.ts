// Apertura Escocesa: 1.e4 e5 2.Nf3 Nc6 3.d4

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nf3 Nc6 d4'
const MAIN = `${TRUNK} exd4 Nxd4`

export const escocesa: OpeningData = {
  id: 'escocesa',
  name: 'Apertura Escocesa',
  side: 'w',
  summary:
    'Las blancas abren el centro en la tercera jugada. Juego directo y fácil de entender: más espacio, piezas activas y pocas sutilezas que memorizar.',
  lines: [
    {
      name: 'Variante Clásica',
      moves: `${MAIN} Bc5 Be3 Qf6 c3 Nge7 Bc4`,
      plan: 'Enroca rápido y juega Nc2 o Nb3 si te presionan d4. Tu ventaja es el peón de e4 en el centro: apóyalo con f3 o Nd2 y busca f4 para atacar el flanco de rey.',
    },
    {
      name: 'Variante Mieses',
      moves: `${MAIN} Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4`,
      plan: 'Echa al caballo y gana espacio. Tras …Ba6, defiende con b3 o Nd2 y desarrolla el alfil a b2 o a3. Los peones negros de c7 y c6 están doblados: a largo plazo son una debilidad.',
    },
    {
      name: 'Variante Schmidt',
      moves: `${MAIN} Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5`,
      plan: 'Las negras tienen un peón aislado en d5. Bloquéalo con un caballo en d4, cambia piezas y atácalo con todo. Con Bg5 y Qf3 presionas el caballo que lo defiende.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    'e4 e5 Nf3': { comment: 'Desarrolla atacando e5.' },
    [TRUNK]: {
      name: 'Apertura Escocesa',
      comment: 'Abre el centro de inmediato: el peón de e5 no puede mantenerse.',
    },
    [`${TRUNK} exd4`]: { comment: 'Capturar es casi obligatorio.' },
    [MAIN]: {
      comment: 'El caballo recupera el peón y queda muy centralizado.',
    },
    [`${MAIN} Bc5`]: { comment: 'Ataca al caballo de d4, ahora defendido solo por la dama.' },
    [`${MAIN} Bc5 Be3`]: { comment: 'Defiende el caballo y desarrolla una pieza.' },
    [`${MAIN} Bc5 Be3 Qf6`]: { comment: 'Tres piezas atacan d4: hay que reforzarlo.' },
    [`${MAIN} Bc5 Be3 Qf6 c3`]: { comment: 'Un peón defiende d4. Ahora ya no se puede ganar.' },
    [`${MAIN} Nf6`]: { comment: 'Las negras atacan el peón de e4.' },
    [`${MAIN} Nf6 Nxc6`]: { comment: 'Cambia caballos para avanzar e5 con tiempo.' },
    [`${MAIN} Nf6 Nxc6 bxc6 e5`]: { comment: 'Echa al caballo de f6 y gana espacio.' },
    [`${MAIN} Nf6 Nxc6 bxc6 e5 Qe7 Qe2`]: {
      comment: 'Clavada por la columna e: el peón de e5 queda defendido.',
    },
    [`${MAIN} Nf6 Nc3`]: { comment: 'Defiende e4 desarrollando: lo más natural.' },
    [`${MAIN} Nf6 Nc3 Bb4`]: { comment: 'Clava el caballo de c3 para volver a atacar e4.' },
  },
}
