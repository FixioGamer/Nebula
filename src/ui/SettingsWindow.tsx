import {
  FIELD_OF_VIEW,
  QUALITY_LEVELS,
  SENSITIVITY,
  type QualityLevel,
} from '../config/index.ts'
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
  readonly fieldOfView: number
  readonly onFieldOfViewChange: (fieldOfView: number) => void
  readonly onClose: () => void
}

export function SettingsWindow({
  quality,
  version,
  saveFailed,
  onQualityChange,
  sensitivity,
  onSensitivityChange,
  fieldOfView,
  onFieldOfViewChange,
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
        <label htmlFor="fov">Champ de vision : {fieldOfView}°</label>
        <input
          id="fov"
          type="range"
          min={FIELD_OF_VIEW.min}
          max={FIELD_OF_VIEW.max}
          step={FIELD_OF_VIEW.step}
          value={fieldOfView}
          onChange={(event) => onFieldOfViewChange(Number(event.target.value))}
        />
        <p className="muted">40° est proche de la vision. Plus large : on voit plus.</p>
      </Panel>
      <Panel title="À propos">
        <p>Version {version}</p>
      </Panel>
    </Window>
  )
}
