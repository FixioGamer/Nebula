/** Sensibilité des mouvements de caméra à la souris : 1 est la valeur normale. */
export const SENSITIVITY = { min: 0.4, max: 2, step: 0.1, default: 1 } as const

/** Accepte une valeur d'origine inconnue (sauvegarde, saisie) sans planter. */
export function toSensitivity(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return SENSITIVITY.default
  return Math.min(SENSITIVITY.max, Math.max(SENSITIVITY.min, value))
}

/**
 * Angle de vue vertical, en degrés. 40° donne des proportions proches de la
 * vision ; au-delà, les bords se déforment.
 */
export const FIELD_OF_VIEW = { min: 28, max: 70, step: 1, default: 40 } as const

export function toFieldOfView(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return FIELD_OF_VIEW.default
  return Math.min(FIELD_OF_VIEW.max, Math.max(FIELD_OF_VIEW.min, value))
}

export interface CameraPreferences {
  readonly sensitivity: number
  readonly fieldOfView: number
}
