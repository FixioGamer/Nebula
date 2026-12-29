// Années relatives à un repère fixe. Les seuils anciens sont arrondis.
// https://science.nasa.gov/universe/overview/ et https://science.nasa.gov/sun/facts/
export const REFERENCE_YEAR = 2026
export const ORIGIN = -13_800_000_000
export const HORIZON = 12_000_000_000

// Les chapitres sont des repères éditoriaux, pas un modèle d'évolution.
// Le texte décrit la situation au début du chapitre.
export const CHAPTERS = [
  [
    ORIGIN,
    'Big Bang',
    'Cosmologie',
    'L’Univers primordial est extrêmement chaud et dense. L’espace se dilate. Il n’existe encore ni étoile ni planète.',
  ],
  [
    ORIGIN + 380_000,
    'Première lumière libre',
    'Cosmologie',
    'Des atomes neutres se forment. La lumière se propage librement et laisse le rayonnement fossile que nous mesurons aujourd’hui.',
  ],
  [
    -13_500_000_000,
    'Premières étoiles',
    'Reconstitution',
    'Des nuages de gaz s’effondrent. Les premières générations d’étoiles commencent à enrichir le gaz en éléments lourds.',
  ],
  [
    -12_000_000_000,
    'Jeunes galaxies',
    'Reconstitution',
    'Les galaxies grandissent par apport de gaz et par fusions. Notre Soleil n’existe pas encore.',
  ],
  [
    -4_600_000_000,
    'Naissance du Soleil',
    'Reconstitution',
    'Un disque de gaz et de poussières entoure le jeune Soleil. Les planètes se forment progressivement.',
  ],
  [
    -4_540_000_000,
    'Jeune Terre',
    'Reconstitution',
    'Les impacts transforment la surface de la Terre en formation. Les continents actuels seraient anachroniques.',
  ],
  [
    -3_500_000_000,
    'Vie microbienne',
    'Reconstitution',
    'Des communautés microbiennes vivent dans les eaux peu profondes. L’atmosphère contient peu d’oxygène libre.',
  ],
  [
    -230_000_000,
    'Trias supérieur',
    'Reconstitution',
    'Les premiers dinosaures côtoient d’autres reptiles sur la Pangée.',
  ],
  [
    -70_000_000,
    'Crétacé supérieur',
    'Reconstitution',
    'Dans l’ouest de l’Amérique du Nord, des troupeaux de dinosaures herbivores parcourent des plaines côtières.',
  ],
  [
    -66_000_000,
    'Après l’impact',
    'Reconstitution',
    'L’impact de Chicxulub bouleverse les écosystèmes. Les dinosaures non aviens disparaissent.',
  ],
  [
    1250 - REFERENCE_YEAR,
    'An 1250',
    'Histoire',
    'Au milieu du XIIIᵉ siècle, on bâtit des cathédrales gothiques en Europe. En Amérique centrale, les cités mayas du Postclassique prospèrent.',
  ],
  [
    0,
    'Présent',
    'Repère · 2026',
    'Les populations humaines habitent la Terre. Le Système solaire compte huit planètes.',
  ],
  [
    1,
    'Demain',
    'Fiction',
    'Une coopération scientifique lance un réseau de sondes pour observer les océans sous la glace des lunes lointaines.',
  ],
  [
    250,
    'Les ports lunaires',
    'Fiction',
    'Les premiers habitats permanents se regroupent dans des galeries protégées. Les ports échangent de la glace contre des pièces fabriquées en orbite.',
  ],
  [
    10_000,
    'L’archipel orbital',
    'Fiction',
    'Les ports deviennent des cités autonomes. Leurs archives partent avec des vaisseaux vers les étoiles voisines.',
  ],
  [
    1_000_000,
    'Les colonies dispersées',
    'Fiction',
    'Séparées par des siècles de voyage, les colonies se transmettent des fragments des archives terrestres par faisceaux lumineux.',
  ],
  [
    1_000_000_000,
    'Le départ',
    'Fiction',
    'Les descendants des cités orbitales transportent leurs dernières réserves biologiques loin d’une Terre devenue trop chaude.',
  ],
  [
    5_000_000_000,
    'Soleil vieillissant',
    'Projection stellaire',
    'À cette échelle de temps, le Soleil devrait évoluer vers une géante rouge. Le sort exact de la Terre est incertain.',
  ],
  [
    8_000_000_000,
    'Naine blanche',
    'Projection stellaire',
    'Le cœur résiduel du Soleil se refroidit. Les orbites des mondes survivants ont changé après la perte de masse de leur étoile.',
  ],
  [
    HORIZON,
    'Horizon du récit',
    'Fiction',
    'Une sonde réveille une copie des archives lunaires autour d’une étoile de faible masse. L’histoire reste ouverte.',
  ],
] as const

export function boundYear(year: number) {
  if (!Number.isFinite(year)) throw new RangeError('Année invalide')
  return Math.min(HORIZON, Math.max(ORIGIN, year))
}
export function chapterAt(year: number) {
  const instant = boundYear(year)
  for (let i = CHAPTERS.length - 1; i >= 0; i--)
    if (CHAPTERS[i]![0] <= instant) return CHAPTERS[i]!
  return CHAPTERS[0]
}
