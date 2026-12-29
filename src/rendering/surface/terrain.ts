import { createNoise, fbm } from '../../simulation/index.ts'

const n = createNoise('Nebula / Aster / 01')
export const radius = 12
export function elevation(x: number, z: number) {
  const d = Math.hypot(x, z)
  const rough = fbm(n, x * 0.14, 11, z * 0.14, 5)
  const relief = fbm(n, x * 0.014, 7, z * 0.014, 7)
  const rim = Math.max(0, Math.min(1, (d - 18) / 72))
  const escarpment = Math.max(
    0,
    Math.min(1, (Math.abs(x + z * 0.13) + relief * 34 - 14) / 27),
  )
  const peak = Math.max(0, Math.min(1, (d - 95) / 150))
  const cut = 1 - Math.abs(fbm(n, x * 0.043 + relief, 41, z * 0.029, 4) * 2)
  const cliff = Math.max(0, Math.min(1, (d - 27) / 35))
  return (
    cliff * (cut * 6 + rough * 3) +
    0.34 * rough +
    relief * 1.6 +
    0.035 * n(x * 1.6, 2, z * 1.6) +
    rim * (2 + rough * 2 + relief * 9 + escarpment * (12 + relief * 16)) +
    peak * (32 + relief * 74)
  )
}
export function march(
  x: number,
  z: number,
  yaw: number,
  forward: number,
  side: number,
  step: number,
) {
  const pace = step / Math.max(1, Math.hypot(forward, side))
  x += (side * Math.cos(yaw) - forward * Math.sin(yaw)) * pace
  z -= (side * Math.sin(yaw) + forward * Math.cos(yaw)) * pace
  const factor = Math.max(1, Math.hypot(x, z) / radius)
  return [x / factor, z / factor] as const
}
