import { useEffect, useState } from 'react'
import { createFrameMeter } from './frameMeter.ts'

/** Images par seconde réellement affichées ; null avant la première mesure. */
export function useFrameRate(): number | null {
  const [rate, setRate] = useState<number | null>(null)

  useEffect(() => {
    const tick = createFrameMeter()
    let handle = requestAnimationFrame(function frame(time) {
      const next = tick(time)
      if (next !== null) setRate(next)
      handle = requestAnimationFrame(frame)
    })
    return () => cancelAnimationFrame(handle)
  }, [])

  return rate
}
