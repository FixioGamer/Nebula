import { QUALITY_LEVELS, SENSITIVITY, type QualityLevel } from '../config/index.ts'
import { Panel } from './Panel.tsx'
import { Window } from './Window.tsx'

const LABELS: Record<QualityLevel, string> = {
  low: 'Faible',
  medium: 'Moyenne',
  high: 'Élevée',
  ultra: 'Ultra',
}

interface Props {
  readonly quality: QualityLevel
  readonly version: string
  readonly saveFailed: boolean
  readonly onQualityChange: (quality: QualityLevel) => void
  readonly sensitivity: number
  readonly onSensitivityChange: (sensitivity: number) => void
  readonly onClose: () => void
}

export function SettingsWindow({
  quality,
  version,
  saveFailed,
  onQualityChange,
  sensitivity,
  onSensitivityChange,
  onClose,
}: Props) {
  return (
    <Window title="Paramètres" onClose={onClose}>
      <Panel title="Graphismes" open>
        <fieldset>
          <legend>Qualité graphique</legend>
          {QUALITY_LEVELS.map((level) => (
            <label key={level}>
              <input
                type="radio"
                name="quality"
                checked={quality === level}
                onChange={() => onQualityChange(level)}
              />
              {LABELS[level]}
            </label>
          ))}
        </fieldset>
        {saveFailed && (
          <p role="alert" className="error">
            Ce choix n’a pas pu être enregistré. Il sera perdu à la fermeture.
          </p>
        )}
      </Panel>
      <Panel title="Caméra">
        <label htmlFor="sensitivity">
          Sensibilité de la souris : {Math.round(sensitivity * 100)} %
        </label>
        <input
          id="sensitivity"
          type="range"
          min={SENSITIVITY.min}
          max={SENSITIVITY.max}
          step={SENSITIVITY.step}
          value={sensitivity}
          onChange={(event) => onSensitivityChange(Number(event.target.value))}
        />
      </Panel>
      <Panel title="À propos">
        <p>Version {version}</p>
      </Panel>
    </Window>
  )
}
