// Defensa Petrov: 1.e4 e5 2.Nf3 Nf6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nf3 Nf6'
const CLASSIC = `${TRUNK} Nxe5 d6 Nf3 Nxe4`

export const petrov: OpeningData = {
  id: 'petrov',
  name: 'Defensa Petrov',
  alias: 'Defensa Rusa',
  side: 'b',
  summary:
    'En lugar de defender e5, las negras contraatacan e4. Una defensa muy sólida y simétrica, con pocas trampas y fácil de jugar con un plan claro.',
  lines: [
    {
      name: 'Variante Clásica',
      moves: `${CLASSIC} d4 d5 Bd3 Be7 O-O Nc6 c4 Nb4`,
      plan: 'El caballo de b4 ataca el alfil de d3. Cambia ese alfil, juega …Be6 o …Bf5 y …O-O. Tu caballo de e4 es fuerte: mantenlo con …f5 si hace falta.',
    },
    {
      name: 'Variante Moderna',
      moves: `${TRUNK} d4 Nxe4 Bd3 d5 Nxe5 Nd7 Nxd7 Bxd7 O-O Bd6`,
      plan: 'Desarrollo completo y simétrico. Enroca, juega …Qh4 o …Re8 para presionar. Cuidado con c4: si las blancas atacan d5, defiéndelo con …c6.',
    },
    {
      name: 'Tres Caballos',
      moves: `${TRUNK} Nc3 Bb4 Nxe5 O-O Be2 Re8 Nd3 Bxc3 dxc3 Nxe4`,
      plan: 'Has recuperado el peón y el juego está igualado. Juega …d6, …Nc6 y …Bf5. Las blancas tienen los dos alfiles: intenta mantener la posición cerrada.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 e5': { comment: 'Tú también reclamas tu parte del centro.' },
    'e4 e5 Nf3': { comment: 'Las blancas atacan tu peón de e5.' },
    [TRUNK]: {
      name: 'Defensa Petrov',
      comment: 'En vez de defender, contraatacas e4.',
    },
    [`${TRUNK} Nxe5`]: { comment: 'Las blancas toman primero.' },
    [`${TRUNK} Nxe5 d6`]: {
      comment: '¡Importante! Primero echas al caballo; si tomas en e4 ya, Qe2 te hace daño.',
    },
    [CLASSIC]: { comment: 'Ahora sí recuperas el peón: material igualado.' },
    [`${CLASSIC} d4 d5`]: { comment: 'Sujetas el caballo de e4 con un peón.' },
    [`${TRUNK} d4`]: { comment: 'Las blancas abren el centro.' },
    [`${TRUNK} d4 Nxe4`]: { comment: 'Tomas e4 a cambio de e5: material igualado.' },
    [`${TRUNK} Nc3`]: { comment: 'Las blancas defienden e4 en lugar de tomar.' },
    [`${TRUNK} Nc3 Bb4`]: { comment: 'Clava el caballo que defiende e4.' },
  },
}
