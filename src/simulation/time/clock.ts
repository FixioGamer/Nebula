/** Année julienne, en secondes. */
export const SECONDS_PER_YEAR = 31_557_600

const YEAR = SECONDS_PER_YEAR

/** Vitesses disponibles, en secondes simulées par seconde réelle. */
export const CLOCK_RATES = [
  0.1,
  1,
  60,
  3_600,
  86_400,
  YEAR,
  1_000 * YEAR,
  1_000_000 * YEAR,
  100_000_000 * YEAR,
  1_000_000_000 * YEAR,
] as const

/**
 * Les années et le reste sont séparés : après des milliards d'années,
 * les secondes restent précises.
 */
export interface ClockState {
  readonly years: number
  readonly seconds: number
  /** Position dans CLOCK_RATES. */
  readonly speed: number
  readonly paused: boolean
}

export const INITIAL_CLOCK: ClockState = {
  years: 0,
  seconds: 0,
  speed: 1,
  paused: false,
}

/** Avance selon le temps réel écoulé, quel que soit le nombre d'images affichées. */
export function advanceClock(clock: ClockState, realSeconds: number): ClockState {
  if (clock.paused || !(realSeconds > 0)) return clock
  const total = clock.seconds + realSeconds * (CLOCK_RATES[clock.speed] ?? 1)
  const years = Math.floor(total / YEAR)
  return { ...clock, years: clock.years + years, seconds: total - years * YEAR }
}

export function changeSpeed(clock: ClockState, step: 1 | -1): ClockState {
  const speed = Math.min(CLOCK_RATES.length - 1, Math.max(0, clock.speed + step))
  return { ...clock, speed }
}

export function togglePause(clock: ClockState): ClockState {
  return { ...clock, paused: !clock.paused }
}

/** Vérifie une horloge relue d'une sauvegarde. */
export function parseClock(value: unknown): ClockState | null {
  const { years, seconds, speed, paused } = (value ?? {}) as Partial<ClockState>
  const valid =
    Number.isInteger(years) &&
    years! >= 0 &&
    typeof seconds === 'number' &&
    seconds >= 0 &&
    seconds < YEAR &&
    Number.isInteger(speed) &&
    CLOCK_RATES[speed!] !== undefined &&
    typeof paused === 'boolean'
  return valid ? { years: years!, seconds, speed: speed!, paused } : null
}
