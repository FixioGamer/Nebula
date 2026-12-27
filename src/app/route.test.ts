import { describe, expect, it } from 'vitest'
import { formatRoute, parseRoute, type Route } from './route.ts'

describe('adresses des écrans', () => {
  it('retrouve chaque écran depuis son adresse', () => {
    const routes: Route[] = [
      { screen: 'start' },
      { screen: 'solar' },
      { screen: 'surface' },
      { screen: 'alpine' },
      { screen: 'history' },
      { screen: 'create' },
      { screen: 'library' },
      { screen: 'bench' },
      { screen: 'universe', id: 'universe:a b/é' },
    ]
    for (const route of routes) {
      expect(parseRoute(formatRoute(route))).toEqual(route)
    }
  })

  it('revient à l’accueil pour une adresse inconnue ou mal formée', () => {
    for (const hash of ['', '#/inconnu', '#/univers/', '#/univers/%']) {
      expect(parseRoute(hash)).toEqual({ screen: 'start' })
    }
  })
})
