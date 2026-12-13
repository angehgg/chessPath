// Apertura Inglesa: 1.c4

import type { OpeningData } from '../tree'

export const inglesa: OpeningData = {
  id: 'inglesa',
  name: 'Apertura Inglesa',
  alias: 'English Opening',
  side: 'w',
  summary:
    'Las blancas controlan el centro desde un lado (c4) en lugar de ocuparlo. Partidas de maniobra: el alfil en g2 y la presión sobre d5 son el corazón de la apertura.',
  lines: [
    {
      name: 'Siciliana invertida',
      moves: 'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7',
      plan: 'Es una Siciliana con un tiempo de más. Juega d3, Be3 y Rc1 para presionar por la columna c. El plan típico es a4–a5 contra el caballo de b6 y b4–b5 contra el caballo de c6.',
    },
    {
      name: 'Variante Simétrica',
      moves: 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 e6 O-O Nge7',
      plan: 'Posición tranquila. Prepara d4 (con d3 y e4, o directamente) para abrir el centro, o juega a3, Rb1 y b4 para ganar espacio en el flanco de dama, donde tu alfil de g2 es muy fuerte.',
    },
    {
      name: 'Sistema Botvinnik',
      moves: 'c4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O e4 d6 Nge2',
      plan: 'Los peones de c4 y e4 controlan d5. Enroca, juega d3 y luego f4 para ganar espacio en el flanco de rey, o Be3 y Qd2 si las negras atacan. El caballo de e2 no tapa el peón de f.',
    },
  ],
  notes: {
    c4: {
      name: 'Apertura Inglesa',
      comment: 'Controla d5 desde un lado. El centro se ocupará más tarde.',
    },
    'c4 e5': { comment: 'Las negras ocupan el centro: es una Siciliana al revés.' },
    'c4 e5 Nc3': { comment: 'Más control sobre d5, la casilla clave de toda la apertura.' },
    'c4 e5 Nc3 Nf6 Nf3 Nc6 g3': {
      comment: 'Prepara el fianchetto: el alfil de g2 apuntará a lo largo de la gran diagonal.',
    },
    'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2': {
      comment: 'El alfil presiona el caballo de d5 y, detrás, la columna b.',
    },
    'c4 c5': { comment: 'Las negras copian: posición simétrica.' },
    'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7': {
      comment: 'Los dos alfiles se miran por la gran diagonal.',
    },
    'c4 Nf6': { comment: 'Desarrollo flexible: las negras esperan a ver qué hacen las blancas.' },
    'c4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O e4': {
      comment: 'c4 y e4: dos peones controlan d5. El peón de d sigue en casa, cubriendo e4.',
    },
  },
}
