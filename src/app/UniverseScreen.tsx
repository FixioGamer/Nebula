import type { UniverseDefinition } from '../simulation/index.ts'
import { Hud } from '../ui/Hud.tsx'
import { useFrameRate } from './useFrameRate.ts'

interface Props {
  readonly universe: UniverseDefinition
  readonly onOpenSettings: () => void
  readonly onBack: () => void
}

export function UniverseScreen(props: Props) {
  return <Hud {...props} frameRate={useFrameRate()} />
}
