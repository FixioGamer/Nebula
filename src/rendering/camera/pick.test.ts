import { describe, expect, it } from 'vitest'
import { isClick, pickObject, type Selectable } from './pick.ts'

const planet: Selectable = {
  id: 'planet',
  name: 'Planète',
  note: '',
  center: [0, 0, 0],
  radius: 1,
}
const sun: Selectable = { ...planet, id: 'sun', center: [0, 0, -100], radius: 0.5 }
const objects = [sun, planet]

describe('sélection', () => {
  it('prend l’objet le plus proche sur le rayon', () => {
    expect(pickObject([0, 0, 5], [0, 0, -1], objects, 0.02)?.id).toBe('planet')
    expect(pickObject([0, 0, 5], [0, 1, 0], objects, 0.02)).toBeNull()
  })

  it('tolère un clic près d’un petit objet visible seulement', () => {
    const aside: Selectable = { ...sun, center: [30, 0, -100] }
    const near = [30.5, 0, -105] as const
    expect(pickObject([0, 0, 5], near, [planet, aside], 0.02)?.id).toBe('sun')
    // Juste à côté de la planète, le Soleil caché derrière elle ne répond pas.
    expect(pickObject([0, 0, 5], [0.21, 0, -1], objects, 0.3)?.id).toBe('planet')
    expect(pickObject([0, 0, 5], [0.5, 0, -1], objects, 0.02)).toBeNull()
  })

  it('distingue un clic d’un glissement', () => {
    expect(isClick({ x: 10, y: 10 }, { x: 13, y: 12 })).toBe(true)
    expect(isClick({ x: 10, y: 10 }, { x: 30, y: 10 })).toBe(false)
  })
})
