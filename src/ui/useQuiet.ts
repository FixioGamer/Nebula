import { useEffect, useState } from 'react'

/** Délai sans geste avant que l'interface s'efface devant l'image. */
export const QUIET_DELAY_MS = 4000

/*
 * Les touches du vol ne réveillent pas l'interface : seules celles qui servent
 * à la parcourir le font.
 */
const WAKING_KEYS = new Set(['Tab', 'Escape'])

/** Vrai quand la personne n'a plus rien fait depuis un moment. */
export function useQuiet(enabled: boolean): boolean {
  const [quiet, setQuiet] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let timer = 0
    const wake = () => {
      setQuiet(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setQuiet(true), QUIET_DELAY_MS)
    }
    const onKey = (event: KeyboardEvent) => {
      if (WAKING_KEYS.has(event.key)) wake()
    }
    const gestures = ['pointermove', 'pointerdown', 'wheel', 'focusin'] as const
    for (const name of gestures) window.addEventListener(name, wake, { passive: true })
    window.addEventListener('keydown', onKey)
    wake()
    return () => {
      window.clearTimeout(timer)
      for (const name of gestures) window.removeEventListener(name, wake)
      window.removeEventListener('keydown', onKey)
    }
  }, [enabled])

  return enabled && quiet
}
