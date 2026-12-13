// Gambito de Dama: 1.d4 d5 2.c4

import type { OpeningData } from '../tree'

const TRUNK = 'd4 d5 c4'

export const gambitoDama: OpeningData = {
  id: 'gambito-dama',
  name: 'Gambito de Dama',
  alias: "Queen's Gambit",
  side: 'w',
  summary:
    'Las blancas ofrecen el peón de c4 para quitarle el centro a las negras. No es un gambito de verdad: si las negras lo toman, lo recuperan casi siempre.',
  lines: [
    {
      name: 'Gambito de Dama Aceptado',
      moves: `${TRUNK} dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6`,
      plan: 'Has recuperado el peón y tienes el centro. Juega Qe2, Rd1 y prepara e4 o d5 para abrir líneas. Si el peón de d4 queda aislado, úsalo como apoyo para tus caballos en e5 y c5.',
    },
    {
      name: 'Defensa Ortodoxa',
      moves: `${TRUNK} e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1`,
      plan: 'Presiona por la columna c: Bd3, O-O y Qc2. Si las negras cambian en c4, retoma con el alfil. El plan típico es el «ataque de minorías»: avanzar b4 y b5 para debilitar los peones negros del flanco de dama.',
    },
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7 Qc2`,
      plan: 'La estructura está fijada. Elige entre el ataque de minorías (Rb1, b4, b5) para dejar a las negras con un peón débil en c6, o enroca largo y lanza tus peones del flanco de rey.',
    },
    {
      name: 'Defensa Eslava',
      moves: `${TRUNK} c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4`,
      plan: 'Has recuperado el peón. Enroca, juega Qe2 y prepara e4 para echar al alfil de f5 y ganar el centro. El peón de a4 impide …b5, pero deja la casilla b4 a las negras.',
    },
  ],
  notes: {
    d4: { comment: 'Ocupa el centro. Este peón ya está defendido por la dama.' },
    'd4 d5': { comment: 'Las negras impiden e4 ocupando también el centro.' },
    [TRUNK]: {
      name: 'Gambito de Dama',
      comment:
        'Ataca el peón de d5 desde un lado. Si las negras lo cambian, ya no tienen peón en el centro.',
    },
    [`${TRUNK} dxc4`]: {
      comment: 'Las negras aceptan, pero no intentarán conservar el peón: buscan desarrollo libre.',
    },
    [`${TRUNK} dxc4 Nf3`]: { comment: 'Impide …e5 y desarrolla antes de recuperar el peón.' },
    [`${TRUNK} dxc4 Nf3 Nf6 e3`]: { comment: 'Abre la diagonal del alfil para retomar en c4.' },
    [`${TRUNK} dxc4 Nf3 Nf6 e3 e6 Bxc4 c5`]: {
      comment: 'Las negras atacan tu centro: la jugada típica en todas estas posiciones.',
    },
    [`${TRUNK} e6`]: {
      name: 'Gambito de Dama Rehusado',
      comment: 'Defiende d5 con un peón. Sólido, aunque encierra el alfil de c8.',
    },
    [`${TRUNK} e6 Nc3`]: { comment: 'Más presión sobre d5.' },
    [`${TRUNK} e6 Nc3 Nf6 Bg5`]: {
      comment: 'Clava el caballo que defiende d5: la presión aumenta.',
    },
    [`${TRUNK} e6 Nc3 Nf6 Bg5 Be7`]: { comment: 'Deshace la clavada y prepara el enroque.' },
    [`${TRUNK} e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1`]: {
      comment: 'La torre va a la columna c, que se abrirá cuando alguien cambie en d5 o c4.',
    },
    [`${TRUNK} e6 Nc3 Nf6 cxd5`]: {
      comment: 'Las blancas fijan la estructura de peones antes de desarrollarse.',
    },
    [`${TRUNK} e6 Nc3 Nf6 cxd5 exd5`]: {
      comment: 'Retomando con el peón e, el alfil de c8 queda libre.',
    },
    [`${TRUNK} c6`]: {
      comment: 'Defiende d5 sin encerrar el alfil de c8, que podrá salir a f5 o g4.',
    },
    [`${TRUNK} c6 Nf3 Nf6 Nc3 dxc4`]: {
      comment: 'Ahora sí, las negras toman el peón y amenazan defenderlo con …b5.',
    },
    [`${TRUNK} c6 Nf3 Nf6 Nc3 dxc4 a4`]: {
      comment: 'Impide …b5: el peón de c4 no podrá sostenerse.',
    },
  },
}
