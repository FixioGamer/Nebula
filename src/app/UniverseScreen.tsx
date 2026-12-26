import { useState } from 'react'
import { useSettings } from '../state/index.ts'
import type { PlanetMaps } from '../rendering/bench/planetMaps.ts'
import { describeObjects } from '../rendering/scene/objects.ts'
import { formatSimulatedTime } from '../ui/formatTime.ts'
import { Hud } from '../ui/Hud.tsx'
import { SelectionPanel } from '../ui/SelectionPanel.tsx'
import { TimeControls } from '../ui/TimeControls.tsx'
import { describeUniverse } from './inspectors/describeUniverse.ts'
import type { StoredUniverse } from './universeRepository.ts'
import { useClock } from './useClock.ts'
import { useFrameRate } from './useFrameRate.ts'
import { UniverseScene, type SceneStatus } from './UniverseScene.tsx'

interface Props {
  readonly universe: StoredUniverse
  readonly onOpenSettings: () => void
  readonly onOpenHelp: () => void
  readonly onBack: () => void
}

export function UniverseScreen(props: Props) {
  const [coverage, setCoverage] = useState<PlanetMaps['coverage'] | null>(null)
  const [openedAt] = useState(() => Date.now())
  const time = useClock(props.universe.id)
  const [scene, setScene] = useState<SceneStatus>(() => 'loading')
  const { frameRate, onFrame } = useFrameRate()
  const fades = useSettings((state) => state.fadeInterface)
  const [recenter, setRecenter] = useState(0)
  const [flying, setFlying] = useState(false)
  const [approach, setApproach] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <>
      <UniverseScene
        seed={props.universe.seed}
        onCoverage={setCoverage}
        onFrame={onFrame}
        onStatus={setScene}
        recenter={recenter}
        flying={flying}
        approach={approach}
        selected={selected}
        onSelect={setSelected}
      />
      <Hud
        {...props}
        selection={
          <SelectionPanel
            objects={describeObjects(coverage)}
            selected={selected}
            onClear={() => setSelected(null)}
          />
        }
        sceneStatus={scene}
        fades={fades}
        frameRate={frameRate}
        onRecenter={() => {
          setFlying(false)
          setRecenter((count) => count + 1)
        }}
        flying={flying}
        onToggleFlight={() => setFlying((value) => !value)}
        onApproach={() => {
          setFlying(false)
          setApproach((count) => count + 1)
        }}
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
    </>
  )
}
