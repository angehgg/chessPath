// Cliente de Stockfish: arranca el motor en un Web Worker y ofrece una API con promesas.
//
// Stockfish se ejecuta en otro hilo (el Worker) para no congelar la interfaz.
// Nos comunicamos con él por texto, con el protocolo UCI:
//   nosotros → worker.postMessage('go nodes 500000')
//   él       → evento 'message' con líneas como 'bestmove e2e4'
//
// Dos reglas de UCI que este fichero se encarga de cumplir:
//  1. Tras `setoption` o `ucinewgame`, se manda `isready` y se espera `readyok`.
//  2. Solo puede haber UNA búsqueda a la vez. Por eso todas las órdenes van a una
//     cola (`enqueue`): la siguiente no empieza hasta que la anterior ha recibido
//     su `bestmove`. Así un `bestmove` nunca se confunde con el de otra búsqueda.

import { BUILD_URL, type EngineProfile, fallbackProfile } from './capabilities'
import { type InfoMessage, parseUci, type Score, type UciMessage } from './parse'

export type OptionInfo = { min: number | null; max: number | null; default: string | null }

export type SearchOptions = {
  /** Fuerza limitada a este Elo, o `null` = fuerza máxima. */
  elo: number | null
  /** Límite de nodos: la misma fuerza en cualquier dispositivo. */
  nodes: number
  /** Límite de tiempo: para que en un dispositivo lento no tarde demasiado. */
  movetimeMs: number
}

/** Límites de una búsqueda de análisis (a fuerza máxima). */
export type AnalysisOptions = { nodes: number; movetimeMs: number }

/** Lo que dice el motor de una posición. */
export type Evaluation = {
  /** Evaluación desde el bando AL QUE LE TOCA, o `null` si no hay (mate o ahogado). */
  score: Score | null
  /** Mejor jugada en UCI, o `null` si no hay ninguna. */
  bestMove: string | null
}

/** Cuánto esperar a que arranque el motor antes de darlo por fallido. */
const START_TIMEOUT_MS = 20_000

export class StockfishClient {
  /** Nombre que anuncia el motor, p. ej. 'Stockfish 19 Lite WASM'. */
  name = 'Stockfish'
  /** Opciones que anuncia el motor con sus límites (p. ej. UCI_Elo: 1320–3190). */
  readonly options = new Map<string, OptionInfo>()
  readonly profile: EngineProfile

  private readonly worker: Worker
  private readonly listeners = new Set<(msg: UciMessage) => void>()
  private error: Error | null = null
  private queue: Promise<unknown> = Promise.resolve()

  private constructor(worker: Worker, profile: EngineProfile) {
    this.worker = worker
    this.profile = profile
    worker.addEventListener('message', (e: MessageEvent<unknown>) => {
      // Cada mensaje suele ser una línea, pero por si acaso partimos por saltos de línea.
      for (const line of String(e.data).split('\n')) {
        if (line.trim() === '') continue
        const msg = parseUci(line)
        for (const listener of [...this.listeners]) listener(msg)
      }
    })
    worker.addEventListener('error', (e) => {
      this.error = new Error(e.message || 'Error en el motor')
      // Avisamos a quien esté esperando para que su promesa falle en vez de quedarse colgada.
      for (const listener of [...this.listeners]) listener({ type: 'other', line: '' })
    })
  }

  /**
   * Arranca el motor con el perfil indicado. Si esa build falla (p. ej. falta de
   * memoria o navegador sin soporte), prueba la siguiente de la escalera.
   */
  static async create(profile: EngineProfile): Promise<StockfishClient> {
    let current: EngineProfile | null = profile
    let lastError: unknown = null
    while (current !== null) {
      const client = new StockfishClient(new Worker(BUILD_URL[current.build]), current)
      try {
        await client.init()
        return client
      } catch (err) {
        client.terminate()
        lastError = err
        current = fallbackProfile(current)
      }
    }
    throw lastError ?? new Error('No se pudo cargar Stockfish')
  }

  /** Saludo inicial (`uci` → opciones → `uciok`) y configuración de hilos y memoria. */
  private async init(): Promise<void> {
    const collect = (msg: UciMessage) => {
      if (msg.type === 'id') this.name = msg.name
      if (msg.type === 'option') this.options.set(msg.name, msg)
    }
    this.listeners.add(collect)
    try {
      this.send('uci')
      await this.waitFor((m) => m.type === 'uciok', START_TIMEOUT_MS)
    } finally {
      this.listeners.delete(collect)
    }
    this.send(`setoption name Threads value ${this.profile.threads}`)
    this.send(`setoption name Hash value ${this.profile.hashMb}`)
    await this.isReady()
  }

  /** Envía una orden UCI tal cual. */
  send(command: string): void {
    this.worker.postMessage(command)
  }

  /**
   * Devuelve una promesa que se cumple con el primer mensaje que cumpla `match`.
   * Falla si el Worker da error o si pasa `timeoutMs` (si se indica).
   */
  private waitFor<T extends UciMessage>(
    match: (msg: UciMessage) => msg is T,
    timeoutMs?: number,
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout> | undefined
      const done = () => {
        this.listeners.delete(listener)
        clearTimeout(timer)
      }
      const listener = (msg: UciMessage) => {
        if (this.error) {
          done()
          reject(this.error)
        } else if (match(msg)) {
          done()
          resolve(msg)
        }
      }
      if (this.error) return reject(this.error)
      this.listeners.add(listener)
      if (timeoutMs !== undefined) {
        timer = setTimeout(() => {
          done()
          reject(new Error('Stockfish no responde'))
        }, timeoutMs)
      }
    })
  }

  private async isReady(): Promise<void> {
    this.send('isready')
    await this.waitFor((m) => m.type === 'readyok')
  }

  /** Mete una tarea en la cola: empieza cuando terminan las anteriores (aunque fallen). */
  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task, task)
    this.queue = run.catch(() => undefined) // un fallo no debe bloquear la cola
    return run
  }

  /** Avisa al motor de que empieza otra partida (vacía su memoria de posiciones). */
  newGame(): Promise<void> {
    return this.enqueue(async () => {
      this.send('ucinewgame')
      await this.isReady()
    })
  }

  /**
   * Pide la mejor jugada para la posición `fen`. Devuelve la jugada en formato
   * UCI ('e2e4') o `null` si no hay ninguna (mate o ahogado).
   */
  bestMove(fen: string, opts: SearchOptions): Promise<string | null> {
    return this.enqueue(async () => {
      if (opts.elo === null) {
        this.send('setoption name UCI_LimitStrength value false')
      } else {
        this.send('setoption name UCI_LimitStrength value true')
        this.send(`setoption name UCI_Elo value ${this.clampOption('UCI_Elo', opts.elo)}`)
      }
      await this.isReady()
      this.send(`position fen ${fen}`)
      // Para con lo primero que llegue: el número de nodos o el tiempo.
      this.send(`go nodes ${opts.nodes} movetime ${opts.movetimeMs}`)
      const msg = await this.waitFor((m) => m.type === 'bestmove')
      return msg.move
    })
  }

  /**
   * Evalúa una posición a FUERZA MÁXIMA (para el análisis de la partida): devuelve la
   * evaluación de la última línea `info` completa y la mejor jugada.
   */
  evaluate(fen: string, opts: AnalysisOptions): Promise<Evaluation> {
    return this.enqueue(async () => {
      this.send('setoption name UCI_LimitStrength value false')
      await this.isReady()
      this.send(`position fen ${fen}`)
      // Mientras busca, el motor manda líneas `info` cada vez más profundas: nos
      // quedamos con la última que tenga evaluación definitiva (no un límite a medias).
      const last: { info: InfoMessage | null } = { info: null }
      const collect = (m: UciMessage) => {
        if (m.type === 'info' && m.score !== null && !m.bound && m.multipv === 1) last.info = m
      }
      this.listeners.add(collect)
      try {
        this.send(`go nodes ${opts.nodes} movetime ${opts.movetimeMs}`)
        const msg = await this.waitFor((m) => m.type === 'bestmove')
        return { score: last.info?.score ?? null, bestMove: msg.move }
      } finally {
        this.listeners.delete(collect)
      }
    })
  }

  /** Pide al motor que termine YA la búsqueda en curso (responderá enseguida con `bestmove`). */
  stop(): void {
    this.send('stop')
  }

  /** Cierra el Worker. Después ya no se puede usar este cliente. */
  terminate(): void {
    this.worker.terminate()
    this.listeners.clear()
  }

  /** Ajusta un valor a los límites que anunció el motor para esa opción. */
  private clampOption(name: string, value: number): number {
    const opt = this.options.get(name)
    const min = opt?.min ?? value
    const max = opt?.max ?? value
    return Math.max(min, Math.min(max, value))
  }
}
