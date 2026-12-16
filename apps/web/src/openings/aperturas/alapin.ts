// Variante Alapin contra la Siciliana: 1.e4 c5 2.c3

import type { OpeningData } from '../tree'

const TRUNK = 'e4 c5 c3'

export const alapin: OpeningData = {
  id: 'alapin',
  name: 'Siciliana Alapin',
  alias: 'Variante 2.c3 contra la Siciliana',
  side: 'w',
  summary:
    'La forma más directa de evitar la teoría de la Siciliana: c3 prepara d4 para tener un centro de peones completo. Posiciones claras y sin sorpresas.',
  lines: [
    {
      name: 'Con …d5',
      moves: `${TRUNK} d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4 Be7 Nc3 Qd6`,
      plan: 'Tienes un peón aislado en d4: dinamismo a cambio de una debilidad. Juega Be3, Qd2 o Bd3 y Re1, y usa tus piezas activas para atacar. Evita cambiar demasiadas piezas: en el final el peón aislado sería débil.',
    },
    {
      name: 'Con …Nf6',
      moves: `${TRUNK} Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7 Nxd7 Qxd7`,
      plan: 'Desarrolla con Nc3, O-O y Be3. Tu peón de d4 está aislado, pero tus piezas están más activas. Busca d5 en el momento justo para abrir líneas.',
    },
    {
      name: 'Con …e6',
      moves: `${TRUNK} e6 d4 d5 e5 Nc6 Nf3 Qb6 a3 Bd7 b4 cxd4 cxd4`,
      plan: 'Es una Francesa del Avance con más espacio en el flanco de dama para ti. Juega Bb2 y Bd3, enroca y defiende d4 con piezas.',
    },
  ],
  notes: {
    e4: { comment: 'Ocupa el centro.' },
    'e4 c5': { comment: 'La Siciliana: las negras controlan d4 desde el flanco.' },
    [TRUNK]: {
      name: 'Siciliana Alapin',
      comment: 'Prepara d4 para que, si las negras cambian, recaptures con el peón de c.',
    },
    [`${TRUNK} d5`]: { comment: 'Las negras golpean el centro antes de que llegue d4.' },
    [`${TRUNK} d5 exd5 Qxd5 d4`]: {
      comment: 'Aquí la dama negra no puede ser molestada con Nc3: c3 está ocupado.',
    },
    [`${TRUNK} Nf6`]: { comment: 'Ataca e4: c3 le quitó esa casilla a tu caballo.' },
    [`${TRUNK} Nf6 e5 Nd5 d4`]: { comment: 'Ganas espacio en el centro con tiempo.' },
    [`${TRUNK} e6 d4 d5 e5`]: { comment: 'Cierra el centro, como en la Francesa del Avance.' },
  },
}
