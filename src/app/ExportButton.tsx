import { useState, useRef, useEffect } from 'react'
export function ExportButton({
  capture,
  name,
}: {
  capture: (progress: (part: number) => void) => Promise<Blob> | undefined
  name: string
}) {
  const [part, setPart] = useState(-1)
  const [preview, setPreview] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview)
    return undefined
  }, [preview])
  const busy = part >= 0
  const active = useRef(false)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  async function save() {
    if (busy) return
    modal.current?.showModal()
    setPart(0)
    try {
      const blob = await capture(setPart)
      if (!active.current) return
      if (!blob) throw new Error('Rendu indisponible')
      const link = document.createElement('a')
      link.download = 'nebula-' + name + '-8k.png'
      const url = URL.createObjectURL(blob)
      link.href = url
      link.click()
      setPreview(url)
      setPart(-1)
    } catch {
      if (active.current) setPart(-2)
    } finally {
      modal.current?.close()
    }
  }
  return (
    <>
      <dialog
        ref={modal}
        onCancel={(event) => event.preventDefault()}
        aria-label="Export 8K"
      >
        <span role="status">
          {part === 4 ? 'Encodage PNG…' : 'Rendu 8K · ' + part + '/4'}
        </span>
      </dialog>
      <button
        disabled={busy}
        onClick={() => void save()}
        title="Export PNG sans interface · 7 680 × 4 320 · cadre 16:9"
      >
        {busy
          ? part === 4
            ? 'Encodage PNG…'
            : 'Rendu ' + part + '/4'
          : part === -2
            ? 'Échec 8K · Réessayer'
            : 'PNG 8K'}
      </button>
      {preview && (
        <a href={preview} target="_blank" rel="noopener noreferrer">
          Ouvrir le PNG
        </a>
      )}
    </>
  )
}
