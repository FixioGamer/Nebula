import { useCallback, useEffect, useState } from 'react'
import { createIndexedDbBackend, createSaveStorage } from '../persistence/index.ts'
import type { LibraryState } from '../ui/UniverseLibrary.tsx'
import { logging } from './logging.ts'
import { createUniverseRepository } from './universeRepository.ts'

const log = logging.logger('library')
const repository = createUniverseRepository(
  createSaveStorage(createIndexedDbBackend(), () => Date.now()),
)

async function readLibrary(): Promise<LibraryState> {
  try {
    return { status: 'ready', ...(await repository.list()) }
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
        await repository.remove(id)
        await reload()
      } catch (error) {
        log.error('Suppression impossible', error)
        setState({ status: 'failed' })
      }
    },
    [reload],
  )

  return {
    state,
    reload: () => void reload(),
    remove: (id: string) => void remove(id),
  }
}
