import { describe, expect, it } from 'vitest'
import { GALAXY_RADIUS, galaxySteps, generateGalaxy } from './galaxyData.ts'

describe('galaxie d’introduction', () => {
  it('produit la même galaxie avec la même graine', () => {
    expect(generateGalaxy(500, 1)).toEqual(generateGalaxy(500, 1))
    expect(generateGalaxy(500, 1)).not.toEqual(generateGalaxy(500, 2))
  })

  it('remplit toutes les positions avec des valeurs finies et proches', () => {
    const { stars, glow, dust } = generateGalaxy(5000)
    expect(stars.sizes).toHaveLength(5000)
    for (const cloud of [stars, glow, dust]) {
      expect(cloud.sizes.every((size) => size > 0)).toBe(true)
      expect(cloud.positions.every((v) => Math.abs(v) < GALAXY_RADIUS * 2)).toBe(true)
    }
  })

  it('annonce une progression croissante qui finit à 1', () => {
    const steps = galaxySteps(5000)
    const values: number[] = []
    let step = steps.next()
    while (!step.done) {
      values.push(step.value)
      step = steps.next()
    }
    expect(values.length).toBeGreaterThan(10)
    expect(values).toEqual([...values].sort((a, b) => a - b))
    expect(values.at(-1)).toBe(1)
    expect(step.value).toEqual(generateGalaxy(5000))
  })
})
