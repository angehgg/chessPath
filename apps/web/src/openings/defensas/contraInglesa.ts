// Contra la Apertura Inglesa: 1.c4 e5 (Siciliana invertida)

import type { OpeningData } from '../tree'

export const contraInglesa: OpeningData = {
  id: 'contra-inglesa',
  name: 'Siciliana Invertida',
  alias: 'Contra la Apertura Inglesa (1.c4 e5)',
  side: 'b',
  summary:
    'Contra 1.c4, las negras ocupan el centro con …e5: es una Siciliana con los colores cambiados. Planes claros y desarrollo natural.',
  lines: [
    {
      name: 'Cuatro Caballos con …Bb4',
      moves: 'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O e4 Ng5 Bxc3 bxc3 Re8 f3 exf3 Nxf3 d5',
      plan: 'Las blancas tienen los dos alfiles pero peones débiles en c3 y c4. Juega …dxc4 o …Bf5 y presiona c4. Desarrolla rápido: tus piezas están más activas.',
    },
    {
      name: 'Contra g3',
      moves: 'c4 e5 g3 Nf6 Bg2 d5 cxd5 Nxd5 Nc3 Nb6 Nf3 Nc6 O-O Be7 d3 O-O',
      plan: 'Una Siciliana Dragón invertida. Juega …Be6, …f6 o …f5 y …Qd7 para enrocar con seguridad y vigilar d5. Las blancas atacarán por la gran diagonal y la columna c: …a5 frena su b4.',
    },
    {
      name: 'Esquema cerrado',
      moves: 'c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 e4 Nge7 Nge2 O-O O-O f5',
      plan: 'Ataca en el flanco de rey con …f5–f4, …Nh5 o …g5. Las blancas atacarán en el flanco de dama con b4: sé más rápido.',
    },
  ],
  notes: {
    c4: { comment: 'La Inglesa: las blancas controlan d5 desde el flanco.' },
    'c4 e5': {
      name: 'Siciliana Invertida',
      comment: 'Ocupa el centro. Es una Siciliana con un tiempo menos para ti, pero muy sólida.',
    },
    'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4': {
      comment: 'Amenaza cambiar en c3 y doblar los peones blancos.',
    },
    'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O e4': {
      comment: 'Gana espacio y echa al caballo de f3.',
    },
    'c4 e5 g3 Nf6 Bg2 d5': { comment: 'Ocupas el centro con dos peones.' },
    'c4 e5 Nc3 Nc6 g3 g6': {
      comment: 'Fianchetto: tú también pones el alfil en la gran diagonal.',
    },
  },
}
