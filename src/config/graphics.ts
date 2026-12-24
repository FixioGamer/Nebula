export const QUALITY_LEVELS = ['low', 'medium', 'high', 'ultra'] as const

export type QualityLevel = (typeof QUALITY_LEVELS)[number]

export interface GraphicsSettings {
  /** Densité de pixels maximale du rendu. */
  readonly maxPixelRatio: number
  readonly antialias: boolean
  readonly shadows: boolean
}

export const GRAPHICS_PRESETS: Readonly<Record<QualityLevel, GraphicsSettings>> = {
  low: { maxPixelRatio: 1, antialias: false, shadows: false },
  medium: { maxPixelRatio: 1, antialias: true, shadows: false },
  high: { maxPixelRatio: 1.5, antialias: true, shadows: true },
  ultra: { maxPixelRatio: 2, antialias: true, shadows: true },
}

export const DEFAULT_QUALITY: QualityLevel = 'high'

/** Accepte une valeur d'origine inconnue (sauvegarde, saisie) sans planter. */
export function toQualityLevel(value: unknown): QualityLevel {
  return QUALITY_LEVELS.find((level) => level === value) ?? DEFAULT_QUALITY
}

/** Courbes qui ramènent la lumière calculée (HDR) aux couleurs de l'écran. */
export const TONE_MAPPINGS = ['agx', 'aces', 'neutral'] as const

export type ToneMappingId = (typeof TONE_MAPPINGS)[number]

export const DEFAULT_TONE_MAPPING: ToneMappingId = 'aces'
