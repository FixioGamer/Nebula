import { useCallback, useEffect, useState } from 'react'
import { logging } from './logging.ts'
import { storage } from './storage.ts'
import { loadWelcomeSeen, saveWelcomeSeen } from './visitPersistence.ts'

const log = logging.logger('visit')

/** La présentation s'affiche à la première visite, puis sur demande. */
export function useWelcome() {
  /** null tant que la sauvegarde n'est pas lue : rien ne clignote. */
  const [open, setOpen] = useState<boolean | null>(null)

  useEffect(() => {
    loadWelcomeSeen(storage)
      .then((seen) => setOpen(!seen))
      .catch((error: unknown) => {
        log.warn('Visite non relue', error)
        setOpen(true)
      })
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    saveWelcomeSeen(storage).catch((error: unknown) =>
      log.warn('Visite non enregistrée', error),
    )
  }, [])

  const show = useCallback(() => setOpen(true), [])

  return { open, close, show }
}
