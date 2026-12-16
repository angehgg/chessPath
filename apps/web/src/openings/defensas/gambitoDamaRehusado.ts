// Gambito de Dama Rehusado: 1.d4 d5 2.c4 e6

import type { OpeningData } from '../tree'

const TRUNK = 'd4 d5 c4 e6 Nc3 Nf6'
const ORTHODOX = `${TRUNK} Bg5 Be7 e3 O-O Nf3 h6 Bh4`

export const gambitoDamaRehusado: OpeningData = {
  id: 'gambito-dama-rehusado',
  name: 'Gambito de Dama Rehusado',
  alias: "Queen's Gambit Declined",
  side: 'b',
  summary:
    'La respuesta clásica al Gambito de Dama: …e6 defiende d5 con un peón. Muy sólida; el reto es sacar el alfil de c8, encerrado detrás de e6.',
  lines: [
    {
      name: 'Variante Tartakower',
      moves: `${ORTHODOX} b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5`,
      plan: 'Tu alfil de c8 ya tiene salida. Juega …Be6, …c5 y …Nd7: tendrás peones colgantes en c5 y d5, fuertes si los apoyas con piezas. Cuidado con los ataques blancos contra ellos.',
    },
    {
      name: 'Variante Lasker',
      moves: `${ORTHODOX} Ne4 Bxe7 Qxe7 cxd5 Nxc3 bxc3 exd5 Qb3 Rd8`,
      plan: 'Has cambiado dos piezas y liberado tu juego. Juega …Qd6, …c5 y …Nc6; el alfil saldrá por e6 o g4. Posición muy sólida y con pocas preocupaciones.',
    },
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nf3 Re8 O-O Nf8`,
      plan: 'El caballo irá a g6 o e6 y el alfil a g4. Las blancas suelen atacar tu flanco de dama con b4–b5 (el «ataque de minorías»): responde con …a6 y …Ne4 para buscar juego en el flanco de rey.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 d5 c4': { name: 'Gambito de Dama', comment: 'Las blancas atacan tu peón de d5.' },
    'd4 d5 c4 e6': {
      name: 'Gambito de Dama Rehusado',
      comment: 'Defiende d5 con un peón. Sólido, aunque encierra el alfil de c8.',
    },
    [`${TRUNK} Bg5`]: { comment: 'Clava el caballo de f6, defensor de d5.' },
    [`${TRUNK} Bg5 Be7`]: { comment: 'Deshace la clavada y prepara el enroque.' },
    [ORTHODOX]: { name: 'Defensa Ortodoxa', comment: 'Has ganado espacio con …h6.' },
    [`${ORTHODOX} b6`]: { comment: 'El alfil de c8 saldrá por b7.' },
    [`${ORTHODOX} Ne4`]: { comment: 'Fuerza cambios para liberar tu posición.' },
    [`${TRUNK} cxd5 exd5`]: { comment: 'Ahora tu alfil de c8 tiene la diagonal libre.' },
  },
}
