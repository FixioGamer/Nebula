import { Raycaster, Vector2, Vector3, type PerspectiveCamera } from 'three'
import { isClick, pickObject, type Selectable } from './pick.ts'

/** Rayon de tolérance autour d'un petit objet, en points d'écran. */
const TOLERANCE = 14
const SMALLEST_MARKER = 30

interface Options {
  readonly objects: readonly Selectable[]
  readonly onSelect: (id: string | null) => void
  readonly onChange: () => void
}

/** Sélection à la souris ou au doigt, et le cercle qui entoure l'objet choisi. */
export function createSelection(
  camera: PerspectiveCamera,
  element: HTMLElement,
  options: Options,
) {
  let selected: Selectable | null = null
  const marker = document.createElement('div')
  marker.className = 'selection-marker'
  marker.hidden = true
  element.parentElement?.append(marker)

  const raycaster = new Raycaster()
  const pointer = new Vector2()
  const position = new Vector3()
  const forward = new Vector3()

  const halfTan = () => Math.tan((camera.fov * Math.PI) / 360)

  /** Replace le cercle : la caméra ou la fenêtre ont pu changer. */
  const update = () => {
    marker.hidden = true
    if (!selected) return
    camera.updateMatrixWorld()
    position.set(...selected.center)
    if (selected.distant) {
      if (
        pickObject(camera.position.toArray(), selected.center, options.objects, 0) !==
        selected
      )
        return
      position.add(camera.position)
    }
    const distance = position.distanceTo(camera.position)
    camera.getWorldDirection(forward)
    // Derrière la caméra, la projection serait trompeuse.
    if (forward.dot(position.clone().sub(camera.position)) <= 0) return
    position.project(camera)
    const { clientWidth: width, clientHeight: height } = element
    const angle = Math.asin(Math.min(0.999, selected.radius / distance))
    const size = Math.max(SMALLEST_MARKER, (Math.tan(angle) / halfTan()) * height + 14)
    // Vu de tout près, le cercle n'entourerait plus rien.
    if (size > Math.hypot(width, height)) return
    marker.hidden = false
    marker.style.width = marker.style.height = `${size}px`
    marker.style.left = `${element.offsetLeft + ((position.x + 1) / 2) * width}px`
    marker.style.top = `${element.offsetTop + ((1 - position.y) / 2) * height}px`
  }

  const select = (id: string | null) => {
    selected = options.objects.find((object) => object.id === id) ?? null
    update()
    options.onChange()
  }

  /** Choix de la personne : la scène le signale à l'interface. */
  const choose = (id: string | null) => {
    if (id === (selected?.id ?? null)) return
    select(id)
    options.onSelect(id)
  }

  const pickAt = (event: PointerEvent) => {
    const box = element.getBoundingClientRect()
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    )
    camera.updateMatrixWorld()
    raycaster.setFromCamera(pointer, camera)
    const tolerance = Math.atan((TOLERANCE / box.height) * 2 * halfTan())
    return pickObject(
      raycaster.ray.origin.toArray(),
      raycaster.ray.direction.toArray(),
      options.objects,
      tolerance,
    )
  }

  let press: { id: number; x: number; y: number } | null = null
  const onPointerDown = (event: PointerEvent) => {
    // Un second doigt, c'est un pincement et non un clic.
    press =
      press || event.button !== 0
        ? null
        : { id: event.pointerId, x: event.clientX, y: event.clientY }
  }
  const onPointerUp = (event: PointerEvent) => {
    const start = press
    press = null
    if (start?.id !== event.pointerId) return
    if (!isClick(start, { x: event.clientX, y: event.clientY })) return
    choose(pickAt(event)?.id ?? null)
  }
  const onPointerCancel = () => (press = null)

  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointerup', onPointerUp)
  element.addEventListener('pointercancel', onPointerCancel)

  return {
    select,
    update,
    /** Au clavier : Entrée passe à l'objet suivant, Échap annule. */
    handleKey(key: string) {
      const { objects } = options
      if (key === 'Escape') {
        choose(null)
        return true
      }
      if (key !== 'Enter' || objects.length === 0) return false
      const index = selected ? objects.indexOf(selected) : -1
      choose(objects[(index + 1) % objects.length]!.id)
      return true
    },
    dispose() {
      element.removeEventListener('pointerdown', onPointerDown)
      element.removeEventListener('pointerup', onPointerUp)
      element.removeEventListener('pointercancel', onPointerCancel)
      marker.remove()
    },
  }
}
