import { describe, expect, it } from 'vitest'
import { LIGHT } from './light.ts'

describe('charte de lumière', () => {
  it('réserve l’éclat à ce qui est vraiment lumineux', () => {
    expect(LIGHT.bloom.threshold).toBeGreaterThan(1)
    expect(LIGHT.sunDiskLuminance).toBeGreaterThan(10 * LIGHT.bloom.threshold)
  })

  it('garde une nuit sombre et une exposition bornée', () => {
    expect(LIGHT.spaceAmbient).toBeLessThan(0.05)
    expect(LIGHT.minStops).toBeLessThan(0)
    expect(LIGHT.maxStops).toBeGreaterThan(0)
    expect(LIGHT.keyValue).toBeLessThan(LIGHT.highlightLimit)
  })
})
