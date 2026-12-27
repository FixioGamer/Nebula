type Pad = Pick<Gamepad, 'mapping' | 'axes' | 'buttons' | 'connected'>
function axis(value = 0) {
  const strength = Math.min(1, Math.max(0, (Math.abs(value) - 0.16) / 0.84))
  return Math.sign(value) * strength ** 2
}
export function readPad(pad: Pad) {
  const [x, y, turn, pitch] = [0, 1, 2, 3].map((i) => axis(pad.axes[i])) as [
    number,
    number,
    number,
    number,
  ]
  const value = (i: number) => pad.buttons[i]?.value ?? 0
  return {
    x,
    y,
    turn,
    pitch,
    lift: axis(value(7) - value(6)),
    boost: value(5) > 0.5,
    choose: value(0) > 0.5,
    cancel: value(1) > 0.5,
  }
}
export type PadInput = ReturnType<typeof readPad>

/** Le rendu à la demande doit aussi pouvoir démarrer sur un mouvement de stick. */
export function watchPad(change: (input: PadInput | null) => void) {
  let frame = 0
  let active = false
  function read() {
    frame = 0
    let pads: (Gamepad | null)[]
    try {
      pads = navigator.getGamepads?.() ?? []
    } catch {
      pads = []
    }
    const pad = pads.find((p) => p?.connected && p.mapping === 'standard')
    const next =
      pad &&
      !document.hidden &&
      document.hasFocus() &&
      !document.querySelector('dialog[open]')
        ? readPad(pad)
        : null
    if (next && Object.values(next).some(Boolean)) {
      active = true
      change(next)
    } else if (active) {
      active = false
      change(null)
    }
    if (pad) frame = requestAnimationFrame(read)
  }
  function start() {
    if (!frame) read()
  }
  window.addEventListener('gamepadconnected', start)
  start()
  return () => {
    window.removeEventListener('gamepadconnected', start)
    cancelAnimationFrame(frame)
  }
}
