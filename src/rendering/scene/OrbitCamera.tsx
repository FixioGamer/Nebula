import type { Observation } from '../../simulation/index.ts'
import { useFrame, useThree } from '@react-three/fiber'
import type { Family } from '../bench/families.ts'
import { flyoverProfile, CLOUD_HEIGHT } from '../camera/flyover.ts'
import { useEffect, useMemo, useRef } from 'react'
import { Vector3, type PerspectiveCamera } from 'three'
import type { CameraPreferences } from '../../config/index.ts'
import { UNIVERSE_ZOOM } from '../camera/orbit.ts'
import { createCameraRig, type CameraRig } from '../camera/rig.ts'
import { UNIVERSE_OBJECTS } from './objects.ts'

import { localObservation, type SatelliteOrbit } from '../../simulation/index.ts'
import { moonCenter } from './satellite.ts'
import { moonView, twilightView } from '../camera/horizon.ts'
import { SUN_DIRECTION } from '../shaders/atmosphereModel.ts'
import { CLOUD_RADIUS } from '../bench/planetScene.ts'
interface Props {
  readonly family: Family
  /** Inertie ; coupée quand le système demande moins d'animations. */
  readonly orbit: SatelliteOrbit
  readonly smooth: boolean
  readonly flying: boolean
  /** Chaque nouvelle valeur ramène la caméra à sa position de départ. */
  readonly recenter: number
  /** Chaque nouvelle valeur lance un voyage vers l'objet. */
  readonly approach: number
  readonly clock: import('../../simulation/index.ts').ClockState
  readonly flyover: number
  readonly onDistances: (reading: Observation) => void
  readonly moon: number
  readonly horizon: number
  readonly onFlight: (value: boolean) => void
  readonly view: CameraPreferences
  readonly selected: string | null
  readonly onSelect: (id: string | null) => void
}

export function OrbitCamera({
  family,
  orbit,
  smooth,
  flying,
  recenter,
  approach,
  flyover,
  onDistances,
  moon,
  clock,
  horizon,
  onFlight,
  view,
  selected,
  onSelect,
}: Props) {
  const profile = useMemo(() => flyoverProfile(family), [family])
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const rig = useRef<CameraRig>(null)

  useEffect(() => {
    const created = createCameraRig(camera as PerspectiveCamera, canvas, {
      ...profile,
      smooth,
      onChange: () => invalidate(),
      objects: UNIVERSE_OBJECTS,
      onSelect,
    })
    rig.current = created
    return () => {
      created.dispose()
      rig.current = null
    }
  }, [camera, canvas, invalidate, smooth, onSelect, profile])

  useEffect(() => {
    rig.current?.select(selected)
  }, [selected, camera, canvas, smooth])

  useEffect(() => {
    if (recenter > 0) rig.current?.reset()
  }, [recenter])

  useEffect(() => {
    rig.current?.setFlying(flying)
    const previous = canvas.style.cursor
    if (flying) canvas.style.setProperty('cursor', 'grab')
    return () => {
      canvas.style.setProperty('cursor', previous)
    }
  }, [flying, camera, canvas, smooth])

  // Après le changement de mode : un voyage se fait toujours en orbite.
  useEffect(() => {
    if (approach > 0) rig.current?.approach()
  }, [approach])

  useEffect(() => {
    rig.current?.setPreferences(view)
  }, [view, camera, canvas, smooth])

  const lastFlyover = useRef(flyover)
  useEffect(() => {
    if (lastFlyover.current === flyover) return
    lastFlyover.current = flyover
    rig.current?.flyover(profile.arrival, () => onFlight(true))
  }, [flyover, profile, onFlight])
  const lastMoon = useRef(moon)
  useEffect(() => {
    if (lastMoon.current === moon) return
    lastMoon.current = moon
    const { up, orientation } = moonView(
      moonCenter(orbit, clock),
      new Vector3(...SUN_DIRECTION),
      UNIVERSE_ZOOM.surfaceRadius + UNIVERSE_ZOOM.minAltitude,
    )
    rig.current?.horizon(up, orientation, () => onFlight(true), UNIVERSE_ZOOM.minAltitude)
  }, [moon, orbit, clock, onFlight])
  const lastHorizon = useRef(horizon)
  useEffect(() => {
    if (lastHorizon.current === horizon) return
    lastHorizon.current = horizon
    const { up, orientation } = twilightView(
      camera.position,
      new Vector3(...SUN_DIRECTION),
      UNIVERSE_ZOOM.surfaceRadius,
      UNIVERSE_ZOOM.minAltitude,
      CLOUD_RADIUS - 1,
    )
    rig.current?.horizon(up, orientation, () => onFlight(true), UNIVERSE_ZOOM.minAltitude)
  }, [horizon, camera, onFlight])

  // Le pas est borné : pas de saut au retour d'un onglet caché.
  const readoutDelay = useRef(0)
  useFrame((_, delta) => {
    rig.current?.update(Math.min(delta, 0.1))
    // La lecture de l’altimètre ne doit pas redessiner toute l’interface à chaque image.
    if (smooth) {
      readoutDelay.current -= delta
      if (readoutDelay.current > 0) return
      readoutDelay.current = 0.1
    }
    const radius = orbit.host.radius
    const position = camera.position.clone().multiplyScalar(radius).toArray()
    const reference =
      radius * (profile.surfaceRadius + (profile.giant ? CLOUD_HEIGHT : 0))
    const observation = localObservation(orbit, clock, position, reference)
    onDistances(observation)
  })

  return null
}
