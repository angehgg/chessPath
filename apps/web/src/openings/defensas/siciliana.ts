// Defensa Siciliana: 1.e4 c5

import type { OpeningData } from '../tree'

const OPEN = 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3'

export const siciliana: OpeningData = {
  id: 'siciliana',
  name: 'Defensa Siciliana',
  side: 'b',
  summary:
    'La defensa más popular contra 1.e4. Las negras rompen la simetría: cambian su peón de c por el de d blanco y luchan por la victoria desde el principio, con ataque en el flanco de dama.',
  lines: [
    {
      name: 'Variante Najdorf',
      moves: `${OPEN} a6 Be3 e5 Nb3 Be6 f3 Be7`,
      plan: 'Enroca, juega …Nbd7 y …Qc7, y prepara …b5–b4 para echar al caballo de c3. La ruptura liberadora es …d5: cuando la puedas jugar sin perder el peón, la posición será tuya.',
    },
    {
      name: 'Variante Dragón',
      moves: `${OPEN} g6 Be3 Bg7 f3 O-O Qd2 Nc6`,
      plan: 'Tu alfil de g7 es el «dragón»: no lo cambies. Juega …Bd7, …Rc8 y …Ne5–c4 para atacar por la columna c abierta. Si las blancas enrocan largo, será una carrera de ataques: sé rápido.',
    },
    {
      name: 'Variante Alapin',
      moves: 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4',
      plan: 'Las blancas tienen un peón aislado en d4. Bloquéalo con un caballo en d5, cambia piezas y atácalo: en el final será una debilidad. Desarrolla con …Be7, …O-O y …Rd8.',
    },
    {
      name: 'Siciliana Cerrada',
      moves: 'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 f4 e6 Nf3 Nge7 O-O O-O',
      plan: 'Las blancas atacarán en el flanco de rey con f5. Tú ataca en el flanco de dama: …Rb8, …b5–b4 y …Nd4. Mantén el caballo en e7 para defender f5 y d5.',
    },
  ],
  notes: {
    e4: { comment: 'Las blancas ocupan el centro.' },
    'e4 c5': {
      name: 'Defensa Siciliana',
      comment:
        'Controla d4 desde un lado. Las negras no copian: buscan una posición desequilibrada.',
    },
    'e4 c5 Nf3': { comment: 'Prepara d4 para abrir el centro.' },
    'e4 c5 Nf3 d6': { comment: 'Controla e5 y abre el camino al alfil de c8.' },
    'e4 c5 Nf3 d6 d4 cxd4': {
      comment: 'Cambias un peón lateral por uno central: tendrás mayoría de peones en el centro.',
    },
    'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6': { comment: 'Ataca e4: las blancas deben defenderlo.' },
    [`${OPEN}`]: {
      name: 'Siciliana Abierta',
      comment: 'Las blancas tienen más espacio; las negras, la columna c semiabierta.',
    },
    [`${OPEN} a6`]: {
      name: 'Variante Najdorf',
      comment: 'Una jugada de espera muy útil: quita b5 a las piezas blancas y prepara …b5 o …e5.',
    },
    [`${OPEN} a6 Be3 e5`]: { comment: 'Echa al caballo del centro y gana espacio.' },
    [`${OPEN} a6 Be3 e5 Nb3 Be6`]: { comment: 'Controla d5, la casilla débil del esquema.' },
    [`${OPEN} g6`]: {
      name: 'Variante Dragón',
      comment: 'Fianchetto: el alfil de g7 mirará a lo largo de la gran diagonal hacia b2.',
    },
    [`${OPEN} g6 Be3 Bg7 f3 O-O Qd2`]: {
      comment: 'Ataque Yugoslavo: las blancas quieren enrocar largo y avanzar h4–h5.',
    },
    'e4 c5 c3': { comment: 'Las blancas preparan d4 para retomar con un peón.' },
    'e4 c5 c3 d5': { comment: 'Golpea el centro antes de que llegue d4.' },
    'e4 c5 c3 d5 exd5 Qxd5': {
      comment: 'La dama está segura aquí: el caballo blanco no puede ir a c3.',
    },
    'e4 c5 Nc3': { comment: 'Las blancas no abren el centro: juego más lento.' },
    'e4 c5 Nc3 Nc6 g3 g6': { comment: 'Si las blancas hacen fianchetto, tú también.' },
  },
}
