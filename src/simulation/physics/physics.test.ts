import { describe, expect, it } from 'vitest'
import { SECONDS_PER_YEAR } from '../time/clock.ts'
import { formatLength, formatMass, formatTemperature } from './format.ts'
import {
  equilibriumTemperature,
  escapeVelocity,
  luminosity,
  meanDensity,
  orbitalPeriod,
  surfaceGravity,
} from './laws.ts'
import {
  ASTRONOMICAL_UNIT,
  convertLength,
  EARTH_REFERENCE as EARTH,
  LIGHT_YEAR,
  PARSEC,
  SUN_REFERENCE as SUN,
} from './units.ts'

/** Les intervalles de chiffres varient : on compare avec des espaces simples. */
const plain = (text: string) => text.replace(/\s/g, ' ')

describe('lois physiques', () => {
  it('retrouve les valeurs connues de la Terre', () => {
    expect(surfaceGravity(EARTH.mass, EARTH.radius)).toBeCloseTo(9.82, 1)
    expect(escapeVelocity(EARTH.mass, EARTH.radius) / 1000).toBeCloseTo(11.19, 1)
    expect(meanDensity(EARTH.mass, EARTH.radius) / 1000).toBeCloseTo(5.51, 1)
    const t = equilibriumTemperature(SUN.luminosity, ASTRONOMICAL_UNIT, EARTH.albedo)
    expect(Math.round(t)).toBe(254)
  })

  it('retrouve l’année et l’éclat du Soleil', () => {
    const year = orbitalPeriod(ASTRONOMICAL_UNIT, SUN.mass)
    expect(year / SECONDS_PER_YEAR).toBeCloseTo(1, 3)
    expect(luminosity(SUN.radius, SUN.temperature) / SUN.luminosity).toBeCloseTo(1, 3)
    expect(PARSEC / LIGHT_YEAR).toBeCloseTo(3.2616, 4)
  })

  it('refuse les grandeurs impossibles', () => {
    expect(() => surfaceGravity(-1, 1)).toThrow(RangeError)
    expect(() => orbitalPeriod(0, SUN.mass)).toThrow(RangeError)
    expect(() => equilibriumTemperature(1, 1, 1)).toThrow(RangeError)
    expect(() => luminosity(Infinity, 1)).toThrow(RangeError)
  })

  it('écrit les grandeurs dans une unité lisible', () => {
    expect(plain(formatLength(SUN.radius))).toBe('695 700 km')
    expect(plain(formatLength(ASTRONOMICAL_UNIT))).toBe('1 au')
    expect(plain(formatLength(4.2 * LIGHT_YEAR))).toBe('4,2 al')
    expect(plain(formatMass(EARTH.mass))).toBe('1 masse terrestre')
    expect(plain(formatTemperature(SUN.temperature))).toBe('5 772 K (5 499 °C)')
  })
})

it('convertit les distances astronomiques signées sans perdre les unités', () => {
  expect(convertLength(1, 'au', 'km')).toBe(149597870.7)
  expect(convertLength(1, 'pc', 'al')).toBeCloseTo(3.26156, 4)
  expect(convertLength(convertLength(-8.1, 'al', 'au'), 'au', 'al')).toBeCloseTo(-8.1, 12)
  expect(() => convertLength(Infinity, 'm', 'au')).toThrow()
})
