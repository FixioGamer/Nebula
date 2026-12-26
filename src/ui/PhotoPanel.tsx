import { useEffect, useRef } from 'react'

interface Props {
  readonly capturing: boolean
  readonly failed: boolean
  readonly onCapture: () => void
  readonly onClose: () => void
}

/** Le cadrage reste libre ; seul le petit panneau photo recouvre la scène. */
export function PhotoPanel({ capturing, failed, onCapture, onClose }: Props) {
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => close.current?.focus(), [])

  return (
    <main className="hud photo-hud" aria-label="Mode photo">
      <div className="photo-controls">
        <p>Mode photo · planète en pause</p>
        <div className="actions">
          <button type="button" className="secondary" ref={close} onClick={onClose}>
            Quitter le mode photo (Échap)
          </button>
          <button type="button" onClick={onCapture} disabled={capturing}>
            {capturing ? 'Capture en cours…' : 'Capturer en PNG'}
          </button>
        </div>
        {failed && <p role="alert">La capture a échoué. Réessayez.</p>}
      </div>
    </main>
  )
}
