// Traduce cada línea de texto que envía Stockfish a un objeto con tipos.
//
// `UciMessage` es una "unión discriminada": todos los casos tienen `type`, y al
// hacer `if (msg.type === 'bestmove')` TypeScript ya sabe qué otros campos hay.
// Este fichero es puro (texto → objeto), así que se prueba sin cargar el motor.
//
// Ejemplos reales de Stockfish 19 lite:
//   option name UCI_Elo type spin default 1320 min 1320 max 3190
//   info depth 14 seldepth 23 multipv 1 score cp 32 wdl 62 933 5 nodes 181831 nps 413252 hashfull 63 time 440 pv g1f3 b8c6
//   bestmove g1f3 ponder b8c6
//   bestmove (none)                  ← no hay jugadas: mate o ahogado

/** Evaluación. OJO: siempre desde el punto de vista del bando AL QUE LE TOCA mover. */
export type Score =
  | { kind: 'cp'; value: number } // centipeones: 100 = un peón
  | { kind: 'mate'; value: number } // mate en N jugadas; negativo = le dan mate

export type InfoMessage = {
  type: 'info'
  depth: number
  multipv: number
  score: Score | null
  /** `lowerbound`/`upperbound`: valor provisional de una búsqueda a medias. */
  bound: boolean
  /** Ganar / tablas / perder en tantos por mil (solo con `UCI_ShowWDL`). */
  wdl: [number, number, number] | null
  nps: number | null
  /** Línea principal en formato UCI. */
  pv: string[]
}

export type UciMessage =
  | { type: 'uciok' }
  | { type: 'readyok' }
  | { type: 'id'; name: string }
  | { type: 'option'; name: string; min: number | null; max: number | null; default: string | null }
  | { type: 'bestmove'; move: string | null; ponder: string | null }
  | InfoMessage
  | { type: 'other'; line: string }

export function parseUci(line: string): UciMessage {
  const t = line.trim().split(/\s+/)
  switch (t[0]) {
    case 'uciok':
      return { type: 'uciok' }
    case 'readyok':
      return { type: 'readyok' }
    case 'id':
      return t[1] === 'name' ? { type: 'id', name: t.slice(2).join(' ') } : other(line)
    case 'option':
      return parseOption(t) ?? other(line)
    case 'bestmove':
      return {
        type: 'bestmove',
        move: t[1] === undefined || t[1] === '(none)' ? null : t[1],
        ponder: t[2] === 'ponder' ? (t[3] ?? null) : null,
      }
    case 'info':
      return parseInfo(t) ?? other(line)
    default:
      return other(line)
  }
}

function other(line: string): UciMessage {
  return { type: 'other', line }
}

/** `option name <nombre con espacios> type <tipo> [default X] [min N] [max N]`. */
function parseOption(t: string[]): UciMessage | null {
  const typeAt = t.indexOf('type')
  if (t[1] !== 'name' || typeAt < 0) return null
  // El valor de un campo es lo que hay entre su palabra clave y la siguiente.
  const value = (key: string) => {
    const i = t.indexOf(key, typeAt)
    return i < 0 || t[i + 1] === undefined ? null : t[i + 1]!
  }
  const num = (key: string) => {
    const v = value(key)
    return v === null ? null : Number(v)
  }
  return {
    type: 'option',
    name: t.slice(2, typeAt).join(' '), // p. ej. 'Skill Level' (dos palabras)
    default: value('default'),
    min: num('min'),
    max: num('max'),
  }
}

/** Solo nos interesan las `info` con línea principal; el resto (`info string`, `currmove`...) no. */
function parseInfo(t: string[]): InfoMessage | null {
  if (t[1] === 'string' || !t.includes('pv')) return null

  const info: InfoMessage = {
    type: 'info',
    depth: 0,
    multipv: 1,
    score: null,
    bound: false,
    wdl: null,
    nps: null,
    pv: [],
  }
  for (let i = 1; i < t.length; i++) {
    switch (t[i]) {
      case 'depth':
        info.depth = Number(t[++i])
        break
      case 'multipv':
        info.multipv = Number(t[++i])
        break
      case 'score':
        info.score = { kind: t[i + 1] === 'mate' ? 'mate' : 'cp', value: Number(t[i + 2]) }
        i += 2
        break
      case 'lowerbound':
      case 'upperbound':
        info.bound = true
        break
      case 'wdl':
        info.wdl = [Number(t[i + 1]), Number(t[i + 2]), Number(t[i + 3])]
        i += 3
        break
      case 'nps':
        info.nps = Number(t[++i])
        break
      case 'pv':
        info.pv = t.slice(i + 1) // `pv` siempre va al final de la línea
        i = t.length
        break
    }
  }
  return info
}
