import { SECONDS_PER_YEAR, type ClockState } from '../simulation/index.ts'

/** Un libellé par vitesse de CLOCK_RATES, dans le même ordre. */
export const RATE_LABELS = [
  '0,1 seconde',
  '1 seconde',
  '1 minute',
  '1 heure',
  '1 jour',
  '1 an',
  '1 000 ans',
  '1 million d’années',
  '100 millions d’années',
  '1 milliard d’années',
] as const

const decimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
const two = (value: number) => String(value).padStart(2, '0')

export function formatSimulatedTime({ years, seconds }: ClockState): string {
  if (years >= 1e9) return `${decimal.format(years / 1e9)} milliards d’années`
  if (years >= 1e6) return `${decimal.format(years / 1e6)} millions d’années`
  const whole = Math.floor(Math.min(seconds, SECONDS_PER_YEAR - 1))
  const days = Math.floor(whole / 86_400)
  if (years > 0) return `${decimal.format(years)} an${years > 1 ? 's' : ''}, ${days} j`
  const time = [3600, 60, 1].map((unit, i) =>
    two(Math.floor(whole / unit) % (i === 0 ? 24 : 60)),
  )
  return `${days} j ${time.join(':')}`
}
