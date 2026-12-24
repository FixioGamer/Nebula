import { useCallback, useEffect, useRef, useState } from 'react'
import {
  advanceClock,
  changeSpeed,
  INITIAL_CLOCK,
  togglePause,
  type ClockState,
} from '../simulation/index.ts'
import { loadClock, saveClock } from './clockPersistence.ts'
import { logging } from './logging.ts'
import { storage } from './storage.ts'

const log = logging.logger('clock')

const TICK_MS = 100
const SAVE_EVERY_MS = 5000
/** Au-delà, l'ordinateur était en veille : ce temps n'a pas été simulé. */
const MAX_STEP_SECONDS = 2

export function useClock(universeId: string) {
  const current = useRef<ClockState>(INITIAL_CLOCK)
  const loaded = useRef(false)
  const [clock, setClock] = useState<ClockState>(INITIAL_CLOCK)
  const [problem, setProblem] = useState<string | null>(null)

  const save = useCallback(() => {
    if (!loaded.current) return // Ne jamais écraser avant d'avoir relu.
    saveClock(storage, universeId, current.current).then(
      () => setProblem(null),
      (error: unknown) => {
        log.error('Horloge non enregistrée', error)
        setProblem('Le temps simulé n’est pas enregistré.')
      },
    )
  }, [universeId])

  useEffect(() => {
    let active = true
    let ticker: number | undefined
    let saver: number | undefined

    loadClock(storage, universeId).then(
      (saved) => {
        if (!active) return
        current.current = saved
        loaded.current = true
        setClock(saved)
        let last = performance.now()
        ticker = window.setInterval(() => {
          const now = performance.now()
          const step = Math.min((now - last) / 1000, MAX_STEP_SECONDS)
          last = now
          current.current = advanceClock(current.current, step)
          setClock(current.current)
        }, TICK_MS)
        saver = window.setInterval(save, SAVE_EVERY_MS)
      },
      (error: unknown) => {
        log.error('Horloge illisible', error)
        if (active) setProblem('Le temps enregistré est illisible. Il est conservé.')
      },
    )
    window.addEventListener('pagehide', save)

    return () => {
      active = false
      window.clearInterval(ticker)
      window.clearInterval(saver)
      window.removeEventListener('pagehide', save)
      save()
      loaded.current = false
    }
  }, [universeId, save])

  const apply = useCallback(
    (change: (clock: ClockState) => ClockState) => {
      if (!loaded.current) return
      current.current = change(current.current)
      setClock(current.current)
      save()
    },
    [save],
  )

  return {
    clock,
    problem,
    togglePause: () => apply(togglePause),
    changeSpeed: (step: 1 | -1) => apply((state) => changeSpeed(state, step)),
  }
}
