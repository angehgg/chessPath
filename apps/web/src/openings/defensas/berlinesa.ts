// Defensa Berlinesa contra la Española: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nf3 Nc6 Bb5 Nf6'
const MAIN = `${TRUNK} O-O Nxe4`

export const berlinesa: OpeningData = {
  id: 'berlinesa',
  name: 'Defensa Berlinesa',
  alias: 'Contra la Apertura Española',
  side: 'b',
  summary:
    'La defensa más sólida contra la Española: las negras contraatacan e4 y, en la línea principal, llegan a un final sin damas muy difícil de ganar para las blancas.',
  lines: [
    {
      name: 'Muro de Berlín',
      moves: `${MAIN} d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8 h3 h5`,
      plan: 'Tienes los dos alfiles; las blancas, la mayoría de peones en el flanco de rey. Juega …Be7, …Be6 y …Rd8; usa …h5 y …h4 para frenar sus peones. Tu rey en e8 o c8 está seguro sin damas.',
    },
    {
      name: 'Contra Re1',
      moves: `${MAIN} Re1 Nd6 Nxe5 Be7 Bf1 Nxe5 Rxe5 O-O d4 Bf6 Re1 Re8`,
      plan: 'Posición simétrica y equilibrada. Juega …Rxe1 para cambiar torres, …Nf5 y …d5, y desarrolla el alfil de c8. Sin debilidades, el empate es muy probable si juegas con cuidado.',
    },
    {
      name: 'Contra d3',
      moves: `${TRUNK} d3 Bc5 c3 O-O O-O d6 Nbd2 a6 Ba4 Ba7 h3 Ne7`,
      plan: 'Lleva el caballo a g6 y prepara …c6 y …d5 para tomar el centro. Tu alfil de a7 apunta a f2 y está a salvo de los ataques con peones.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 e5 Nf3 Nc6 Bb5': { comment: 'La Española: el alfil ataca a tu defensor de e5.' },
    [TRUNK]: {
      name: 'Defensa Berlinesa',
      comment: 'No te preocupes por el alfil: contraataca e4.',
    },
    [`${TRUNK} O-O`]: { comment: 'Las blancas enrocan y dejan e4 sin defender.' },
    [MAIN]: { comment: 'Tomas el peón. Las blancas lo recuperarán pronto.' },
    [`${MAIN} d4 Nd6`]: { comment: 'El caballo vuelve atacando al alfil de b5.' },
    [`${MAIN} d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8`]: {
      name: 'Muro de Berlín',
      comment: 'Sin damas: has perdido el enroque, pero no importa en un final.',
    },
    [`${MAIN} Re1`]: { comment: 'Recupera el peón por la columna e.' },
    [`${TRUNK} d3`]: { comment: 'Las blancas evitan el final y juegan una Española lenta.' },
  },
}
