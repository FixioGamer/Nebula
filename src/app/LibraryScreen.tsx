import type { UniverseDefinition } from '../simulation/index.ts'
import { UniverseLibrary } from '../ui/UniverseLibrary.tsx'
import { useUniverseLibrary } from './useUniverseLibrary.ts'

interface Props {
  readonly onBack: () => void
  readonly onCreate: () => void
  readonly onOpen: (universe: UniverseDefinition) => void
}

export function LibraryScreen({ onBack, onCreate, onOpen }: Props) {
  const { state, reload, remove } = useUniverseLibrary()
  return (
    <UniverseLibrary
      state={state}
      onDelete={remove}
      onRetry={reload}
      onBack={onBack}
      onCreate={onCreate}
      onOpen={onOpen}
    />
  )
}
