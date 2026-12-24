/** Compte les images et donne leur cadence environ une fois par seconde. */
export function createFrameMeter(windowMs = 1000) {
  let start: number | null = null
  let frames = 0

  return (time: number): number | null => {
    if (start === null) {
      start = time
      return null
    }
    frames++
    const elapsed = time - start
    if (elapsed < windowMs) return null
    const rate = Math.round((frames * 1000) / elapsed)
    start = time
    frames = 0
    return rate
  }
}
