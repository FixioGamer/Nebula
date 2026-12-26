import { useCallback, useEffect, useState } from 'react'
import type { LibraryState } from '../ui/UniverseLibrary.tsx'
import { logging } from './logging.ts'
import { universes } from './universes.ts'

const log = logging.logger('library')
async function readLibrary(): Promise<LibraryState> {
  try {
    return { status: 'ready', ...(await universes.list()) }
  } catch (error) {
    log.error('Lecture des sauvegardes impossible', error)
    return { status: 'failed' }
  }
}

export function useUniverseLibrary() {
  const [state, setState] = useState<LibraryState>({ status: 'loading' })

  const reload = useCallback(async () => setState(await readLibrary()), [])

  useEffect(() => {
    let active = true
    void readLibrary().then((next) => {
      if (active) setState(next)
    })
    return () => {
      active = false
    }
  }, [])

  const remove = useCallback(
    async (id: string) => {
      try {
        await universes.remove(id)
        await reload()
      } catch (error) {
        log.error('Suppression impossible', error)
        setState({ status: 'failed' })
      }
    },
    [reload],
  )

  const rename = useCallback(
    async (id: string, name: string) => {
      try {
        await universes.rename(id, name)
        await reload()
      } catch (error) {
        log.error('Renommage impossible', error)
        setState({ status: 'failed' })
      }
    },
    [reload],
  )

  return {
    state,
    rename: (id: string, name: string) => void rename(id, name),
    reload: () => void reload(),
    remove: (id: string) => void remove(id),
  }
}
