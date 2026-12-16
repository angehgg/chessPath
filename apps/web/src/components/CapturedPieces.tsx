// Piezas capturadas por un bando y su ventaja de material, como en chess.com:
// iconos pequeños agrupados por tipo (los iguales, solapados) y «+2» si va ganando.
// Los cálculos están en analysis/material.ts.

import type { Color } from '@chesspath/engine'
import type { Material } from '../analysis/material'
import { pieceImage } from './pieceImages'

const NAMES = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' } as const

export function CapturedPieces({ material, by }: { material: Material; by: Color }) {
  const pieces = material.captured[by]
  const advantage = material.advantage[by]
  if (pieces.length === 0 && advantage === 0) return null
  // Las piezas capturadas son del otro color.
  const color: Color = by === 'w' ? 'b' : 'w'
  // Texto para lectores de pantalla: «Ha capturado: peón, caballo. Ventaja: +2».
  const label = `Ha capturado: ${pieces.map((t) => NAMES[t]).join(', ') || 'nada'}${advantage > 0 ? `. Ventaja: +${advantage}` : ''}`

  return (
    <span className="captured" role="img" aria-label={label} title={label}>
      {pieces.map((type, i) => (
        <img
          key={i}
          // Un hueco al cambiar de tipo de pieza; las iguales van solapadas.
          className={
            i > 0 && pieces[i - 1] !== type ? 'captured-piece new-group' : 'captured-piece'
          }
          src={pieceImage({ color, type })}
          alt=""
        />
      ))}
      {advantage > 0 && <span className="captured-advantage">+{advantage}</span>}
    </span>
  )
}
