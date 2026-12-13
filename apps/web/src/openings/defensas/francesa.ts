// Defensa Francesa: 1.e4 e6

import type { OpeningData } from '../tree'

const TRUNK = 'e4 e6 d4 d5'

export const francesa: OpeningData = {
  id: 'francesa',
  name: 'Defensa Francesa',
  side: 'b',
  summary:
    'Sólida y llena de ideas claras. Las negras preparan …d5 y aceptan un poco menos de espacio a cambio de atacar la cadena de peones blanca con …c5 y …f6.',
  lines: [
    {
      name: 'Variante del Avance',
      moves: `${TRUNK} e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5`,
      plan: 'Has bloqueado el flanco de dama. Juega …Bd7, …Ne7–f5 o …Nc6 y prepara …f6 para atacar el peón de e5. Tu caballo de a5 puede saltar a b3: atento a esa casilla.',
    },
    {
      name: 'Variante del Cambio',
      moves: `${TRUNK} exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O`,
      plan: 'Posición simétrica y tranquila. Desarrolla con …Bg4, …Nc6 y …Re8 para controlar la columna e abierta. Tu alfil de c8 ya está libre: el gran problema de la Francesa ha desaparecido.',
    },
    {
      name: 'Variante Winawer',
      moves: `${TRUNK} Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 O-O`,
      plan: 'Las blancas tienen los dos alfiles; tú, mejor estructura (sus peones de c están doblados). Ataca con …Qa5, …Nbc6 y …c4 para cerrar el juego, y protege tu flanco de rey con …f5 si la dama blanca molesta.',
    },
    {
      name: 'Variante Tarrasch',
      moves: `${TRUNK} Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6`,
      plan: 'Atacas la cadena blanca por los dos lados: …c5 ya está hecho, ahora …f6. Si las blancas cambian en f6, tendrás un centro de peones móvil (e6 y d5) y la columna f para tus torres.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 e6': {
      name: 'Defensa Francesa',
      comment: 'Prepara …d5 para disputar el centro con un peón defendido.',
    },
    [TRUNK]: {
      comment:
        'Ataca e4. Las blancas deben decidir: avanzar, cambiar o defender el peón con un caballo.',
    },
    [`${TRUNK} e5`]: { comment: 'Las blancas ganan espacio y cierran el centro.' },
    [`${TRUNK} e5 c5`]: {
      comment: 'La idea clave: ataca la base de la cadena de peones blanca (d4).',
    },
    [`${TRUNK} e5 c5 c3 Nc6 Nf3 Qb6`]: { comment: 'Tres piezas atacan d4: c5, Nc6 y la dama.' },
    [`${TRUNK} e5 c5 c3 Nc6 Nf3 Qb6 a3 c4`]: {
      comment: 'Cierra el flanco de dama: las blancas ya no pueden jugar b4 con comodidad.',
    },
    [`${TRUNK} exd5 exd5`]: { comment: 'Simetría total. El alfil de c8 sale libremente.' },
    [`${TRUNK} Nc3`]: { comment: 'Defiende e4 con el caballo.' },
    [`${TRUNK} Nc3 Bb4`]: {
      name: 'Variante Winawer',
      comment: 'Clava el caballo que defiende e4: renovada presión sobre el centro.',
    },
    [`${TRUNK} Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3`]: {
      comment: 'Las blancas tienen peones doblados, pero también los dos alfiles.',
    },
    [`${TRUNK} Nd2`]: {
      comment: 'Defiende e4 sin dejarse clavar el caballo: …Bb4 ya no molesta.',
    },
    [`${TRUNK} Nd2 Nf6 e5 Nfd7`]: {
      comment: 'El caballo se retira y prepara …c5 y …f6 para atacar el centro.',
    },
  },
}
