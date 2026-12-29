import { useEffect, useState } from 'react'
import { VIEWPOINTS, type ToneMappingId, type Viewpoint } from '../config/index.ts'

interface Props {
  readonly view: Viewpoint | null
  readonly onView: (view: Viewpoint | null) => void
  readonly onGrade: (tone: ToneMappingId) => void
  readonly onCapture: () => void
  readonly captureFailed: boolean
}

/** Juger le rendu : vues fixes, capture, et photo de référence à côté. */
export function ComparePanel({ view, onView, onGrade, onCapture, captureFailed }: Props) {
  const [photo, setPhoto] = useState<string | null>(null)

  // Libère l'image précédente, et la dernière en quittant.
  useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo)
  }, [photo])

  return (
    <section className="readout compare" aria-label="Comparaison">
      <label htmlFor="view">Vue</label>
      <select
        id="view"
        value={view?.id ?? ''}
        onChange={(event) =>
          onView(VIEWPOINTS.find((item) => item.id === event.target.value) ?? null)
        }
      >
        <option value="">Libre (la planète tourne)</option>
        {VIEWPOINTS.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
      {view && <p>À juger : {view.checks}</p>}
      <fieldset className="grades">
        <legend>Test de réalisme</legend>
        <p>
          Choisis A, B ou C pour comparer les couleurs à exposition fixe, sur la même vue.
          Note la lettre et ce qui te semble artificiel.
        </p>
        {(['aces', 'agx', 'neutral'] as const).map((tone, i) => (
          <button
            type="button"
            className="secondary"
            key={tone}
            onClick={() => {
              onView(view ?? VIEWPOINTS[0]!)
              onGrade(tone)
            }}
          >
            {['A', 'B', 'C'][i]}
          </button>
        ))}
      </fieldset>
      <button type="button" className="secondary" onClick={onCapture}>
        Enregistrer une capture
      </button>
      {captureFailed && <p role="alert">La capture a échoué.</p>}
      <label htmlFor="photo">Photo de référence (reste sur cet ordinateur)</label>
      <input
        id="photo"
        type="file"
        accept="image/*"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) setPhoto(URL.createObjectURL(file))
        }}
      />
      {photo && <img src={photo} alt="Photo de référence choisie" />}
    </section>
  )
}
