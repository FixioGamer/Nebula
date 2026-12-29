import { useEffect, useState } from 'react'
import {
  PLANETS,
  solarOrbit,
  stepDate,
  DAY_MS,
  FIRST_DAY,
  LAST_DAY,
  ASTRONOMICAL_UNIT as AU,
  createRandom,
} from '../simulation/index.ts'
import './theme/solar.css'

const tones = [
  '#c8bbb2',
  '#ffce84',
  '#76ceff',
  '#ff8d60',
  '#eab580',
  '#ead4a2',
  '#83e6ef',
  '#789eff',
]
const stars = createRandom('fond illustratif / atlas')
const sky = Array.from(
  { length: 650 },
  () => [stars.next() * 800, stars.next() * 800, stars.next() ** 3 * 0.9 + 0.28] as const,
)
const skyNodes = sky.map(([x, y, r], i) => (
  <circle key={i} cx={x} cy={y} r={r} fill="#b5d3ff" opacity={0.25 + r * 0.36} />
))
const today = () => stepDate(Date.now() / DAY_MS, 0, 0)
const iso = (day: number) => new Date(Math.floor(day) * DAY_MS).toISOString().slice(0, 10)
const au = (m: number) =>
  (m / AU).toLocaleString('fr-FR', { maximumFractionDigits: 4 }) + ' ua'
const trackSize = (i: number) => Math.min(38, Math.max(1.05, PLANETS[i]!.base[0] * 1.35))

export function SolarAtlas({ onBack }: { onBack: () => void }) {
  const [day, setDay] = useState(today)
  const [selected, select] = useState(2)
  const [extent, setExtent] = useState(2.15)
  const [speed, setSpeed] = useState(30)
  const [direction, setDirection] = useState(0)
  const atEnd = direction < 0 ? day <= FIRST_DAY : day >= LAST_DAY
  useEffect(() => {
    if (!direction || atEnd) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const delta = Math.min((now - last) / 1000, 0.25)
      last = now
      setDay((value) => stepDate(value, delta, direction * speed))
    }, 50)
    return () => window.clearInterval(id)
  }, [direction, speed, atEnd])
  function seek(value: number) {
    if (!Number.isFinite(value)) return
    setDirection(0)
    setDay(stepDate(value, 0, 0))
  }
  const orbits = PLANETS.map((p) => solarOrbit(p, day))
  const current = orbits[selected]!
  const distance = Math.hypot(...current.position)
  const scale = 355 / extent / AU
  function focus(index: number) {
    select(index)
    setExtent(trackSize(index))
  }
  const zoom = (factor: number) =>
    setExtent((value) => Math.max(0.55, Math.min(38, value * factor)))
  return (
    <main className="atlas">
      <header>
        <button className="secondary" onClick={onBack}>
          ← Accueil
        </button>
        <h1>Notre Univers</h1>
        <a href="#/temps">Voyage dans le temps</a>
      </header>
      <div className="atlas-view">
        <div
          className="orbit-chart"
          onWheel={(event) => zoom(event.deltaY > 0 ? 1.12 : 1 / 1.12)}
        >
          <svg
            viewBox="0 0 800 800"
            role="img"
            aria-label="Orbites autour du Soleil vues du nord de l’écliptique"
          >
            <defs>
              <radialGradient id="sunlight">
                <stop stopColor="#fff8d3" />
                <stop offset=".2" stopColor="#ffba52" stopOpacity=".48" />
                <stop offset="1" stopColor="#f98938" stopOpacity="0" />
              </radialGradient>
              {tones.map((tone, i) => (
                <radialGradient key={tone} id={'planet' + i} cx="28%" cy="24%" r="80%">
                  <stop stopColor="#fff" />
                  <stop offset=".32" stopColor={tone} />
                  <stop offset="1" stopColor="#101321" />
                </radialGradient>
              ))}
            </defs>
            {skyNodes}
            <g transform="translate(400,400)">
              {orbits.map((o, i) => {
                if (o.perihelion * scale > 600) return null
                const points = Array.from({ length: 160 }, (_, k) => {
                  const [x, y] = o.point((k * Math.PI) / 80)
                  return (x * scale).toFixed(2) + ',' + (-y * scale).toFixed(2)
                })
                return (
                  <polygon
                    key={i}
                    points={points.join(' ')}
                    fill="none"
                    stroke={selected === i ? tones[i] : '#8298c2'}
                    strokeWidth={selected === i ? 1.7 : 1.1}
                    opacity={selected === i ? 0.86 : 0.36}
                  />
                )
              })}
              <circle r="66" fill="url(#sunlight)" />
              <circle r={extent > 10 ? 5 : 12} fill="#fff2bd" />
              {orbits.map((o, i) => {
                const x = o.position[0] * scale,
                  y = -o.position[1] * scale
                if (Math.max(Math.abs(x), Math.abs(y)) > 410) return null
                const r = extent > 8 ? (i < 4 ? 3 : 7) : 8
                return (
                  <g
                    key={i}
                    transform={'translate(' + x + ',' + y + ')'}
                    onClick={() => focus(i)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle r="16" fill="transparent" />
                    {i === selected && (
                      <circle r={r + 6} fill="none" stroke={tones[i]} strokeWidth="1.4" />
                    )}
                    <circle r={r} fill={'url(#planet' + i + ')'} />
                    {i === 5 && (
                      <ellipse
                        rx={r * 1.9}
                        ry={r * 0.38}
                        transform="rotate(-24)"
                        fill="none"
                        stroke="#ddc691"
                        strokeWidth="2"
                      />
                    )}
                    {(selected === i ||
                      ((extent < 8 || i >= 4) && Math.hypot(x, y) > 42)) && (
                      <text
                        x={x > 250 ? -18 : 18}
                        y={5}
                        textAnchor={x > 250 ? 'end' : 'start'}
                        fill={selected === i ? 'white' : '#c3d5eb'}
                        fontSize="18"
                        stroke="#060c18"
                        strokeWidth="4"
                        paintOrder="stroke"
                      >
                        {PLANETS[i]!.name}
                      </text>
                    )}
                  </g>
                )
              })}
            </g>
          </svg>
          <div className="atlas-zoom">
            <button className="secondary" aria-label="Dézoomer" onClick={() => zoom(1.6)}>
              −
            </button>
            <button
              className="secondary"
              aria-label="Zoomer"
              onClick={() => zoom(1 / 1.6)}
            >
              +
            </button>
            <button className="secondary" onClick={() => setExtent(34)}>
              Vue d’ensemble
            </button>
          </div>
        </div>
        <aside>
          <small>POSITION CALCULÉE</small>
          <h2 style={{ color: tones[selected] }}>{PLANETS[selected]!.name}</h2>
          <div className="atlas-grid">
            {PLANETS.map(({ name }, i) => (
              <button
                type="button"
                className="secondary"
                aria-pressed={i === selected}
                key={name}
                onClick={() => focus(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <dl>
            <dt>Distance au Soleil</dt>
            <dd>{au(distance)}</dd>
            <dt>En kilomètres</dt>
            <dd>{Math.round(distance / 1000).toLocaleString('fr-FR') + ' km'}</dd>
            <dt>Périhélie</dt>
            <dd>{au(current.perihelion)}</dd>
            <dt>Aphélie</dt>
            <dd>{au(current.aphelion)}</dd>
          </dl>
          {selected === 2 && (
            <p>Le point Terre représente le centre de masse du couple Terre–Lune.</p>
          )}
          <p>
            Projection sur le plan de l’écliptique. Les disques sont agrandis et le fond
            étoilé est illustratif.
          </p>
          <a
            href="https://ssd.jpl.nasa.gov/planets/approx_pos.html"
            target="_blank"
            rel="noreferrer"
          >
            NASA / JPL · Modèle approché
          </a>
        </aside>
      </div>
      <footer>
        <div className="atlas-date">
          <label>
            Date UTC{' '}
            <input
              type="date"
              min="0001-01-01"
              max="2999-12-31"
              value={iso(day)}
              onChange={(event) => seek(event.target.valueAsNumber / DAY_MS)}
            />
          </label>
          <button className="secondary" onClick={() => seek(today())}>
            Aujourd’hui
          </button>
          <button
            className="secondary"
            onClick={() => seek(Date.parse('1250-01-01') / DAY_MS)}
          >
            An 1250
          </button>
        </div>
        <div className="atlas-time">
          <button
            className="secondary"
            disabled={day <= FIRST_DAY}
            aria-pressed={direction === -1 && !atEnd}
            onClick={() => setDirection(-1)}
          >
            ◀︎ Reculer
          </button>
          <button
            className="secondary"
            aria-pressed={!direction || atEnd}
            onClick={() => setDirection(0)}
          >
            Pause
          </button>
          <button
            className="secondary"
            disabled={day >= LAST_DAY}
            aria-pressed={direction === 1 && !atEnd}
            onClick={() => setDirection(1)}
          >
            Avancer ▶︎
          </button>
          <select
            aria-label="Vitesse du temps"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          >
            {[1, 7, 30, 365, 3652.5].map((rate, i) => (
              <option key={rate} value={rate}>
                {['1 jour', '7 jours', '30 jours', '365 jours', '10 ans'][i]} / s
              </option>
            ))}
          </select>
        </div>
      </footer>
    </main>
  )
}
