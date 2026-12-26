import { useMemo } from 'react'
import { createRandom } from '../simulation/index.ts'

const COLORS = ['var(--color-oxygen)', 'var(--color-hydrogen)', 'var(--color-starlight)']

/**
 * Motif tiré de la graine, pour reconnaître un univers d'un coup d'œil. Ce
 * n'est pas une image de son contenu.
 */
export function SeedEmblem({ seed }: { readonly seed: string }) {
  const { orbits, dots } = useMemo(() => {
    const random = createRandom(seed)
    const color = () => random.pick(COLORS)
    return {
      orbits: Array.from({ length: random.integer(2, 4) }, () => ({
        rx: random.range(12, 29),
        ry: random.range(5, 22),
        turn: random.range(0, 180),
        color: color(),
      })),
      dots: Array.from({ length: random.integer(9, 16) }, () => ({
        x: random.range(5, 59),
        y: random.range(5, 59),
        r: random.range(0.6, 2.6),
        color: color(),
      })),
    }
  }, [seed])

  return (
    <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
      {orbits.map(({ rx, ry, turn, color }, i) => (
        <ellipse
          key={i}
          cx="32"
          cy="32"
          rx={rx}
          ry={ry}
          transform={`rotate(${turn} 32 32)`}
          fill="none"
          stroke={color}
          strokeOpacity="0.55"
        />
      ))}
      {dots.map(({ x, y, r, color }, i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={color} />
      ))}
    </svg>
  )
}
