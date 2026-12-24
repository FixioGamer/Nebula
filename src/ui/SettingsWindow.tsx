import { QUALITY_LEVELS, type QualityLevel } from '../config/index.ts'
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
  readonly onClose: () => void
}

export function SettingsWindow({
  quality,
  version,
  saveFailed,
  onQualityChange,
  onClose,
}: Props) {
  return (
    <Window title="Paramètres" onClose={onClose}>
      <Panel title="Graphismes" open>
        <fieldset>
          <legend>Qualité de la galaxie</legend>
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
      <Panel title="À propos">
        <p>Version {version}</p>
      </Panel>
    </Window>
  )
}
