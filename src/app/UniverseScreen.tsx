import type { Observation } from '../simulation/index.ts'
import { destinations, type Destination, satelliteOrbit } from '../simulation/index.ts'
import { WorldsWindow } from '../ui/WorldsWindow.tsx'
import { names, familyOf } from '../rendering/bench/families.ts'
import { useCallback, useMemo, useState } from 'react'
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
  const time = useClock(props.universe.id)
  const [world, setWorld] = useState(() => destinations(props.universe.seed, 0, 0)[0]!)
  const [browsing, setBrowsing] = useState(false)
  const [openedAt] = useState(() => Date.now())
  return (
    <>
      <WorldView
        key={world.address}
        {...props}
        time={time}
        openedAt={openedAt}
        world={world}
        browse={() => setBrowsing(true)}
      />
      {browsing && (
        <WorldsWindow
          root={props.universe.seed}
          current={world}
          describe={(seed) => names[familyOf(seed)]}
          visit={(next) => {
            setWorld(next)
            setBrowsing(false)
          }}
          onClose={() => setBrowsing(false)}
        />
      )}
    </>
  )
}
function WorldView(
  props: Props & {
    world: Destination
    time: ReturnType<typeof useClock>
    openedAt: number
    browse: () => void
  },
) {
  const { world, time, openedAt } = props
  const seed = world.seed
  const orbit = useMemo(() => satelliteOrbit(seed, familyOf(seed)), [seed])
  const [resolution, setResolution] = useState(0)
  const [coverage, setCoverage] = useState<PlanetMaps['coverage'] | null>(null)

  const [scene, setScene] = useState<SceneStatus>(() => 'loading')
  const { frameRate, onFrame } = useFrameRate()
  const fades = useSettings((state) => state.fadeInterface)
  const [recenter, setRecenter] = useState(0)
  const [flying, setFlying] = useState(false)
  const [flyover, setFlyover] = useState(0)
  const [distances, setDistances] = useState<Observation | null>(null)
  const updateDistances = useCallback((next: Observation) => {
    setDistances((old) =>
      old &&
      old.height === next.height &&
      old.moon === next.moon &&
      old.visibility === next.visibility &&
      Math.abs(next.elevation - old.elevation) < 1e-6
        ? old
        : next,
    )
  }, [])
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
        onDistances={updateDistances}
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
        altitude={distances?.height ?? null}
        onWorlds={props.browse}
        location={`G${world.galaxy + 1} · S${world.system + 1} · P${world.planet + 1} · ${names[familyOf(seed)]}`}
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
          distances ?? undefined,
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
