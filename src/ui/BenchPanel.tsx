import { useState, type ReactNode } from 'react'
import {
  budgetMet,
  TONE_MAPPINGS,
  type PerformanceBudget,
  type ToneMappingId,
} from '../config/index.ts'

export type BenchReport =
  | { readonly status: 'loading' }
  | { readonly status: 'failed' }
  | { readonly status: 'lost' }
  | {
      readonly status: 'ready'
      readonly backend: string
      readonly resolution: string
      readonly frameRate: number
      /** Exposition appliquée, en crans. */
      readonly stops: number
      /** Millisecondes de carte graphique par image, ou null. */
      readonly gpuTime: number | null
    }

interface Props {
  /** Avancement du calcul des textures, ou null une fois terminé. */
  readonly preparation: number | 'failed' | null
  readonly report: BenchReport
  readonly card: string
  /** Budget du niveau de qualité choisi. */
  readonly budget: PerformanceBudget
  readonly toneMapping: ToneMappingId
  readonly steps: number
  readonly shadows: boolean
  readonly onShadows: (shadows: boolean) => void
  readonly bloom: boolean
  readonly onBloom: (bloom: boolean) => void
  readonly adaptive: boolean
  readonly onAdaptive: (adaptive: boolean) => void
  readonly flying: boolean
  readonly onFlying: (flying: boolean) => void
  readonly onApproach: () => void
  readonly automatic: boolean
  readonly compensation: number
  readonly onToneMapping: (toneMapping: ToneMappingId) => void
  readonly onSteps: (steps: number) => void
  readonly onAutomatic: (automatic: boolean) => void
  readonly onCompensation: (compensation: number) => void
  readonly onRestart: () => void
  readonly onBack: () => void
  readonly onOpenHelp: () => void
  readonly photoMode: boolean
  readonly onPhotoMode: () => void
  /** Panneau de comparaison, ouvert par le bouton « Comparer ». */
  readonly compare?: ReactNode
  /** Fiche de l'objet sélectionné. */
  readonly selection?: ReactNode
}

const msFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

const stopsFormat = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
})

const LABELS: Record<ToneMappingId, string> = {
  agx: 'Doux (AgX)',
  aces: 'Contrasté (ACES)',
  neutral: 'Fidèle (neutre)',
}

export function BenchPanel(props: Props) {
  const [comparing, setComparing] = useState(false)
  const { preparation, report, card, toneMapping, steps, automatic, compensation } = props

  return (
    <main className="hud" hidden={props.photoMode}>
      <div className="actions">
        <button type="button" className="secondary" onClick={props.onBack}>
          Retour à l’accueil
        </button>
        <button type="button" className="secondary" onClick={props.onOpenHelp}>
          Commandes
        </button>
        <button
          type="button"
          className="secondary"
          aria-expanded={comparing}
          onClick={() => setComparing(!comparing)}
        >
          Comparer
        </button>
        {report.status === 'ready' && (
          <button
            id="open-photo-mode"
            type="button"
            className="secondary"
            onClick={props.onPhotoMode}
          >
            Mode photo
          </button>
        )}
      </div>

      {/* Masqué plutôt que retiré : la photo choisie reste en place. */}
      <div hidden={!comparing}>{props.compare}</div>

      {props.selection}

      <div className="hud-bottom">
        <section className="readout" aria-label="Mesures">
          <h1>Banc d’essai</h1>
          {preparation === 'failed' && (
            <p role="alert">La planète n’a pas pu être calculée. Rechargez la page.</p>
          )}
          {typeof preparation === 'number' && (
            <p role="status">Calcul de la planète : {Math.round(preparation * 100)} %</p>
          )}
          {preparation === null && report.status === 'loading' && (
            <p role="status">Démarrage du moteur…</p>
          )}
          {report.status === 'failed' && (
            <p role="alert">Ce moteur ne démarre pas sur ce navigateur.</p>
          )}
          {report.status === 'lost' && (
            <div role="alert">
              <p>La carte graphique a été réinitialisée.</p>
              <button type="button" onClick={props.onRestart}>
                Relancer le rendu
              </button>
            </div>
          )}
          {preparation === null && report.status === 'ready' && (
            <dl>
              <dt>Images par seconde</dt>
              <dd>{report.frameRate}</dd>
              <dt>Budget</dt>
              <dd>
                {props.budget.framesPerSecond} images/s, {props.budget.gpuMs} ms :{' '}
                {budgetMet(props.budget, report.frameRate, report.gpuTime)
                  ? 'tenu'
                  : 'dépassé'}
              </dd>
              <dt>Temps carte graphique</dt>
              <dd>
                {report.gpuTime === null
                  ? 'non mesurable ici'
                  : `${msFormat.format(report.gpuTime)} ms par image`}
              </dd>
              <dt>Exposition</dt>
              <dd>{stopsFormat.format(report.stops)} cran</dd>
              <dt>Technique</dt>
              <dd>{report.backend}</dd>
              <dt>Résolution</dt>
              <dd>{report.resolution}</dd>
              <dt>Carte graphique</dt>
              <dd>{card}</dd>
            </dl>
          )}
          <p className="muted">
            Planète d’essai, pas encore un monde simulé.{' '}
            {props.flying
              ? 'Vol : ZQSD ou flèches, Espace et C, Maj pour accélérer, glisser pour regarder.'
              : 'Glisser pour tourner, molette pour zoomer, double-clic sur un lieu pour y aller, clic (ou Entrée) pour sélectionner.'}
          </p>
        </section>

        {/* La comparaison prend la place des réglages : rien ne se chevauche. */}
        <section className="readout" aria-label="Réglages du rendu" hidden={comparing}>
          <label htmlFor="steps">Finesse de l’atmosphère</label>
          <select
            id="steps"
            value={steps}
            onChange={(event) => props.onSteps(Number(event.target.value))}
          >
            <option value={16}>Rapide</option>
            <option value={32}>Fine</option>
            <option value={64}>Très fine</option>
          </select>
          <label htmlFor="tone">Rendu des couleurs</label>
          <select
            id="tone"
            value={toneMapping}
            onChange={(event) => {
              const next = TONE_MAPPINGS.find((id) => id === event.target.value)
              if (next) props.onToneMapping(next)
            }}
          >
            {TONE_MAPPINGS.map((id) => (
              <option key={id} value={id}>
                {LABELS[id]}
              </option>
            ))}
          </select>
          <label className="check">
            <input
              type="checkbox"
              checked={props.shadows}
              onChange={(event) => props.onShadows(event.target.checked)}
            />
            Ombres
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={props.bloom}
              onChange={(event) => props.onBloom(event.target.checked)}
            />
            Éclat lumineux
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={props.adaptive}
              onChange={(event) => props.onAdaptive(event.target.checked)}
            />
            Résolution automatique
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={props.flying}
              onChange={(event) => {
                // Le focus quitte la case : Espace doit servir au vol.
                event.target.blur()
                props.onFlying(event.target.checked)
              }}
            />
            Vol libre
          </label>
          <button type="button" className="secondary" onClick={props.onApproach}>
            Approcher la planète
          </button>
          <label className="check">
            <input
              type="checkbox"
              checked={automatic}
              onChange={(event) => props.onAutomatic(event.target.checked)}
            />
            Exposition automatique
          </label>
          <label htmlFor="exposure">Correction de l’exposition</label>
          <input
            id="exposure"
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={compensation}
            onChange={(event) => props.onCompensation(Number(event.target.value))}
          />
        </section>
      </div>
    </main>
  )
}
