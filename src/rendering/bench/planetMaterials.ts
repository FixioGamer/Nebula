/*
 * Matières de la surface. La part de lumière renvoyée de face (F0) vient de
 * l'indice de réfraction ; la rugosité et le micro-relief sont des réglages.
 */

export interface SurfaceMaterial {
  /** Indice de réfraction. */
  readonly ior: number
  /** 0 : miroir, 1 : totalement mat. */
  readonly roughness: number
  /** Amplitude des petites bosses, dans l'unité de hauteur du relief. */
  readonly relief: number
}

export const MATERIALS = {
  water: { ior: 1.333, roughness: 0.36, relief: 0 },
  grass: { ior: 1.42, roughness: 0.8, relief: 0.008 },
  forest: { ior: 1.42, roughness: 0.88, relief: 0.016 },
  sand: { ior: 1.5, roughness: 0.72, relief: 0.006 },
  rock: { ior: 1.5, roughness: 0.9, relief: 0.04 },
  snow: { ior: 1.31, roughness: 0.55, relief: 0.004 },
} as const satisfies Record<string, SurfaceMaterial>

/** Réflectance de référence du moteur pour les matières non métalliques. */
export const ENGINE_F0 = 0.04

export const reflectance = (ior: number) => ((ior - 1) / (ior + 1)) ** 2

export function mixMaterials(
  a: SurfaceMaterial,
  b: SurfaceMaterial,
  t: number,
): SurfaceMaterial {
  return {
    ior: a.ior + (b.ior - a.ior) * t,
    roughness: a.roughness + (b.roughness - a.roughness) * t,
    relief: a.relief + (b.relief - a.relief) * t,
  }
}
