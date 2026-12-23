import { describe, expect, it } from 'vitest'
import { INITIAL_LOADING, loadingPercent, loadingReducer } from './loading.ts'

describe('progression du démarrage', () => {
  it('part de 0 et n’atteint 100 que lorsque tout est terminé', () => {
    let state = INITIAL_LOADING
    expect(loadingPercent(state)).toBe(0)
    for (const stage of ['fonts', 'engine', 'stars'] as const) {
      state = loadingReducer(state, { stage, fraction: 1 })
      expect(loadingPercent(state)).toBeLessThan(100)
    }
    state = loadingReducer(state, { stage: 'firstImage', fraction: 1 })
    expect(loadingPercent(state)).toBe(100)
  })

  it('ne recule jamais', () => {
    const half = loadingReducer(INITIAL_LOADING, { stage: 'stars', fraction: 0.5 })
    expect(loadingReducer(half, { stage: 'stars', fraction: 0.2 })).toBe(half)
  })
})
