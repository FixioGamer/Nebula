/** Bruit de gradient 3D déterministe : même graine, mêmes valeurs. */
export function createNoise(seed: string) {
  let state = 2166136261
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619)
  }
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  const table = new Uint8Array(512)
  for (let i = 0; i < 256; i++) table[i] = i
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    const swap = table[i]!
    table[i] = table[j]!
    table[j] = swap
  }
  table.copyWithin(256, 0, 256)

  const gradient = (hash: number, x: number, y: number, z: number) => {
    const h = hash & 15
    const u = h < 8 ? x : y
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v)
  }
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const mix = (a: number, b: number, t: number) => a + (b - a) * t

  /** Valeur entre -1 et 1 environ. */
  return function noise(x: number, y: number, z: number): number {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const zi = Math.floor(z)
    const xf = x - xi
    const yf = y - yi
    const zf = z - zi
    const u = fade(xf)
    const a = table[xi & 255]! + (yi & 255)
    const b = table[(xi + 1) & 255]! + (yi & 255)
    const aa = table[a]! + (zi & 255)
    const ab = table[a + 1]! + (zi & 255)
    const ba = table[b]! + (zi & 255)
    const bb = table[b + 1]! + (zi & 255)
    const x1 = mix(
      gradient(table[aa]!, xf, yf, zf),
      gradient(table[ba]!, xf - 1, yf, zf),
      u,
    )
    const x2 = mix(
      gradient(table[ab]!, xf, yf - 1, zf),
      gradient(table[bb]!, xf - 1, yf - 1, zf),
      u,
    )
    const x3 = mix(
      gradient(table[aa + 1]!, xf, yf, zf - 1),
      gradient(table[ba + 1]!, xf - 1, yf, zf - 1),
      u,
    )
    const x4 = mix(
      gradient(table[ab + 1]!, xf, yf - 1, zf - 1),
      gradient(table[bb + 1]!, xf - 1, yf - 1, zf - 1),
      u,
    )
    const v = fade(yf)
    return mix(mix(x1, x2, v), mix(x3, x4, v), fade(zf))
  }
}

export type Noise = ReturnType<typeof createNoise>

/** Somme de plusieurs échelles de bruit, ramenée entre -1 et 1 environ. */
export function fbm(noise: Noise, x: number, y: number, z: number, octaves: number) {
  let sum = 0
  let amplitude = 0.5
  let frequency = 1
  for (let i = 0; i < octaves; i++) {
    sum += amplitude * noise(x * frequency, y * frequency, z * frequency)
    frequency *= 2.03
    amplitude *= 0.5
  }
  return sum
}
