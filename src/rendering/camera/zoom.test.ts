import { describe, expect, it } from 'vitest'
import { easeAltitude, wheelFactor, zoomAltitude, type ZoomRange } from './zoom.ts'

const range: ZoomRange = { surfaceRadius: 1, minAltitude: 0.05, maxAltitude: 20 }

describe('zoom continu', () => {
  it('garde la même proportion d’altitude, de loin comme de près', () => {
    expect(zoomAltitude(10, 0.5, range)).toBe(5)
    expect(zoomAltitude(0.2, 0.5, range)).toBe(0.1)
  })

  it('ne traverse ni la surface ni la limite lointaine', () => {
    let altitude = 3
    for (let i = 0; i < 100; i++) altitude = zoomAltitude(altitude, 0.5, range)
    expect(altitude).toBe(range.minAltitude)
    expect(zoomAltitude(15, 4, range)).toBe(range.maxAltitude)
  })

  it('lit la molette et borne les gestes brusques', () => {
    expect(wheelFactor(-100, 0)).toBeLessThan(1)
    expect(wheelFactor(100, 0)).toBeGreaterThan(1)
    expect(wheelFactor(3, 1)).toBeCloseTo(wheelFactor(99, 0), 6)
    expect(wheelFactor(100_000, 0)).toBe(wheelFactor(300, 0))
  })

  it('glisse vers la cible sans la dépasser, quel que soit le rythme', () => {
    let many = 10
    for (let i = 0; i < 6; i++) many = easeAltitude(many, 0.1, 1 / 60)
    expect(many).toBeCloseTo(easeAltitude(10, 0.1, 0.1), 6)
    expect(many).toBeGreaterThan(0.1)
    expect(easeAltitude(10, 0.1, 5)).toBe(0.1)
  })
})
