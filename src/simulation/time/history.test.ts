import { expect, it } from 'vitest'
import { CHAPTERS, chapterAt, boundYear, HORIZON, ORIGIN } from './history.ts'
it('conserve les chapitres dans les deux sens à un an près', () => {
  for (const [i, chapter] of CHAPTERS.entries()) {
    expect(chapterAt(chapter[0])).toBe(chapter)
    if (i) expect(chapterAt(chapter[0] - 1)).toBe(CHAPTERS[i - 1])
  }
  expect(chapterAt(250)[2]).toBe('Fiction')
  expect(chapterAt(-776)[1]).toBe('An 1250')
})
it('arrête la lecture aux limites du récit', () => {
  expect(boundYear(HORIZON + 1)).toBe(HORIZON)
  expect(boundYear(ORIGIN - 1)).toBe(ORIGIN)
  expect(() => boundYear(NaN)).toThrow()
})
