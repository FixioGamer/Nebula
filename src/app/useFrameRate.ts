import { useCallback, useState } from 'react'
import { createFrameMeter } from './frameMeter.ts'

/** Ne compte que les rendus de la scène, sans deuxième boucle d'animation. */
export function useFrameRate() {
  const [frameRate, setRate] = useState<number | null>(null)
  const [tick] = useState(() => createFrameMeter())
  const onFrame = useCallback(
    (time: number | null) => {
      if (time === null) {
        setRate(null)
        return
      }
      const next = tick(time)
      if (next !== null) setRate(next)
    },
    [tick],
  )
  return { frameRate, onFrame }
}
