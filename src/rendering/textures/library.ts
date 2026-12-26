/** Bibliothèque de textures : ce qu'il faut, d'où cela peut venir, et ce qui est réellement là. */

/** Seules licences acceptées pour un fichier de texture. */
export const ALLOWED_LICENCES = ['CC0-1.0'] as const

export const TEXTURE_SOURCES = {
  ambientcg: {
    name: 'ambientCG',
    url: 'https://ambientcg.com/',
    licenceUrl: 'https://docs.ambientcg.com/license',
    licence: 'CC0-1.0',
    checked: '2026-12-26',
  },
  polyhaven: {
    name: 'Poly Haven',
    url: 'https://polyhaven.com/',
    licenceUrl: 'https://polyhaven.com/license',
    licence: 'CC0-1.0',
    checked: '2026-12-26',
  },
} as const

/** Les matières du sol dont le moteur aura besoin, avec un terme à chercher sur les sites. */
export const SURFACES = [
  { id: 'rock', name: 'Roche', search: 'rock' },
  { id: 'sand', name: 'Sable', search: 'sand' },
  { id: 'soil', name: 'Sol', search: 'ground' },
  { id: 'ice', name: 'Glace', search: 'ice' },
  { id: 'snow', name: 'Neige', search: 'snow' },
  { id: 'lava', name: 'Lave refroidie', search: 'lava' },
  { id: 'grass', name: 'Herbe', search: 'grass' },
] as const

export interface TextureSet {
  readonly id: string
  readonly surface: (typeof SURFACES)[number]['id']
  readonly source: keyof typeof TEXTURE_SOURCES
  /** Page du fichier d'origine chez la source. */
  readonly url: string
  readonly licence: (typeof ALLOWED_LICENCES)[number]
  /** Chemins sous public/textures. */
  readonly files: readonly string[]
}

/** Vide tant qu'aucun fichier n'a été ajouté au dépôt : les matières sont calculées. */
export const TEXTURE_SETS: readonly TextureSet[] = []

/** Liste les écarts entre les fichiers présents et la bibliothèque déclarée. */
export function libraryProblems(
  files: readonly string[],
  sets: readonly TextureSet[],
): string[] {
  const listed = new Set(sets.flatMap((set) => set.files))
  const present = new Set(files)
  const problems: string[] = []
  for (const file of present) {
    if (!listed.has(file)) problems.push(`Fichier sans source déclarée : ${file}`)
  }
  for (const set of sets) {
    if (!set.url.startsWith(TEXTURE_SOURCES[set.source].url)) {
      problems.push(`Adresse hors de la source : ${set.id}`)
    }
    for (const file of set.files) {
      if (!present.has(file)) problems.push(`Fichier absent : ${file}`)
    }
  }
  return problems
}
