import * as T from 'three'
import { createRandom } from '../../simulation/index.ts'

// Une tuile d’environ un mètre. Les inclusions traversent les bords de
// la carte. Rouge = réflectance relative, vert = hauteur, bleu = cavités.
export function sediment() {
  const size = 1024
  const data = new Uint8Array(size * size * 4)
  const rand = createRandom('Aster / fragments')
  for (let i = 0; i < data.length; i += 4) {
    data[i] = rand.integer(102, 169)
    data[i + 1] = rand.integer(0, 12)
    data[i + 2] = 255
    data[i + 3] = 255
  }
  for (let i = 0; i < 32000; i++) {
    const x = rand.next() * size,
      y = rand.next() * size
    const radius = 1 + rand.next() ** 9 * 10
    const stretch = rand.range(1, 2.4)
    const theta = rand.range(0, Math.PI),
      c = Math.cos(theta),
      s = Math.sin(theta)
    const albedo = rand.integer(55, 202)
    const extent = Math.ceil(radius * 1.6)
    for (let j = -extent; j <= extent; j++)
      for (let k = -extent; k <= extent; k++) {
        const a = k + (x % 1),
          b = j + (y % 1)
        const u = (a * c - b * s) / radius,
          v = ((a * s + b * c) * stretch) / radius
        const d = u * u + v * v + 0.26 * Math.abs(u - v) * v
        if (d > 2.3) continue
        const idx =
          4 * (((Math.floor(y) + j) & 1023) * size + ((Math.floor(x) + k) & 1023))
        if (d < 1) {
          const h = radius * 19 * Math.sqrt(1 - d)
          if (h < data[idx + 1]!) continue
          data[idx] = albedo + rand.integer(-12, 12)
          data[idx + 1] = h
          data[idx + 2] = 185 + 65 * (1 - d)
        } else {
          data[idx + 2] = Math.min(data[idx + 2]!, 130 + 96 * (d - 1))
        }
      }
  }
  // Calcul des pentes avant le filtrage des niveaux de détail pour éviter
  // les blocs de 2 × 2 pixels provoqués par les dérivées à l’écran.
  const pixels = new Uint8Array(data.length)
  function height(x: number, y: number) {
    return data[((y & 1023) * size + (x & 1023)) * 4 + 1]!
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = 4 * (y * size + x)
      pixels[i] = data[i]!
      pixels[i + 1] = 128 + Math.round(0.49 * (height(x + 1, y) - height(x - 1, y)))
      pixels[i + 2] = data[i + 2]!
      pixels[i + 3] = 128 + Math.round(0.49 * (height(x, y + 1) - height(x, y - 1)))
    }
  const tex = new T.DataTexture(pixels, size, size)
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 4
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.needsUpdate = true
  return tex
}
