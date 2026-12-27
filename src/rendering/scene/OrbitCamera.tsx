import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3, type PerspectiveCamera } from 'three'
import type { CameraPreferences } from '../../config/index.ts'
import { UNIVERSE_ZOOM } from '../camera/orbit.ts'
import { createCameraRig, type CameraRig } from '../camera/rig.ts'
import { UNIVERSE_OBJECTS } from './objects.ts'

import { twilightView } from '../camera/horizon.ts'
import { SUN_DIRECTION } from '../shaders/atmosphereModel.ts'
import { CLOUD_RADIUS } from '../bench/planetScene.ts'
interface Props {
  /** Inertie ; coupée quand le système demande moins d'animations. */
  readonly smooth: boolean
  readonly flying: boolean
  /** Chaque nouvelle valeur ramène la caméra à sa position de départ. */
  readonly recenter: number
  /** Chaque nouvelle valeur lance un voyage vers l'objet. */
  readonly approach: number
  readonly horizon: number
  readonly onFlight: (value: boolean) => void
  readonly view: CameraPreferences
  readonly selected: string | null
  readonly onSelect: (id: string | null) => void
}

export function OrbitCamera({
  smooth,
  flying,
  recenter,
  approach,
  horizon,
  onFlight,
  view,
  selected,
  onSelect,
}: Props) {
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const rig = useRef<CameraRig>(null)

  useEffect(() => {
    const created = createCameraRig(camera as PerspectiveCamera, canvas, {
      ...UNIVERSE_ZOOM,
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
  }, [camera, canvas, invalidate, smooth, onSelect])

  useEffect(() => {
    rig.current?.select(selected)
  }, [selected, camera, canvas, smooth])

  useEffect(() => {
    if (recenter > 0) rig.current?.reset()
  }, [recenter])

  useEffect(() => {
    rig.current?.setFlying(flying)
  }, [flying, camera, canvas, smooth])

  // Après le changement de mode : un voyage se fait toujours en orbite.
  useEffect(() => {
    if (approach > 0) rig.current?.approach()
  }, [approach])

  useEffect(() => {
    rig.current?.setPreferences(view)
  }, [view, camera, canvas, smooth])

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
    rig.current?.horizon(up, orientation, () => onFlight(true))
  }, [horizon, camera, onFlight])

  // Le pas est borné : pas de saut au retour d'un onglet caché.
  useFrame((_, delta) => rig.current?.update(Math.min(delta, 0.1)))

  return null
}
