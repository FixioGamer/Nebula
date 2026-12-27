/*
 * Toute la simulation compte en unités du Système international : mètres,
 * kilogrammes, secondes, kelvins, watts. On ne convertit que pour afficher.
 */

/** Unité astronomique, en mètres (valeur exacte). */
export const ASTRONOMICAL_UNIT = 149_597_870_700
export const LIGHT_YEAR = 9_460_730_472_580_800
export const PARSEC = (648_000 / Math.PI) * ASTRONOMICAL_UNIT

/** Constante de la gravitation (CODATA 2018). */
export const GRAVITATIONAL_CONSTANT = 6.6743e-11
/** Constante de Stefan-Boltzmann. */
export const STEFAN_BOLTZMANN = 5.670374419e-8

/** Valeurs de référence (valeurs nominales de l'UAI pour le Soleil). */
export const SUN_REFERENCE = {
  mass: 1.98847e30,
  radius: 6.957e8,
  temperature: 5772,
  luminosity: 3.828e26,
} as const

export const EARTH_REFERENCE = {
  mass: 5.9722e24,
  radius: 6.371e6,
  albedo: 0.306,
} as const

/** Les positions restent en mètres dans la simulation. */
const LENGTH_SCALES = {
  m: 1,
  km: 1000,
  au: ASTRONOMICAL_UNIT,
  al: LIGHT_YEAR,
  pc: PARSEC,
}
export type LengthUnit = keyof typeof LENGTH_SCALES
export function convertLength(value: number, from: LengthUnit, to: LengthUnit) {
  if (!Number.isFinite(value)) throw new RangeError('Longueur non finie')
  return value * (LENGTH_SCALES[from] / LENGTH_SCALES[to])
}
