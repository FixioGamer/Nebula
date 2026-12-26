import { describe, expect, it } from 'vitest'
import { libraryProblems, TEXTURE_SETS, type TextureSet } from './library'

const ROOT = '../../../public/textures/'
/** Seuls les noms sont lus : aucun fichier n'est chargé. */
const files = Object.keys(import.meta.glob('../../../public/textures/**/*.*'))
  .map((path) => path.slice(ROOT.length))
  .filter((path) => !path.endsWith('.md'))

const sample: TextureSet = {
  id: 'essai',
  surface: 'rock',
  source: 'ambientcg',
  url: 'https://ambientcg.com/essai',
  licence: 'CC0-1.0',
  files: ['essai/couleur.jpg'],
}

describe('bibliothèque de textures', () => {
  it('déclare chaque fichier présent dans public/textures', () => {
    expect(libraryProblems(files, TEXTURE_SETS)).toEqual([])
  })

  it('accepte un ensemble complet', () => {
    expect(libraryProblems(sample.files, [sample])).toEqual([])
  })

  it('refuse un fichier inconnu, un fichier absent et une adresse étrangère', () => {
    const wrong = { ...sample, url: 'https://exemple.org/essai' }
    expect(libraryProblems(['inconnu.png'], [wrong])).toHaveLength(3)
  })
})
