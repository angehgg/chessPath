// Imágenes de las piezas. Vite convierte cada `import` de un PNG en su URL final
// (en desarrollo una ruta local; al compilar, un fichero con hash en dist/).

import type { Piece } from '@chesspath/engine'
import bB from '../assets/pieces/bB.png'
import bK from '../assets/pieces/bK.png'
import bN from '../assets/pieces/bN.png'
import bP from '../assets/pieces/bP.png'
import bQ from '../assets/pieces/bQ.png'
import bR from '../assets/pieces/bR.png'
import wB from '../assets/pieces/wB.png'
import wK from '../assets/pieces/wK.png'
import wN from '../assets/pieces/wN.png'
import wP from '../assets/pieces/wP.png'
import wQ from '../assets/pieces/wQ.png'
import wR from '../assets/pieces/wR.png'

const IMAGES: Record<Piece['color'], Record<Piece['type'], string>> = {
  w: { k: wK, q: wQ, r: wR, b: wB, n: wN, p: wP },
  b: { k: bK, q: bQ, r: bR, b: bB, n: bN, p: bP },
}

export function pieceImage(piece: Piece): string {
  return IMAGES[piece.color][piece.type]
}
