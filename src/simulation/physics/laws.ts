/* Lois partagées, pour des corps sphériques. Entrées et sorties en unités SI. */
import { GRAVITATIONAL_CONSTANT as G, STEFAN_BOLTZMANN as SIGMA } from './units.ts'

function positive(...values: number[]) {
  for (const value of values) {
    if (!(value > 0) || !Number.isFinite(value)) {
      throw new RangeError('Grandeur physique invalide : il faut un nombre positif.')
    }
  }
}

/** Pesanteur à la surface, en m/s², sans tenir compte de la rotation. */
export function surfaceGravity(mass: number, radius: number) {
  positive(mass, radius)
  return (G * mass) / radius ** 2
}

/** Vitesse de libération, en m/s. */
export function escapeVelocity(mass: number, radius: number) {
  positive(mass, radius)
  return Math.sqrt((2 * G * mass) / radius)
}

/** Masse volumique moyenne, en kg/m³. */
export function meanDensity(mass: number, radius: number) {
  positive(mass, radius)
  return mass / ((4 / 3) * Math.PI * radius ** 3)
}

/** Puissance rayonnée par un corps noir sphérique, en watts. */
export function luminosity(radius: number, temperature: number) {
  positive(radius, temperature)
  return 4 * Math.PI * radius ** 2 * SIGMA * temperature ** 4
}

/**
 * Température d'équilibre d'une planète, en kelvins : sans effet de serre, et
 * la chaleur répartie sur toute la surface. Ce n'est pas la température au sol.
 */
export function equilibriumTemperature(
  starLuminosity: number,
  distance: number,
  albedo: number,
) {
  positive(starLuminosity, distance)
  if (!(albedo >= 0 && albedo < 1)) throw new RangeError('Albédo entre 0 et 1.')
  return (
    ((starLuminosity * (1 - albedo)) / (16 * Math.PI * SIGMA * distance ** 2)) ** 0.25
  )
}

/** Durée d'une orbite (3e loi de Kepler), en secondes. */
export function orbitalPeriod(semiMajorAxis: number, centralMass: number) {
  positive(semiMajorAxis, centralMass)
  return 2 * Math.PI * Math.sqrt(semiMajorAxis ** 3 / (G * centralMass))
}

/** Diamètre angulaire d'une sphère en radians, en géométrie euclidienne.
 * La distance est mesurée depuis l'observateur jusqu'au centre. */
export function angularDiameter(radius: number, distance: number) {
  positive(radius, distance)
  if (distance < radius) throw new RangeError('Observateur à l’intérieur de la sphère.')
  return 2 * Math.asin(radius / distance)
}

/** Flux bolométrique incident à incidence normale, en W/m² dans le vide. */
export function irradiance(power: number, distance: number) {
  positive(power, distance)
  return power / (4 * Math.PI * distance ** 2)
}
