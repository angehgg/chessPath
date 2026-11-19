import { describe, expect, it } from 'vitest'
import { type Playback, type PlaybackAction, playbackReducer } from './playback'

function run(...actions: PlaybackAction[]): Playback | null {
  return actions.reduce<Playback | null>(playbackReducer, null)
}

describe('A.5 playbackReducer', () => {
  it('start empieza en la posición inicial reproduciendo', () => {
    expect(run({ type: 'start', total: 3 })).toEqual({ step: 0, total: 3, playing: true })
  })
  it('cada tick avanza una jugada y se para al llegar', () => {
    const s = run({ type: 'start', total: 2 }, { type: 'tick' }, { type: 'tick' }, { type: 'tick' })
    expect(s).toEqual({ step: 2, total: 2, playing: false })
  })
  it('toggle pausa y reanuda; al final vuelve a empezar', () => {
    expect(run({ type: 'start', total: 3 }, { type: 'toggle' })?.playing).toBe(false)
    expect(run({ type: 'start', total: 3 }, { type: 'toggle' }, { type: 'toggle' })?.playing).toBe(
      true,
    )
    const done = run({ type: 'start', total: 1 }, { type: 'tick' })
    expect(playbackReducer(done, { type: 'toggle' })).toEqual({ step: 0, total: 1, playing: true })
  })
  it('en pausa los ticks no avanzan', () => {
    expect(run({ type: 'start', total: 3 }, { type: 'toggle' }, { type: 'tick' })?.step).toBe(0)
  })
  it('los pasos a mano pausan y respetan los límites', () => {
    const start = { type: 'start', total: 3 } as const
    expect(run(start, { type: 'next' })).toEqual({ step: 1, total: 3, playing: false })
    expect(run(start, { type: 'prev' })?.step).toBe(0)
    expect(run(start, { type: 'last' })?.step).toBe(3)
    expect(run(start, { type: 'last' }, { type: 'next' })?.step).toBe(3)
    expect(run(start, { type: 'last' }, { type: 'first' })?.step).toBe(0)
  })
  it('stop cierra la reproducción; sin reproducción las acciones no hacen nada', () => {
    expect(run({ type: 'start', total: 3 }, { type: 'stop' })).toBeNull()
    expect(run({ type: 'next' })).toBeNull()
  })
})
