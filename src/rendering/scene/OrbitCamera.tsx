import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { PerspectiveCamera } from 'three'
import type { CameraPreferences } from '../../config/index.ts'
import { UNIVERSE_ZOOM } from '../camera/orbit.ts'
import { createCameraRig, type CameraRig } from '../camera/rig.ts'

interface Props {
  /** Inertie ; coupée quand le système demande moins d'animations. */
  readonly smooth: boolean
  readonly flying: boolean
  /** Chaque nouvelle valeur ramène la caméra à sa position de départ. */
  readonly recenter: number
  /** Chaque nouvelle valeur lance un voyage vers l'objet. */
  readonly approach: number
  readonly view: CameraPreferences
}

export function OrbitCamera({ smooth, flying, recenter, approach, view }: Props) {
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const rig = useRef<CameraRig>(null)

  useEffect(() => {
    const created = createCameraRig(camera as PerspectiveCamera, canvas, {
      ...UNIVERSE_ZOOM,
      smooth,
      onChange: () => invalidate(),
    })
    rig.current = created
    return () => {
      created.dispose()
      rig.current = null
    }
  }, [camera, canvas, invalidate, smooth])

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

  // Le pas est borné : pas de saut au retour d'un onglet caché.
  useFrame((_, delta) => rig.current?.update(Math.min(delta, 0.1)))

  return null
}
