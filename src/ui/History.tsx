import { useEffect, useState } from 'react'
import {
  CHAPTERS,
  chapterAt,
  boundYear,
  HORIZON,
  ORIGIN,
  REFERENCE_YEAR,
} from '../simulation/index.ts'
import './theme/solar.css'
import './theme/history.css'

const format = (n: number) => n.toLocaleString('fr-FR')
function date(year: number) {
  const calendar = REFERENCE_YEAR + year
  if (calendar >= 1 && calendar <= 9999) return 'An ' + calendar
  return (year < 0 ? '−' : '+') + format(Math.abs(year)) + ' ans'
}
export function History() {
  const [year, setYear] = useState(0)
  const [rate, setRate] = useState(100_000_000)
  const [direction, play] = useState(0)
  const ended = direction === 1 ? year >= HORIZON : year <= ORIGIN
  useEffect(() => {
    if (!direction || ended) return
    let previous = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      const delta = (Math.min(250, now - previous) * direction * rate) / 1000
      previous = now
      setYear((y) => boundYear(y + delta))
    }, 50)
    return () => clearInterval(timer)
  }, [direction, ended, rate])
  const instant = Math.floor(year)
  const [start, title, kind, description] = chapterAt(instant)
  const index = CHAPTERS.findIndex((c) => c[0] === start)
  function seek(value: number) {
    play(0)
    setYear(boundYear(value))
  }
  return (
    <main className="atlas history">
      <header>
        <a href="#/notre-univers">← Système solaire</a>
        <h1>Voyage dans le temps</h1>
        <a href="#/banc">Test de réalisme</a>
      </header>
      <section className="epoch">
        <small>ÂGE COSMIQUE APPROXIMATIF · {format(instant - ORIGIN)} ANS</small>
        <h2>{date(instant)}</h2>
        <div className="epoch-card">
          <small>
            {kind} · Repère du chapitre · {date(start)}
          </small>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </section>
      <div className="epoch-controls">
        <div className="atlas-time">
          <button
            className="secondary"
            disabled={!index}
            onClick={() => seek(CHAPTERS[index - 1]![0])}
          >
            Précédent
          </button>
          <select
            aria-label="Chapitre"
            value={start}
            onChange={(e) => seek(Number(e.target.value))}
          >
            {CHAPTERS.map(([y, t]) => (
              <option key={y} value={y}>
                {t}
              </option>
            ))}
          </select>
          <button
            className="secondary"
            disabled={index === CHAPTERS.length - 1}
            onClick={() => seek(CHAPTERS[index + 1]![0])}
          >
            Suivant
          </button>
        </div>
        <input
          type="range"
          min={ORIGIN}
          max={HORIZON}
          step={1}
          value={instant}
          aria-label="Années depuis 2026"
          aria-valuetext={date(instant)}
          onChange={(e) => seek(e.target.valueAsNumber)}
        />
        <div className="epoch-ends">
          {[ORIGIN, 0, HORIZON].map((y, i) => (
            <button className="secondary" key={y} onClick={() => seek(y)}>
              {['Big Bang', '2026', '+12 milliards'][i]}
            </button>
          ))}
        </div>
        <div className="atlas-time">
          {[-1, 0, 1].map((d, i) => (
            <button
              key={d}
              className="secondary"
              disabled={d === -1 ? year <= ORIGIN : d === 1 && year >= HORIZON}
              aria-pressed={(ended ? 0 : direction) === d}
              onClick={() => play(d)}
            >
              {['Reculer', 'Pause', 'Avancer'][i]}
            </button>
          ))}
          <select
            aria-label="Vitesse"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          >
            {[1, 10, 1000, 1e6, 1e8, 1e9].map((n) => (
              <option key={n} value={n}>
                {format(n)} an{n === 1 ? '' : 's'} / s
              </option>
            ))}
          </select>
        </div>
        <form
          className="atlas-date"
          onSubmit={(e) => {
            e.preventDefault()
            seek(Number(new FormData(e.currentTarget).get('offset')))
            e.currentTarget.reset()
          }}
        >
          <label>
            Écart en années depuis 2026{' '}
            <input
              name="offset"
              type="number"
              step="1"
              min={ORIGIN}
              max={HORIZON}
              required
              placeholder="−776 pour 1250"
            />
          </label>
          <button className="secondary">Aller</button>
        </form>
        <p>
          Frise narrative. Les dates anciennes sont arrondies. Les civilisations futures
          sont imaginées. La dernière date marque la limite du récit.
        </p>
      </div>
    </main>
  )
}
