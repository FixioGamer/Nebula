import { describe, expect, it } from 'vitest'
import { CLOCK_RATES, INITIAL_CLOCK } from '../simulation/index.ts'
import { formatSimulatedTime, RATE_LABELS } from './formatTime.ts'

describe('affichage du temps simulé', () => {
  it('a un libellé par vitesse', () => {
    expect(RATE_LABELS).toHaveLength(CLOCK_RATES.length)
  })

  it('adapte l’unité à la durée', () => {
    const at = (years: number, seconds = 0) =>
      formatSimulatedTime({ ...INITIAL_CLOCK, years, seconds })
    expect(at(0, 90_061)).toBe('1 j 01:01:01')
    expect(at(2, 86_400)).toBe('2 ans, 1 j')
    expect(at(2_500_000)).toBe('2,5 millions d’années')
    expect(at(13_800_000_000)).toBe('13,8 milliards d’années')
  })
})
