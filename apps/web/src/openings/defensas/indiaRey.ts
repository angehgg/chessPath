// Defensa India de Rey: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6

import type { OpeningData } from '../tree'

const TRUNK = 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6'

export const indiaRey: OpeningData = {
  id: 'india-rey',
  name: 'Defensa India de Rey',
  side: 'b',
  summary:
    'Las negras dejan que las blancas construyan un gran centro… para atacarlo después. Defensa de lucha: enroque, …e5 o …c5, y a menudo un ataque contra el rey blanco.',
  lines: [
    {
      name: 'Variante Clásica',
      moves: `${TRUNK} Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7`,
      plan: 'El centro está cerrado: las blancas atacarán en el flanco de dama y tú en el de rey. Juega …Nd7 (o …Ne8) y luego …f5, …f4 y …g5. Lleva todo hacia el rey blanco: es una carrera.',
    },
    {
      name: 'Variante Sämisch',
      moves: `${TRUNK} f3 O-O Be3 e5 Nge2 c6 Qd2 Nbd7`,
      plan: 'Las blancas quieren enrocar largo y atacar con g4 y h4. Abre el centro rápido con …exd4 y …d5, o ataca su rey con …b5. Si el centro se queda cerrado, no esperes: contraataca.',
    },
    {
      name: 'Ataque de los Cuatro Peones',
      moves: `${TRUNK} f4 O-O Nf3 c5 d5 e6 Be2 exd5 cxd5`,
      plan: 'El centro blanco parece enorme, pero está sobreextendido. Juega …Re8, …a6 y …b5 para atacar en el flanco de dama, y espera el momento de …Bg4 y …Nbd7 para presionar e4.',
    },
    {
      name: 'Variante del Fianchetto',
      moves: 'd4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4',
      plan: 'Posición sólida y tranquila. Juega …c6, …Re8 y …exd4 para abrir la diagonal de tu alfil, o mantén la tensión con …Qe7. Tu alfil de g7 y el blanco de g2 se neutralizan.',
    },
  ],
  notes: {
    d4: { comment: 'Las blancas ocupan el centro.' },
    'd4 Nf6': { comment: 'Controla e4 sin comprometer todavía ningún peón.' },
    'd4 Nf6 c4 g6': { comment: 'Preparas el fianchetto: el alfil irá a g7.' },
    'd4 Nf6 c4 g6 Nc3 Bg7': {
      comment: 'El alfil mira a lo largo de la gran diagonal, hacia d4 y b2.',
    },
    [TRUNK]: {
      name: 'Defensa India de Rey',
      comment: 'Las blancas tienen tres peones en el centro. Tú atacarás ese centro con …e5 o …c5.',
    },
    [`${TRUNK} Nf3 O-O Be2 e5`]: { comment: 'Ataca el centro: la ruptura típica.' },
    [`${TRUNK} Nf3 O-O Be2 e5 O-O Nc6 d5`]: {
      comment: 'Las blancas cierran el centro. Ahora cada bando ataca en un flanco.',
    },
    [`${TRUNK} Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7`]: {
      comment: 'El caballo se prepara para apoyar …f5.',
    },
    [`${TRUNK} f3`]: { comment: 'Sólido: defiende e4 y prepara Be3, Qd2 y el enroque largo.' },
    [`${TRUNK} f4`]: { comment: 'El centro más grande posible, pero también el más frágil.' },
    [`${TRUNK} f4 O-O Nf3 c5`]: { comment: 'Ataca el centro antes de que avance más.' },
    'd4 Nf6 c4 g6 Nf3 Bg7 g3': {
      comment: 'Las blancas también hacen fianchetto: juego más posicional.',
    },
  },
}
