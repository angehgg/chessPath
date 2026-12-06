// Las líneas de estos tests son salida real de Stockfish 19 lite.
import { describe, expect, it } from 'vitest'
import { parseUci } from './parse'

describe('parseUci', () => {
  it('mensajes simples', () => {
    expect(parseUci('uciok')).toEqual({ type: 'uciok' })
    expect(parseUci('readyok')).toEqual({ type: 'readyok' })
    expect(parseUci('id name Stockfish 19 Lite WASM')).toEqual({
      type: 'id',
      name: 'Stockfish 19 Lite WASM',
    })
  })

  it('opciones, también con nombres de varias palabras', () => {
    expect(parseUci('option name UCI_Elo type spin default 1320 min 1320 max 3190')).toEqual({
      type: 'option',
      name: 'UCI_Elo',
      default: '1320',
      min: 1320,
      max: 3190,
    })
    expect(parseUci('option name Skill Level type spin default 20 min 0 max 20')).toMatchObject({
      name: 'Skill Level',
      max: 20,
    })
    expect(parseUci('option name Clear Hash type button')).toMatchObject({
      name: 'Clear Hash',
      default: null,
      min: null,
    })
  })

  it('bestmove con y sin ponder, y sin jugadas', () => {
    expect(parseUci('bestmove g1f3 ponder b8c6')).toEqual({
      type: 'bestmove',
      move: 'g1f3',
      ponder: 'b8c6',
    })
    expect(parseUci('bestmove d1d8')).toEqual({ type: 'bestmove', move: 'd1d8', ponder: null })
    expect(parseUci('bestmove (none)')).toEqual({ type: 'bestmove', move: null, ponder: null })
  })

  it('info completa', () => {
    const line =
      'info depth 14 seldepth 23 multipv 1 score cp 32 wdl 62 933 5 nodes 181831 nps 413252 hashfull 63 time 440 pv g1f3 b8c6 d2d4'
    expect(parseUci(line)).toEqual({
      type: 'info',
      depth: 14,
      multipv: 1,
      score: { kind: 'cp', value: 32 },
      bound: false,
      wdl: [62, 933, 5],
      nps: 413252,
      pv: ['g1f3', 'b8c6', 'd2d4'],
    })
  })

  it('mate y valores provisionales', () => {
    expect(
      parseUci(
        'info depth 1 seldepth 2 multipv 1 score mate 1 wdl 1000 0 0 nodes 20 nps 20000 hashfull 0 time 1 pv d1d8',
      ),
    ).toMatchObject({ score: { kind: 'mate', value: 1 }, pv: ['d1d8'] })
    expect(
      parseUci('info depth 20 multipv 1 score cp -15 upperbound nodes 1 nps 1 pv e7e5'),
    ).toMatchObject({ score: { kind: 'cp', value: -15 }, bound: true })
  })

  it('las info sin línea principal se ignoran', () => {
    expect(parseUci('info string Network replica 1: Local memory.').type).toBe('other')
    expect(parseUci('info depth 0 score mate 0').type).toBe('other')
    expect(parseUci('info depth 20 currmove g1f3 currmovenumber 4').type).toBe('other')
  })
})
