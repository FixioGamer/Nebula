/* Grandeurs en clair, pour l'affichage seulement. */
import { ASTRONOMICAL_UNIT, EARTH_REFERENCE, LIGHT_YEAR, SUN_REFERENCE } from './units.ts'

const number = new Intl.NumberFormat('fr-FR', { maximumSignificantDigits: 4 })
const whole = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const unit = (value: number, name: string) =>
  `${Math.abs(value) >= 10_000 ? whole.format(value) : number.format(value)} ${name}`

export function formatLength(metres: number) {
  if (metres >= LIGHT_YEAR / 10) return unit(metres / LIGHT_YEAR, 'al')
  if (metres >= ASTRONOMICAL_UNIT / 10) return unit(metres / ASTRONOMICAL_UNIT, 'au')
  if (metres >= 1000) return unit(metres / 1000, 'km')
  return unit(metres, 'm')
}

/** En masses solaires ou terrestres : des kilogrammes ne diraient rien. */
export function formatMass(kilograms: number) {
  if (kilograms >= SUN_REFERENCE.mass / 100) {
    return unit(kilograms / SUN_REFERENCE.mass, 'masse solaire')
  }
  if (kilograms >= EARTH_REFERENCE.mass / 100) {
    return unit(kilograms / EARTH_REFERENCE.mass, 'masse terrestre')
  }
  return unit(kilograms, 'kg')
}

export function formatTemperature(kelvin: number) {
  return `${unit(kelvin, 'K')} (${whole.format(kelvin - 273.15)} °C)`
}

export const formatGravity = (value: number) => unit(value, 'm/s²')
