import { Notice } from '../ui/Notice.tsx'
import { UniverseScreen } from './UniverseScreen.tsx'
import { useUniverseLibrary } from './useUniverseLibrary.ts'

interface Props {
  readonly id: string
  readonly onOpenSettings: () => void
  readonly onOpenHelp: () => void
  readonly onBack: () => void
}

/** Retrouve l'univers désigné par l'adresse. */
export function UniverseRoute({ id, onOpenSettings, onOpenHelp, onBack }: Props) {
  const { state } = useUniverseLibrary()

  if (state.status === 'loading') {
    return <Notice message="Ouverture de l’univers…" onBack={onBack} />
  }
  if (state.status === 'failed') {
    return <Notice message="Les sauvegardes sont inaccessibles." onBack={onBack} />
  }
  const universe = state.universes.find((candidate) => candidate.id === id)
  if (!universe) {
    return (
      <Notice message="Cet univers n’existe pas ou a été supprimé." onBack={onBack} />
    )
  }
  return (
    <UniverseScreen
      key={id}
      universe={universe}
      onOpenSettings={onOpenSettings}
      onOpenHelp={onOpenHelp}
      onBack={onBack}
    />
  )
}
