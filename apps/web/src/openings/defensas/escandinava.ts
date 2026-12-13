// Defensa Escandinava: 1.e4 d5

import type { OpeningData } from '../tree'

const QXD5 = 'e4 d5 exd5 Qxd5 Nc3'

export const escandinava: OpeningData = {
  id: 'escandinava',
  name: 'Defensa Escandinava',
  alias: 'Defensa Centro-Contragolpe',
  side: 'b',
  summary:
    'La defensa más directa: las negras atacan e4 en la primera jugada. Fácil de aprender y con planes claros; el precio es sacar la dama pronto.',
  lines: [
    {
      name: 'Variante principal (…Qa5)',
      moves: `${QXD5} Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6`,
      plan: 'Estructura sólida (c6 y e6) y el alfil fuera. Juega …Nbd7, …Bb4 o …Be7 y enroca. La dama en a5 vigila tu flanco de dama; retírala a c7 si las blancas la amenazan con Nd5.',
    },
    {
      name: 'Variante moderna (…Qd6)',
      moves: `${QXD5} Qd6 d4 Nf6 Nf3 a6 g3 Bg4 Bg2 Nc6`,
      plan: 'Presiona d4 con …Nc6, …O-O-O y …Rd8. Tu dama en d6 está segura y apoya …e5. Si las blancas juegan Nb5 contra la dama, …a6 ya lo impide.',
    },
    {
      name: 'Con …Nf6',
      moves: 'e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 Be2 Bg7 O-O O-O c4 Nb6',
      plan: 'Las blancas tienen más centro; tú, desarrollo rápido. Presiona d4 con …Nc6, …Bg4 y …e5. Tu alfil de g7 es muy fuerte por la gran diagonal.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 d5': {
      name: 'Defensa Escandinava',
      comment: 'Ataca e4 de inmediato: la jugada más directa posible.',
    },
    'e4 d5 exd5': { comment: 'Lo mejor para las blancas es cambiar.' },
    'e4 d5 exd5 Qxd5': {
      comment: 'La dama recupera el peón. Sale pronto, pero el caballo de b1 aún no está en c3.',
    },
    [QXD5]: { comment: 'Las blancas ganan tiempo atacando a la dama.' },
    [`${QXD5} Qa5`]: {
      comment:
        'Se retira a una casilla segura, desde donde clava el caballo de c3 si sale el peón de d.',
    },
    [`${QXD5} Qa5 d4 Nf6 Nf3 c6`]: {
      comment: 'Casilla de retirada para la dama en c7, y apoyo para un futuro …b5.',
    },
    [`${QXD5} Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5`]: {
      comment: 'El alfil sale antes de …e6, como en la Caro-Kann.',
    },
    [`${QXD5} Qd6`]: { comment: 'Más central: la dama mira a d4 y a lo largo de la diagonal.' },
    'e4 d5 exd5 Nf6': {
      comment: 'En lugar de la dama, recupera el peón con el caballo.',
    },
  },
}
