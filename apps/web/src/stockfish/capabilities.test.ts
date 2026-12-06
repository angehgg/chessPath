import { describe, expect, it } from 'vitest'
import { type Capabilities, chooseProfile, fallbackProfile } from './capabilities'

const desktop: Capabilities = {
  wasm: true,
  threadsAvailable: true,
  cores: 8,
  memoryGb: 16,
  mobile: false,
}

describe('chooseProfile', () => {
  it('escritorio potente: multihilo, con tope de 4 hilos', () => {
    expect(chooseProfile(desktop)).toEqual({ build: 'lite', threads: 4, hashMb: 64 })
  })

  it('móvil: multihilo pero con pocos hilos y poca memoria', () => {
    expect(chooseProfile({ ...desktop, mobile: true, memoryGb: null })).toEqual({
      build: 'lite',
      threads: 2,
      hashMb: 32,
    })
  })

  it('sin aislamiento (sin COOP/COEP): un solo hilo', () => {
    expect(chooseProfile({ ...desktop, threadsAvailable: false })?.build).toBe('lite-single')
  })

  it('un solo núcleo: un solo hilo', () => {
    expect(chooseProfile({ ...desktop, cores: 1 })).toMatchObject({
      build: 'lite-single',
      threads: 1,
    })
  })

  it('sin WebAssembly no hay motor', () => {
    expect(chooseProfile({ ...desktop, wasm: false })).toBeNull()
  })

  it('escalera de respaldo: lite → lite-single → nada', () => {
    const single = fallbackProfile({ build: 'lite', threads: 4, hashMb: 64 })
    expect(single).toEqual({ build: 'lite-single', threads: 1, hashMb: 64 })
    expect(fallbackProfile(single!)).toBeNull()
  })
})
