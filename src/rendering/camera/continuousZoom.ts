import type { PerspectiveCamera } from 'three'
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
  clampAltitude,
  easeAltitude,
  wheelFactor,
  zoomAltitude,
  type ZoomRange,
} from './zoom.ts'

interface Options extends ZoomRange {
  /** Glissement progressif ; sinon le zoom est immédiat. */
  readonly smooth: boolean
  /** Appelé quand une image doit être redessinée. */
  readonly onChange?: () => void
  /** Faux quand un autre mode pilote la caméra. */
  readonly active: () => boolean
  /** Multiplie la vitesse de rotation à la souris. */
  readonly sensitivity: () => number
}

/**
 * Remplace le zoom d'OrbitControls (molette et pincement) autour d'une cible à
 * l'origine, et adapte à l'altitude la vitesse de rotation et le plan proche.
 */
export function createContinuousZoom(
  camera: PerspectiveCamera,
  controls: OrbitControls,
  element: HTMLElement,
  options: Options,
) {
  controls.enableZoom = false
  const altitudeNow = () => camera.position.length() - options.surfaceRadius
  const initialNear = camera.near
  const start = altitudeNow()
  let target = clampAltitude(start, options)
  /** Doigts posés, pour le pincement. */
  const touches = new Map<number, { x: number; y: number }>()
  let spread = 0

  const apply = (altitude: number) => {
    camera.position.setLength(options.surfaceRadius + altitude)
    camera.near = Math.min(initialNear, altitude * 0.3)
    camera.updateProjectionMatrix()
    // Près de la surface, le même geste doit parcourir moins de terrain.
    controls.rotateSpeed =
      Math.min(1, altitude / (options.surfaceRadius * 2)) * options.sensitivity()
  }

  const zoomBy = (factor: number) => {
    if (!options.active()) return
    target = zoomAltitude(target, factor, options)
    if (!options.smooth) apply(target)
    options.onChange?.()
  }

  const onWheel = (event: WheelEvent) => {
    event.preventDefault()
    zoomBy(wheelFactor(event.deltaY, event.deltaMode))
  }
  const distance = () => {
    const [a, b] = [...touches.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
    spread = distance()
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!touches.has(event.pointerId)) return
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const next = distance()
    if (spread > 0 && next > 0) zoomBy(spread / next)
    spread = next
  }
  const onPointerEnd = (event: PointerEvent) => {
    touches.delete(event.pointerId)
    spread = distance()
  }

  element.addEventListener('wheel', onWheel, { passive: false })
  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerup', onPointerEnd)
  element.addEventListener('pointercancel', onPointerEnd)
  apply(altitudeNow())

  return {
    zoomBy,
    /** Repart de la position actuelle de la caméra, ramenée dans les limites. */
    sync() {
      target = clampAltitude(altitudeNow(), options)
      apply(target)
    },
    /** À appeler à chaque image, avec le temps écoulé. */
    update(seconds: number) {
      const altitude = altitudeNow()
      if (Math.abs(altitude / target - 1) < 1e-6) return
      apply(options.smooth ? easeAltitude(altitude, target, seconds) : target)
      options.onChange?.()
    },
    reset() {
      target = start
      apply(start)
      options.onChange?.()
    },
    dispose() {
      element.removeEventListener('wheel', onWheel)
      element.removeEventListener('pointerdown', onPointerDown)
      element.removeEventListener('pointermove', onPointerMove)
      element.removeEventListener('pointerup', onPointerEnd)
      element.removeEventListener('pointercancel', onPointerEnd)
    },
  }
}
