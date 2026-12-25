import { Euler, Spherical, Vector3, type PerspectiveCamera } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createContinuousZoom } from './continuousZoom.ts'
import { flightDirection, flyStep, isFlightKey } from './flight.ts'
import { orbitFromKey, zoomFromKey } from './orbit.ts'
import type { ZoomRange } from './zoom.ts'

/** Radians par point de souris, en vol. */
const LOOK = 0.0035
const PITCH_LIMIT = Math.PI / 2 - 0.02

interface Options extends ZoomRange {
  readonly smooth: boolean
  /** Appelé quand une image doit être redessinée. */
  readonly onChange?: () => void
}

/** Les touches ne vont à la caméra que si aucun contrôle n'a le focus. */
const isForScene = (target: EventTarget | null) =>
  target === document.body || target instanceof HTMLCanvasElement

/** La caméra d'une scène : orbite avec zoom continu, ou vol libre. */
export function createCameraRig(
  camera: PerspectiveCamera,
  element: HTMLElement,
  options: Options,
) {
  let flying = false
  const onChange = () => options.onChange?.()

  const orbit = new OrbitControls(camera, element)
  orbit.enablePan = false
  orbit.enableDamping = options.smooth
  orbit.saveState()
  orbit.addEventListener('change', onChange)
  const zoom = createContinuousZoom(camera, orbit, element, {
    ...options,
    active: () => !flying,
  })

  const pressed = new Set<string>()
  let boost = false
  const look = new Euler(0, 0, 0, 'YXZ')
  const offset = new Vector3()
  const spherical = new Spherical()
  const initialNear = camera.near

  const setFlying = (next: boolean) => {
    if (next === flying) return
    flying = next
    pressed.clear()
    orbit.enabled = !flying
    if (flying) {
      look.setFromQuaternion(camera.quaternion)
    } else {
      // En orbite, on regarde de nouveau l'objet, depuis là où l'on est.
      orbit.update()
      zoom.sync()
    }
    onChange()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    // Ctrl et + reste le zoom de la page.
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (!isForScene(event.target)) return
    if (flying) {
      boost = event.shiftKey
      if (!isFlightKey(event.code)) return
      event.preventDefault()
      pressed.add(event.code)
      onChange()
      return
    }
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
  const onKeyUp = (event: KeyboardEvent) => {
    boost = event.shiftKey
    pressed.delete(event.code)
  }
  // Une touche relâchée hors de la fenêtre ne serait jamais signalée.
  const release = () => {
    pressed.clear()
    boost = false
  }

  let drag: { id: number; x: number; y: number } | null = null
  const onPointerDown = (event: PointerEvent) => {
    if (!flying) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    element.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!flying || drag?.id !== event.pointerId) return
    look.y += (event.clientX - drag.x) * LOOK
    look.x += (event.clientY - drag.y) * LOOK
    look.x = Math.min(PITCH_LIMIT, Math.max(-PITCH_LIMIT, look.x))
    drag = { id: drag.id, x: event.clientX, y: event.clientY }
    camera.quaternion.setFromEuler(look)
    onChange()
  }
  const onPointerEnd = () => (drag = null)

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', release)
  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerup', onPointerEnd)
  element.addEventListener('pointercancel', onPointerEnd)

  return {
    setFlying,
    /** À appeler à chaque image, avec le temps écoulé. */
    update(seconds: number) {
      if (!flying) {
        zoom.update(seconds)
        if (options.smooth) orbit.update()
        return
      }
      const direction = flightDirection(pressed)
      if (!direction) return
      offset.set(...direction).applyQuaternion(camera.quaternion)
      const next = flyStep(
        camera.position.toArray(),
        offset.toArray(),
        seconds,
        boost,
        options,
      )
      camera.position.set(...next)
      const altitude = camera.position.length() - options.surfaceRadius
      camera.near = Math.min(initialNear, altitude * 0.3)
      camera.updateProjectionMatrix()
      onChange()
    },
    /** Retour à la vue de départ, en orbite. */
    reset() {
      setFlying(false)
      orbit.reset()
      zoom.reset()
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', release)
      element.removeEventListener('pointerdown', onPointerDown)
      element.removeEventListener('pointermove', onPointerMove)
      element.removeEventListener('pointerup', onPointerEnd)
      element.removeEventListener('pointercancel', onPointerEnd)
      orbit.removeEventListener('change', onChange)
      zoom.dispose()
      orbit.dispose()
    },
  }
}

export type CameraRig = ReturnType<typeof createCameraRig>
