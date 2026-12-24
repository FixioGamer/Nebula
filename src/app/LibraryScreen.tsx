import { UniverseLibrary } from '../ui/UniverseLibrary.tsx'
import { useUniverseLibrary } from './useUniverseLibrary.ts'

interface Props {
  readonly onBack: () => void
  readonly onCreate: () => void
}

export function LibraryScreen({ onBack, onCreate }: Props) {
  const { state, reload, remove } = useUniverseLibrary()
  return (
    <UniverseLibrary
      state={state}
      onDelete={remove}
      onRetry={reload}
      onBack={onBack}
      onCreate={onCreate}
    />
  )
}
