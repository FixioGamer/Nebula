/* Repères de la scène de travail. Ce ne sont pas des données de simulation. */

/** Rayons des cercles de repère, en unités de scène. */
export const RING_RADII = [2, 4, 6, 8] as const

/** Cercle horizontal fermé : le dernier point rejoint le premier. */
export function ringPositions(radius: number, segments = 160): Float32Array<ArrayBuffer> {
  const positions = new Float32Array((segments + 1) * 3)
  for (let i = 0; i <= segments; i++) {
    const angle = ((i % segments) / segments) * Math.PI * 2
    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 2] = Math.sin(angle) * radius
  }
  return positions
}
