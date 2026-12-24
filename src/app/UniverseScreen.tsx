import { useState } from 'react'
import { formatSimulatedTime } from '../ui/formatTime.ts'
import { Hud } from '../ui/Hud.tsx'
import { TimeControls } from '../ui/TimeControls.tsx'
import { describeUniverse } from './inspectors/describeUniverse.ts'
import type { StoredUniverse } from './universeRepository.ts'
import { useClock } from './useClock.ts'
import { useFrameRate } from './useFrameRate.ts'

interface Props {
  readonly universe: StoredUniverse
  readonly onOpenSettings: () => void
  readonly onBack: () => void
}

export function UniverseScreen(props: Props) {
  const [openedAt] = useState(() => Date.now())
  const time = useClock(props.universe.id)

  return (
    <Hud
      {...props}
      frameRate={useFrameRate()}
      inspection={describeUniverse(
        props.universe,
        openedAt,
        formatSimulatedTime(time.clock),
      )}
    >
      <TimeControls
        clock={time.clock}
        problem={time.problem}
        onTogglePause={time.togglePause}
        onChangeSpeed={time.changeSpeed}
      />
    </Hud>
  )
}
