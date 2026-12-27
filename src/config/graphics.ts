export const QUALITY_LEVELS = ['low', 'medium', 'high', 'ultra'] as const

export type QualityLevel = (typeof QUALITY_LEVELS)[number]

/** Ce qu'un niveau de qualité a le droit de coûter. */
export interface PerformanceBudget {
  readonly framesPerSecond: number
  /** Temps de dessin maximal par la carte graphique, en millisecondes. */
  readonly gpuMs: number
}

/** 60 images par seconde avec marge ; « Ultra » préfère la finesse, à 30. */
const SMOOTH: PerformanceBudget = { framesPerSecond: 60, gpuMs: 14 }
const FINE: PerformanceBudget = { framesPerSecond: 30, gpuMs: 28 }

/** Vrai si la mesure tient dans le budget. La cadence tolère 8 % d'écart. */
export function budgetMet(
  budget: PerformanceBudget,
  framesPerSecond: number,
  gpuMs: number | null,
): boolean {
  if (gpuMs !== null && gpuMs > budget.gpuMs) return false
  return framesPerSecond >= budget.framesPerSecond * 0.92
}

export interface GraphicsSettings {
  readonly budget: PerformanceBudget
  /** Densité de pixels maximale du rendu. */
  readonly maxPixelRatio: number
  readonly antialias: boolean
  readonly shadows: boolean
  readonly bloom: boolean
  /** Pas de calcul de l'atmosphère le long du regard. */
  readonly atmosphereSteps: 16 | 32 | 64
  /** Nombre de bandes de fréquences en vue rapprochée. */
  readonly detailLevels: 1 | 2 | 3 | 4
  /** Largeur des textures de planète, en points. */
  readonly textureWidth: 1024 | 2048 | 4096
  /** Étoiles de la scène d'univers et de la galaxie d'accueil. */
  readonly universeStars: number
  readonly introStars: number
}

export const GRAPHICS_PRESETS: Readonly<Record<QualityLevel, GraphicsSettings>> = {
  low: {
    detailLevels: 1,
    budget: SMOOTH,
    maxPixelRatio: 1,
    antialias: false,
    shadows: false,
    bloom: false,
    atmosphereSteps: 16,
    textureWidth: 1024,
    universeStars: 2_000,
    introStars: 30_000,
  },
  medium: {
    detailLevels: 2,
    budget: SMOOTH,
    maxPixelRatio: 1,
    antialias: true,
    shadows: false,
    bloom: true,
    atmosphereSteps: 16,
    textureWidth: 2048,
    universeStars: 4_000,
    introStars: 70_000,
  },
  high: {
    detailLevels: 3,
    budget: SMOOTH,
    maxPixelRatio: 1.5,
    antialias: true,
    shadows: true,
    bloom: true,
    atmosphereSteps: 32,
    textureWidth: 2048,
    universeStars: 8_000,
    introStars: 160_000,
  },
  ultra: {
    detailLevels: 4,
    budget: FINE,
    maxPixelRatio: 2,
    antialias: true,
    shadows: true,
    bloom: true,
    atmosphereSteps: 64,
    textureWidth: 4096,
    universeStars: 12_000,
    introStars: 260_000,
  },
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
