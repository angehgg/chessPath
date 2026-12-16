// Defensa de los Dos Caballos: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e5 Nf3 Nc6 Bc4 Nf6'

export const dosCaballos: OpeningData = {
  id: 'dos-caballos',
  name: 'Defensa de los Dos Caballos',
  alias: 'Two Knights Defense',
  side: 'b',
  summary:
    'Contra la Italiana, las negras contraatacan e4 en lugar de defenderse. Activa y llena de ideas tácticas: perfecta para aprender a jugar con iniciativa.',
  lines: [
    {
      name: 'Contra Ng5',
      moves: `${TRUNK} Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6 d4 exd3 Nxd3 Qc7`,
      plan: 'Tienes un peón menos pero mucho desarrollo. Enroca, juega …Bf5 y …Rad8 o …Rfe8 y ataca: el rey blanco aún está en el centro y sus piezas están mal coordinadas.',
    },
    {
      name: 'Contra d4',
      moves: `${TRUNK} d4 exd4 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qa5 Nxe4 Be6 Neg5 O-O-O Nxe6 fxe6 Rxe6 Bd6`,
      plan: 'Estás equilibrado y tus piezas están muy activas. El peón de d4 corta el juego blanco; juega …Rhe8 y …Qh5 o …Qf5, y presiona la columna d.',
    },
    {
      name: 'Contra d3',
      moves: `${TRUNK} d3 Be7 O-O O-O Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2 c5`,
      plan: 'Como en la Española Cerrada, pero con un tiempo más para ti. Juega …Nc6, …Re8 y …Bf8; si las blancas preparan d4, cambia en d4 o mantén e5 con …Qc7.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 e5 Nf3 Nc6 Bc4': { comment: 'La Italiana: el alfil apunta a f7.' },
    [TRUNK]: {
      name: 'Defensa de los Dos Caballos',
      comment: 'En lugar de copiar con …Bc5, contraatacas el peón de e4.',
    },
    [`${TRUNK} Ng5`]: { comment: 'Las blancas atacan f7 con dos piezas.' },
    [`${TRUNK} Ng5 d5`]: { comment: 'Tapa la diagonal del alfil. Es la única buena defensa.' },
    [`${TRUNK} Ng5 d5 exd5 Na5`]: {
      comment: 'No recaptures con el caballo (…Nxd5? permite Nxf7). Mejor ataca al alfil.',
    },
    [`${TRUNK} Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6`]: {
      comment: 'Has dado un peón a cambio de tiempo y columnas abiertas.',
    },
    [`${TRUNK} d4`]: { comment: 'Las blancas abren el centro de inmediato.' },
    [`${TRUNK} d4 exd4 O-O Nxe4`]: { comment: 'Toma el peón: el rey blanco ya ha enrocado.' },
    [`${TRUNK} d3`]: { comment: 'Las blancas defienden e4 y juegan con calma.' },
  },
}
