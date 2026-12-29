export const side = 768
export const spacing = 26.6

/** Deltas signés little-endian, remis à zéro à chaque ligne. */
export function decodeHeights(buffer: ArrayBuffer, width = side) {
  if (buffer.byteLength !== width * width * 2)
    throw new Error('Données d’altitude incomplètes')
  const view = new DataView(buffer)
  const values = new Float32Array(width * width)
  let h = 0
  for (let i = 0; i < values.length; i++) {
    if (i % width === 0) h = 0
    h += view.getInt16(2 * i, true)
    values[i] = h
  }
  return values
}

// Soleil venant de l’est. La crête la plus haute en amont masque la lumière.
export const slope = 0.52
export function visibility(heights: Float32Array, width = side) {
  const light = new Float32Array(heights.length)
  for (let row = 0; row < width; row++) {
    let horizon = -Infinity
    for (let col = width - 1; col >= 0; col--) {
      const i = row * width + col
      horizon -= spacing * slope
      const h = heights[i]!
      light[i] = Math.max(0, Math.min(1, 1 + (h - horizon) / 24))
      horizon = Math.max(h, horizon)
    }
  }
  return light
}
export function density(level: number, width: number, height: number) {
  return Math.min(
    0.65 + level * 0.135,
    Math.max(1, Math.sqrt(8294400 / (width * height))),
  )
}
