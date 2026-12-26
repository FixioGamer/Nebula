import { LIGHT } from '../../config/index.ts'

/*
 * Diffusion simple de Rayleigh et Mie. Le rayon de la planète vaut 1.
 * Les épaisseurs sont exagérées environ trois fois pour rester visibles ;
 * les épaisseurs optiques restent proches de celles de la Terre.
 */
export const ATMOSPHERE = {
  radius: 1.025,
  rayleighHeight: 0.004,
  mieHeight: 0.0015,
  rayleigh: [11.6, 27, 66] as const,
  mie: 14,
  mieDirection: 0.76,
  lightSteps: 8,
}

/** Éclairement du soleil, partagé par la surface et le ciel. */
export const SUN_INTENSITY: number = LIGHT.sunIntensity

export const SUN_DIRECTION = [-0.75, 0.25, 0.6] as const
