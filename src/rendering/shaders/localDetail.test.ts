import { expect, it } from 'vitest'
import { GRAPHICS_PRESETS, QUALITY_LEVELS } from '../../config/index.ts'
import { UNIVERSE_ZOOM } from '../camera/orbit.ts'
import { DETAIL_LEVELS, detailOrigin } from './localDetail.ts'

it('ancre les détails à la graine et distingue les vents de la surface', () => {
  expect(detailOrigin('désert')).toEqual(detailOrigin('de\u0301sert'))
  expect(detailOrigin('désert')).not.toEqual(detailOrigin('désert/vent'))
  expect(detailOrigin('désert')).not.toEqual(detailOrigin('autre'))
})

it('réserve les plus hautes fréquences aux survols et aux préréglages élevés', () => {
  expect(QUALITY_LEVELS.map((key) => GRAPHICS_PRESETS[key].detailLevels)).toEqual([
    1,
    2,
    3,
    DETAIL_LEVELS.length,
  ])
  let frequency = 0,
    limit = 0.4
  for (const layer of DETAIL_LEVELS) {
    expect(layer.frequency).toBeGreaterThan(frequency)
    expect(layer.far).toBeLessThan(limit)
    expect(layer.near).toBeLessThan(layer.far)
    expect(layer.near).toBeGreaterThanOrEqual(UNIVERSE_ZOOM.minAltitude)
    limit = layer.far
    frequency = layer.frequency
  }
})
