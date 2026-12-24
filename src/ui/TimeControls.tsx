import { CLOCK_RATES, type ClockState } from '../simulation/index.ts'
import { formatSimulatedTime, RATE_LABELS } from './formatTime.ts'

interface Props {
  readonly clock: ClockState
  readonly problem: string | null
  readonly onTogglePause: () => void
  readonly onChangeSpeed: (step: 1 | -1) => void
}

export function TimeControls({ clock, problem, onTogglePause, onChangeSpeed }: Props) {
  return (
    <section className="time" aria-label="Temps simulé">
      <p className="time-value">{formatSimulatedTime(clock)}</p>
      <p className="muted">
        {clock.paused ? 'En pause' : `${RATE_LABELS[clock.speed]} par seconde réelle`}
      </p>
      <div className="actions">
        <button
          type="button"
          className="secondary"
          disabled={clock.speed === 0}
          onClick={() => onChangeSpeed(-1)}
        >
          Ralentir
        </button>
        <button type="button" onClick={onTogglePause}>
          {clock.paused ? 'Reprendre' : 'Pause'}
        </button>
        <button
          type="button"
          className="secondary"
          disabled={clock.speed === CLOCK_RATES.length - 1}
          onClick={() => onChangeSpeed(1)}
        >
          Accélérer
        </button>
      </div>
      {problem && (
        <p role="alert" className="error">
          {problem}
        </p>
      )}
    </section>
  )
}
