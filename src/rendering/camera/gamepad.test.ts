import { it, expect } from 'vitest'
import { readPad } from './gamepad.ts'
const pad = {
  axes: [0.1, 0, 0, -0.05],
  mapping: 'standard' as const,
  connected: true,
  buttons: [],
}
it('ignore la dérive au repos et les boutons absents', () => {
  expect(Object.values(readPad(pad)).some(Boolean)).toBe(false)
})
it('lit les deux sticks et les gâchettes sans transformer un petit déplacement en plein régime', () => {
  const state = readPad({
    ...pad,
    axes: [-1, 0.58, 1, -1],
    buttons: Array.from({ length: 8 }, (_, i) => ({
      pressed: i === 7,
      value: i === 7 ? 1 : 0,
      touched: false,
    })),
  })
  expect(state.x).toBe(-1)
  expect(state.y).toBeCloseTo(0.25)
  expect(state.turn).toBe(1)
  expect(state.pitch).toBe(-1)
  expect(state.lift).toBe(1)
})
