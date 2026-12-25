import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Spherical, Vector3, type PerspectiveCamera } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createContinuousZoom } from '../camera/continuousZoom.ts'
import { orbitFromKey, UNIVERSE_ZOOM, zoomFromKey } from './orbit.ts'

interface Props {
  /** Inertie ; coupée quand le système demande moins d'animations. */
  readonly smooth: boolean
  /** Chaque nouvelle valeur ramène la caméra à sa position de départ. */
  readonly recenter: number
}

/** Les touches ne vont à la caméra que si aucun contrôle n'a le focus. */
const isForScene = (target: EventTarget | null) =>
  target === document.body || target instanceof HTMLCanvasElement

export function OrbitCamera({ smooth, recenter }: Props) {
  const camera = useThree((state) => state.camera)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const controls = useRef<{ reset(): void; update(seconds: number): void }>(null)

  useEffect(() => {
    const orbit = new OrbitControls(camera, canvas)
    orbit.enablePan = false
    orbit.enableDamping = smooth
    orbit.saveState()
    const redraw = () => invalidate()
    orbit.addEventListener('change', redraw)
    const zoom = createContinuousZoom(camera as PerspectiveCamera, orbit, canvas, {
      ...UNIVERSE_ZOOM,
      smooth,
      onChange: redraw,
    })
    controls.current = {
      reset() {
        orbit.reset()
        zoom.reset()
      },
      update(seconds) {
        zoom.update(seconds)
        if (smooth) orbit.update()
      },
    }

    const offset = new Vector3()
    const spherical = new Spherical()
    const onKeyDown = (event: KeyboardEvent) => {
      // Ctrl et + reste le zoom de la page.
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (!isForScene(event.target)) return
      const factor = zoomFromKey(event.key)
      if (factor !== null) {
        event.preventDefault()
        zoom.zoomBy(factor)
        return
      }
      spherical.setFromVector3(offset.copy(camera.position).sub(orbit.target))
      const next = orbitFromKey(spherical, event.key)
      if (!next) return
      event.preventDefault()
      spherical.set(next.radius, next.phi, next.theta)
      camera.position.setFromSpherical(spherical).add(orbit.target)
      orbit.update()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      orbit.removeEventListener('change', redraw)
      zoom.dispose()
      orbit.dispose()
      controls.current = null
    }
  }, [camera, canvas, invalidate, smooth])

  useEffect(() => {
    if (recenter > 0) controls.current?.reset()
  }, [recenter])

  // Le pas est borné : pas de saut au retour d'un onglet caché.
  useFrame((_, delta) => controls.current?.update(Math.min(delta, 0.1)))

  return null
}
