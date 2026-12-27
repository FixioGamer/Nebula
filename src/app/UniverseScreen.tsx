import { satelliteOrbit } from '../simulation/index.ts'
import { familyOf } from '../rendering/bench/families.ts'
import { useMemo, useState } from 'react'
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
  const seed = props.universe.seed
  const orbit = useMemo(() => satelliteOrbit(seed, familyOf(seed)), [seed])
  const [resolution, setResolution] = useState(0)
  const [coverage, setCoverage] = useState<PlanetMaps['coverage'] | null>(null)
  const [openedAt] = useState(() => Date.now())
  const time = useClock(props.universe.id)
  const [scene, setScene] = useState<SceneStatus>(() => 'loading')
  const { frameRate, onFrame } = useFrameRate()
  const fades = useSettings((state) => state.fadeInterface)
  const [recenter, setRecenter] = useState(0)
  const [flying, setFlying] = useState(false)
  const [flyover, setFlyover] = useState(0)
  const [altitude, setAltitude] = useState<number | null>(null)
  const giant = coverage?.family === 'gas' || coverage?.family === 'neptune'
  const [moon, setMoon] = useState(0)
  const [horizon, setHorizon] = useState(0)
  const [approach, setApproach] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <>
      <UniverseScene
        seed={seed}
        orbit={orbit}
        onResolution={setResolution}
        onCoverage={setCoverage}
        onFrame={onFrame}
        onStatus={setScene}
        recenter={recenter}
        flying={flying}
        approach={approach}
        horizon={horizon}
        flyover={flyover}
        onAltitude={setAltitude}
        moon={moon}
        clock={time.clock}
        onFlight={setFlying}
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
        textureWidth={resolution}
        onRecenter={() => {
          setFlying(false)
          setRecenter((count) => count + 1)
        }}
        flying={flying}
        onToggleFlight={() => setFlying((value) => !value)}
        altitude={altitude}
        giant={giant}
        onFlyover={() => {
          setFlying(false)
          setSelected(null)
          setFlyover((n) => n + 1)
        }}
        onMoon={() => {
          setFlying(false)
          setSelected(null)
          setMoon((n) => n + 1)
        }}
        onHorizon={() => {
          setFlying(false)
          setSelected(null)
          setHorizon((count) => count + 1)
        }}
        onApproach={() => {
          setFlying(false)
          setApproach((count) => count + 1)
        }}
        inspection={describeUniverse(
          props.universe,
          openedAt,
          formatSimulatedTime(time.clock),
          orbit,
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
