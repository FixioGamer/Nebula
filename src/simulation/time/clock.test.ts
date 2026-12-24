import { describe, expect, it } from 'vitest'
import {
  advanceClock,
  changeSpeed,
  CLOCK_RATES,
  INITIAL_CLOCK,
  parseClock,
  SECONDS_PER_YEAR,
  togglePause,
} from './clock.ts'

describe('horloge simulée', () => {
  it('ne dépend pas du découpage en images', () => {
    let many = INITIAL_CLOCK
    for (let i = 0; i < 64; i++) many = advanceClock(many, 1 / 64)
    expect(many).toEqual(advanceClock(INITIAL_CLOCK, 1))
  })

  it('n’avance pas en pause ni à rebours', () => {
    const paused = togglePause(INITIAL_CLOCK)
    expect(advanceClock(paused, 10)).toBe(paused)
    expect(advanceClock(INITIAL_CLOCK, -1)).toBe(INITIAL_CLOCK)
  })

  it('garde les secondes précises après des milliards d’années', () => {
    const late = { ...INITIAL_CLOCK, years: 13_000_000_000 }
    expect(advanceClock(late, 1)).toEqual({ ...late, seconds: 1 })
    const next = advanceClock(INITIAL_CLOCK, SECONDS_PER_YEAR + 5)
    expect(next).toMatchObject({ years: 1, seconds: 5 })
  })

  it('borne la vitesse', () => {
    expect(changeSpeed({ ...INITIAL_CLOCK, speed: 0 }, -1).speed).toBe(0)
    const last = CLOCK_RATES.length - 1
    expect(changeSpeed({ ...INITIAL_CLOCK, speed: last }, 1).speed).toBe(last)
  })

  it('refuse une sauvegarde incohérente', () => {
    expect(parseClock(INITIAL_CLOCK)).toEqual(INITIAL_CLOCK)
    for (const value of [null, {}, { ...INITIAL_CLOCK, speed: 99 }]) {
      expect(parseClock(value)).toBeNull()
    }
  })
})
