/*
 * Progression du démarrage. Chaque part n'avance que lorsque le travail est fait ;
 * les poids reflètent une estimation de leur durée relative.
 */
const WEIGHTS = { fonts: 0.15, engine: 0.35, stars: 0.4, firstImage: 0.1 } as const

export type LoadingStage = keyof typeof WEIGHTS

export type LoadingState = Readonly<Record<LoadingStage, number>>

export const INITIAL_LOADING: LoadingState = {
  fonts: 0,
  engine: 0,
  stars: 0,
  firstImage: 0,
}

export interface LoadingUpdate {
  readonly stage: LoadingStage
  readonly fraction: number
}

export function loadingReducer(
  state: LoadingState,
  { stage, fraction }: LoadingUpdate,
): LoadingState {
  // La barre ne recule jamais.
  const next = Math.max(state[stage], Math.min(1, fraction))
  return next === state[stage] ? state : { ...state, [stage]: next }
}

/** Pourcentage entier, 100 uniquement quand tout est terminé. */
export function loadingPercent(state: LoadingState): number {
  const stages = Object.keys(WEIGHTS) as LoadingStage[]
  if (stages.every((stage) => state[stage] === 1)) return 100
  const sum = stages.reduce((total, stage) => total + state[stage] * WEIGHTS[stage], 0)
  return Math.min(99, Math.floor(sum * 100))
}

export function loadingLabel(state: LoadingState): string {
  if (state.engine < 1) return 'Chargement du moteur 3D'
  if (state.stars < 1) return 'Création des étoiles'
  if (state.firstImage < 1) return 'Affichage de la galaxie'
  if (state.fonts < 1) return 'Chargement des polices'
  return 'Prêt'
}
