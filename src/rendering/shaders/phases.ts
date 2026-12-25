import { pow } from 'three/tsl'
import type { Node } from 'three/webgpu'

/*
 * Fonctions de phase : répartition de la lumière diffusée selon le cosinus
 * `mu` de l'angle entre le regard et le soleil.
 */

/** Molécules de l'air (Rayleigh). */
export const rayleighPhase = (mu: Node<'float'>) =>
  mu
    .mul(mu)
    .add(1)
    .mul(3 / (16 * Math.PI))

/** Poussières et gouttes (Mie), approximation de Cornette-Shanks. */
export const miePhase = (mu: Node<'float'>, g: number) =>
  mu
    .mul(mu)
    .add(1)
    .mul((3 / (8 * Math.PI)) * (1 - g * g))
    .div(pow(mu.mul(-2 * g).add(1 + g * g), 1.5).mul(2 + g * g))
