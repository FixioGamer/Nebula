import { describe, expect, it } from 'vitest'
import { createFrameMeter } from './frameMeter.ts'

describe('mesure de fluidité', () => {
  it('donne la cadence une fois par fenêtre', () => {
    const tick = createFrameMeter(1000)
    const rates: number[] = []
    for (let i = 0; i <= 120; i++) {
      const rate = tick(i * 20)
      if (rate !== null) rates.push(rate)
    }
    expect(rates).toEqual([50, 50])
  })
})
