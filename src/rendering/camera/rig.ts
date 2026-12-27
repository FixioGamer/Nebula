import {
  Euler,
  Quaternion,
  Raycaster,
  Spherical,
  Vector2,
  Vector3,
  type PerspectiveCamera,
} from 'three'
import { advanceFlyover, flyoverView } from './flyover.ts'
import { watchPad, type PadInput } from './gamepad.ts'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createContinuousZoom } from './continuousZoom.ts'
import {
  easeVelocity,
  flightDirection,
  flyStep,
  isFlightKey,
  type Vec3,
} from './flight.ts'
import { verticalFov } from './fov.ts'
import { orbitFromKey, zoomFromKey } from './orbit.ts'
import type { Selectable } from './pick.ts'
import { createSelection } from './selection.ts'
import { hitSphere, planTravel } from './travel.ts'
import { approachHeight, type ZoomRange } from './zoom.ts'
import type { CameraPreferences } from '../../config/index.ts'

/** Part de l'élan d'orbite absorbée par seconde. */
const ORBIT_BRAKE = 5
/** Radians par point de souris, en vol. */
const LOOK = 0.0035
const PITCH_LIMIT = Math.PI / 2 - 0.02

interface Options extends ZoomRange {
  readonly smooth: boolean
  /** Appelé quand une image doit être redessinée. */
  readonly onChange?: () => void
  /** Objets sélectionnables de la scène. */
  readonly objects?: readonly Selectable[]
  readonly onSelect?: (id: string | null) => void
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
  let local = false
  let sensitivity = 1
  let chosenFov = camera.fov
  const onChange = () => options.onChange?.()

  const orbit = new OrbitControls(camera, element)
  orbit.enablePan = false
  orbit.enableDamping = options.smooth
  orbit.saveState()
  orbit.addEventListener('change', onChange)
  const zoom = createContinuousZoom(camera, orbit, element, {
    ...options,
    sensitivity: () => sensitivity,
    active: () => !flying && !travel,
  })

  let travel: {
    plan: ReturnType<typeof planTravel>
    arrival: { orientation: Quaternion; complete: () => void } | undefined
    start: Quaternion
    elapsed: number
  } | null = null

  const pressed = new Set<string>()
  let boost = false
  /** Vitesse de vol, dans le repère de la caméra. */
  let velocity: Vec3 = [0, 0, 0]
  const flightBasis = new Quaternion()
  const look = new Euler(0, 0, 0, 'YXZ')
  const offset = new Vector3()
  const spherical = new Spherical()
  const initialNear = camera.near
  const homePosition = camera.position.clone()
  const homeOrientation = camera.quaternion.clone()

  const altitude = () => camera.position.length() - options.surfaceRadius
  const fitNear = () => {
    camera.near = Math.min(initialNear, altitude() * 0.3)
    camera.updateProjectionMatrix()
  }

  /** Place la caméra à la fraction `t` du voyage en cours. */
  const follow = (t: number) => {
    if (!travel) return
    const view = travel.plan.at(t)
    spherical.set(options.surfaceRadius + view.altitude, view.phi, view.theta)
    camera.position.setFromSpherical(spherical)
    camera.lookAt(0, 0, 0)
    // Si l'on regardait ailleurs, on se tourne vers l'objet en chemin.
    const target = camera.quaternion.clone()
    camera.quaternion.slerpQuaternions(travel.start, target, Math.min(1, t * 2))
    if (travel.arrival) {
      const blend = Math.max(0, Math.min(1, (t - 0.35) / 0.65))
      camera.quaternion.slerp(travel.arrival.orientation, blend * blend * (3 - 2 * blend))
    }
    fitNear()
    onChange()
  }

  /** Arrivée, ou interruption par la personne : l'orbite reprend d'ici. */
  const stopTravel = () => {
    if (!travel) return
    travel = null
    orbit.enabled = !flying
    orbit.update()
    zoom.sync()
    onChange()
  }

  /** Voyage jusqu'au-dessus de la direction donnée (depuis le centre). */
  const finishTravel = () => {
    const arrival = travel?.arrival
    if (!arrival) return stopTravel()
    travel = null
    zoom.sync()
    setFlying(true)
    arrival.complete()
    onChange()
  }
  const travelTo = (
    direction: Vector3,
    height: number,
    arrival?: { orientation: Quaternion; complete: () => void },
  ) => {
    stopTravel()
    setFlying(false)
    // Solde l'élan d'un glissement précédent.
    orbit.enableDamping = false
    orbit.update()
    orbit.enableDamping = options.smooth
    spherical.setFromVector3(camera.position)
    const from = { phi: spherical.phi, theta: spherical.theta, altitude: altitude() }
    spherical.setFromVector3(direction)
    const to = {
      phi: spherical.phi,
      theta: spherical.theta,
      altitude: Math.min(options.maxAltitude, Math.max(options.minAltitude, height)),
    }
    travel = {
      arrival,
      plan: planTravel(from, to, options.surfaceRadius),
      start: camera.quaternion.clone(),
      elapsed: 0,
    }
    orbit.enabled = false
    // Moins d'animations demandé : on arrive directement.
    if (options.smooth) return onChange()
    follow(1)
    finishTravel()
  }

  const raycaster = new Raycaster()
  const pointer = new Vector2()
  const onDoubleClick = (event: MouseEvent) => {
    if (flying) return
    const box = element.getBoundingClientRect()
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    )
    raycaster.setFromCamera(pointer, camera)
    const hit = hitSphere(
      raycaster.ray.origin.toArray(),
      raycaster.ray.direction.toArray(),
      options.surfaceRadius,
    )
    if (!hit) return
    // De près, chaque double-clic divise encore la hauteur.
    const height = approachHeight(altitude(), options)
    travelTo(new Vector3(...hit), height)
  }

  /** L'angle dépend du choix et de la forme de la fenêtre, qui peut changer. */
  const fitFov = () => {
    const fov = verticalFov(chosenFov, camera.aspect)
    if (Math.abs(fov - camera.fov) < 0.01) return
    camera.fov = fov
    camera.updateProjectionMatrix()
    onChange()
  }

  const setFlying = (next: boolean) => {
    if (next === flying) return
    stopTravel()
    flying = next
    local = false
    pressed.clear()
    velocity = [0, 0, 0]
    orbit.enabled = !flying
    if (flying) {
      flightBasis.copy(camera.quaternion)
      look.set(0, 0, 0)
    } else {
      // En orbite, on regarde de nouveau l'objet, depuis là où l'on est.
      orbit.update()
      zoom.sync()
    }
    onChange()
  }

  const selection = createSelection(camera, element, {
    objects: options.objects ?? [],
    onSelect: (id) => options.onSelect?.(id),
    onChange,
  })

  const onKeyDown = (event: KeyboardEvent) => {
    // Ctrl et + reste le zoom de la page.
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (!isForScene(event.target)) return
    if (selection.handleKey(event.key)) return event.preventDefault()
    stopTravel()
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
    velocity = [0, 0, 0]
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
    look.y += (event.clientX - drag.x) * LOOK * sensitivity
    look.x += (event.clientY - drag.y) * LOOK * sensitivity
    look.x = Math.min(PITCH_LIMIT, Math.max(-PITCH_LIMIT, look.x))
    drag = { id: drag.id, x: event.clientX, y: event.clientY }
    camera.quaternion.setFromEuler(look).premultiply(flightBasis)
    onChange()
  }
  const onPointerEnd = () => (drag = null)

  window.addEventListener('keydown', onKeyDown)
  // En capture : le voyage s'arrête avant que l'orbite et le zoom réagissent.
  element.addEventListener('wheel', stopTravel, { capture: true, passive: true })
  element.addEventListener('pointerdown', stopTravel, { capture: true })
  element.addEventListener('dblclick', onDoubleClick)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', release)
  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerup', onPointerEnd)
  element.addEventListener('pointercancel', onPointerEnd)

  let pad: PadInput | null = null
  const stopPad = watchPad((next) => {
    if (next?.choose && !pad?.choose) selection.handleKey('Enter')
    if (next?.cancel && !pad?.cancel) selection.handleKey('Escape')
    pad = next
    onChange()
  })
  const steer = (input: PadInput, dt: number) => {
    const { x, y, turn, pitch, lift } = input
    if (!(x || y || turn || pitch || lift)) return
    stopTravel()
    const rate = Math.min(0.1, dt) * sensitivity
    if (flying) {
      look.y -= turn * rate * 1.6
      look.x = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, look.x - pitch * rate * 1.6))
      camera.quaternion.setFromEuler(look).premultiply(flightBasis)
    } else {
      if (lift) zoom.zoomBy(Math.exp(-lift * rate * 2))
      if (x || y || turn || pitch) {
        spherical.setFromVector3(camera.position)
        const speed = rate * Math.min(1, altitude() / options.surfaceRadius)
        spherical.theta -= (turn + x) * speed
        spherical.phi = Math.min(
          Math.PI - 0.001,
          Math.max(0.001, spherical.phi + (pitch + y) * speed),
        )
        camera.position.setFromSpherical(spherical)
        orbit.update()
      }
    }
  }
  const step = (seconds: number) => {
    if (pad) steer(pad, seconds)
    fitFov()
    if (travel) {
      travel.elapsed += seconds
      const t = travel.elapsed / travel.plan.seconds
      follow(Math.min(1, t))
      if (t >= 1) finishTravel()
      return
    }
    if (!flying) {
      zoom.update(seconds)
      if (!options.smooth) return
      // Même inertie à 60 ou 180 images par seconde.
      orbit.dampingFactor = 1 - Math.exp(-ORBIT_BRAKE * seconds)
      orbit.update()
      return
    }
    let wanted: Vec3 = flightDirection(pressed) ?? [0, 0, 0]
    if (pad) {
      offset.set(...wanted)
      offset.x += pad.x
      offset.y += pad.lift
      offset.z += pad.y
      wanted = offset.clampLength(0, 1).toArray()
    }
    const fast = boost || !!pad?.boost
    velocity = options.smooth ? easeVelocity(velocity, wanted, seconds) : wanted
    if (Math.hypot(...velocity) === 0) return
    if (local) {
      advanceFlyover(
        camera.position,
        flightBasis,
        look.y,
        velocity,
        seconds,
        fast,
        options,
      )
      camera.quaternion.setFromEuler(look).premultiply(flightBasis)
      fitNear()
      onChange()
      return
    }
    offset.set(...velocity).applyQuaternion(camera.quaternion)
    const next = flyStep(
      camera.position.toArray(),
      offset.toArray(),
      seconds,
      fast,
      options,
    )
    camera.position.set(...next)
    fitNear()
    onChange()
  }

  return {
    setFlying,
    flyover(height: number, complete: () => void) {
      const { up, basis } = flyoverView(camera.position)
      const pitch = -0.21
      const orientation = basis
        .clone()
        .multiply(new Quaternion().setFromEuler(new Euler(pitch, 0, 0)))
      travelTo(up, height, {
        orientation,
        complete: () => {
          local = true
          flightBasis.copy(flyoverView(camera.position).basis)
          look.set(pitch, 0, 0)
          camera.quaternion.setFromEuler(look).premultiply(flightBasis)
          complete()
        },
      })
    },
    horizon(
      up: Vector3,
      orientation: Quaternion,
      complete: () => void,
      height = options.minAltitude,
    ) {
      travelTo(up, height, { orientation, complete })
    },
    setPreferences(preferences: CameraPreferences) {
      sensitivity = preferences.sensitivity
      chosenFov = preferences.fieldOfView
      zoom.sync()
      fitFov()
    },
    /** Voyage vers ce qui se trouve sous la caméra, à la hauteur d'observation. */
    approach() {
      travelTo(camera.position.clone(), approachHeight(altitude(), options))
    },
    select: selection.select,
    /** Pose la caméra à un endroit donné, en orbite, tournée vers l'objet. */
    place(position: Vec3) {
      stopTravel()
      setFlying(false)
      // Solde l'élan d'un glissement précédent.
      orbit.enableDamping = false
      orbit.update()
      camera.position.set(...position)
      fitNear()
      orbit.update()
      orbit.enableDamping = options.smooth
      zoom.sync()
      onChange()
    },
    /** À appeler à chaque image, avec le temps écoulé. */
    update(seconds: number) {
      step(seconds)
      selection.update()
    },
    /** Retour à la vue de départ, en orbite. */
    reset() {
      stopTravel()
      setFlying(false)
      orbit.reset()
      zoom.reset()
      // Évite les écarts numériques après les conversions sphériques du vol.
      camera.position.copy(homePosition)
      camera.quaternion.copy(homeOrientation)
      fitNear()
      onChange()
    },
    dispose() {
      stopPad()
      window.removeEventListener('keydown', onKeyDown)
      element.removeEventListener('wheel', stopTravel, { capture: true })
      element.removeEventListener('pointerdown', stopTravel, { capture: true })
      element.removeEventListener('dblclick', onDoubleClick)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', release)
      element.removeEventListener('pointerdown', onPointerDown)
      element.removeEventListener('pointermove', onPointerMove)
      element.removeEventListener('pointerup', onPointerEnd)
      element.removeEventListener('pointercancel', onPointerEnd)
      orbit.removeEventListener('change', onChange)
      selection.dispose()
      zoom.dispose()
      orbit.dispose()
    },
  }
}

export type CameraRig = ReturnType<typeof createCameraRig>
