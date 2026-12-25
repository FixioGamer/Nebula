/** Sensibilité des mouvements de caméra à la souris : 1 est la valeur normale. */
export const SENSITIVITY = { min: 0.4, max: 2, step: 0.1, default: 1 } as const

/** Accepte une valeur d'origine inconnue (sauvegarde, saisie) sans planter. */
export function toSensitivity(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return SENSITIVITY.default
  return Math.min(SENSITIVITY.max, Math.max(SENSITIVITY.min, value))
}
