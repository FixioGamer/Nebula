export type Metres = readonly [number, number, number]

/** Origines à axes parallèles. Un même parent est partagé par référence.
 * Chaque translation est exprimée en mètres dans le repère du parent. */
export interface Frame {
  readonly parent: Frame | null
  readonly offset: Metres
}

function path(frame: Frame) {
  const result: Frame[] = []
  for (let node: Frame | null = frame; node; node = node.parent) result.push(node)
  return result
}

/** Écarter les décalages communs avant toute addition à l’échelle galactique. */
export function relativePosition(from: Frame, to: Frame): Metres {
  const a = path(from)
  const b = path(to)
  if (a.at(-1) !== b.at(-1)) throw new RangeError('Origines indépendantes')
  while (a.length && b.length && a.at(-1) === b.at(-1)) {
    a.pop()
    b.pop()
  }
  let x = 0,
    y = 0,
    z = 0
  for (const [chain, sign] of [
    [a, -1],
    [b, 1],
  ] as const) {
    for (const { offset } of chain) {
      x += sign * offset[0]
      y += sign * offset[1]
      z += sign * offset[2]
    }
  }
  return [x, y, z]
}
