/*
 * Chaque écran a son adresse après le « # » : le bouton Précédent et le
 * rechargement fonctionnent sans serveur.
 */
export type Route =
  | { readonly screen: 'start' }
  | { readonly screen: 'history' }
  | { readonly screen: 'alpine' }
  | { readonly screen: 'surface' }
  | { readonly screen: 'solar' }
  | { readonly screen: 'create' }
  | { readonly screen: 'library' }
  | { readonly screen: 'bench' }
  | { readonly screen: 'universe'; readonly id: string }

const UNIVERSE = '#/univers/'

export function parseRoute(hash: string): Route {
  if (hash === '#/temps') return { screen: 'history' }
  if (hash === '#/mont-blanc') return { screen: 'alpine' }
  if (hash === '#/surface') return { screen: 'surface' }
  if (hash === '#/notre-univers') return { screen: 'solar' }
  if (hash === '#/creer') return { screen: 'create' }
  if (hash === '#/banc') return { screen: 'bench' }
  if (hash === '#/bibliotheque') return { screen: 'library' }
  if (hash.startsWith(UNIVERSE) && hash.length > UNIVERSE.length) {
    try {
      return { screen: 'universe', id: decodeURIComponent(hash.slice(UNIVERSE.length)) }
    } catch {
      return { screen: 'start' } // Adresse mal formée.
    }
  }
  return { screen: 'start' }
}

export function formatRoute(route: Route): string {
  switch (route.screen) {
    case 'history':
      return '#/temps'
    case 'alpine':
      return '#/mont-blanc'
    case 'surface':
      return '#/surface'
    case 'solar':
      return '#/notre-univers'
    case 'start':
      return '#/'
    case 'create':
      return '#/creer'
    case 'library':
      return '#/bibliotheque'
    case 'bench':
      return '#/banc'
    case 'universe':
      return UNIVERSE + encodeURIComponent(route.id)
  }
}

export const ROUTE_TITLES: Record<Route['screen'], string> = {
  start: 'NEBULA',
  history: 'Voyage dans le temps · NEBULA',
  alpine: 'Mont Blanc · NEBULA',
  surface: 'Surface · NEBULA',
  solar: 'Notre Univers · NEBULA',
  create: 'Créer un univers · NEBULA',
  library: 'Bibliothèque · NEBULA',
  bench: 'Banc d’essai · NEBULA',
  universe: 'Univers · NEBULA',
}
