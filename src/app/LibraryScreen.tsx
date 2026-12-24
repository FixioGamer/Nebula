import { UniverseLibrary } from '../ui/UniverseLibrary.tsx'
import { useUniverseLibrary } from './useUniverseLibrary.ts'

export function LibraryScreen({ onBack }: { readonly onBack: () => void }) {
  const { state, reload, remove } = useUniverseLibrary()
  return (
    <UniverseLibrary state={state} onDelete={remove} onRetry={reload} onBack={onBack} />
  )
}
