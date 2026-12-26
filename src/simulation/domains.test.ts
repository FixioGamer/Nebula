import { describe, expect, it } from 'vitest'
import domains from './domains.json'

/* Un dossier oublié dans la liste échapperait aux règles de dépendances. */
describe('domaines de la simulation', () => {
  it('sont tous classés dans domains.json', () => {
    const folders = Object.keys(import.meta.glob('./*/README.md')).map(
      (path) => path.split('/')[1],
    )
    expect(folders.sort()).toEqual([...domains].sort())
  })
})
