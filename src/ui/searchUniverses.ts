/** Minuscules et sans accents : « andromede » trouve « Andromède ». */
const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('fr')

/** Les univers dont le nom ou la graine contient le texte cherché. */
export function searchUniverses<
  T extends { readonly name: string; readonly seed: string },
>(universes: readonly T[], query: string): readonly T[] {
  const wanted = fold(query.trim())
  if (!wanted) return universes
  return universes.filter(
    ({ name, seed }) => fold(name).includes(wanted) || fold(seed).includes(wanted),
  )
}
