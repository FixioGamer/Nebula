import { useState } from 'react'
import { Hud } from '../ui/Hud.tsx'
import { describeUniverse } from './inspectors/describeUniverse.ts'
import type { StoredUniverse } from './universeRepository.ts'
import { useFrameRate } from './useFrameRate.ts'

interface Props {
  readonly universe: StoredUniverse
  readonly onOpenSettings: () => void
  readonly onBack: () => void
}

export function UniverseScreen(props: Props) {
  const [openedAt] = useState(() => Date.now())
  return (
    <Hud
      {...props}
      frameRate={useFrameRate()}
      inspection={describeUniverse(props.universe, openedAt)}
    />
  )
}
