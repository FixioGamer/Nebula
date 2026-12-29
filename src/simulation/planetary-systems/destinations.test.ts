import { it, expect } from 'vitest'
import { destinations } from './destinations.ts'
import { parseAddress } from '../procedural/address.ts'
it('conserve le monde initial et retrouve directement chaque planète de la même graine', () => {
  const first = destinations('nébuleuse', 0, 0)
  expect(first[0]?.seed).toBe('nébuleuse')
  expect(first.slice(1)).toEqual(destinations('ne\u0301buleuse', 0, 0).slice(1))
  const worlds = [
    ...first,
    ...destinations('nébuleuse', 0, 1),
    ...destinations('nébuleuse', 1, 0),
  ]
  expect(new Set(worlds.map((w) => w.seed)).size).toBe(worlds.length)
  for (const w of worlds) expect(parseAddress(w.address)?.at(-1)?.index).toBe(w.planet)
  expect(destinations('nébuleuse', 0, 0)).toEqual(first)
})
