/* Repères de la scène de travail. Ce ne sont pas des données de simulation. */

/** Rayons des cercles de repère, en unités de scène. */
export const RING_RADII = [2, 4, 6, 8] as const

/** Points d'un cercle horizontal (x, y, z à la suite). */
export function ringPositions(radius: number, segments = 160): Float32Array {
  const positions = new Float32Array(segments * 3)
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2
    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 2] = Math.sin(angle) * radius
  }
  return positions
}
