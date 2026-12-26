/*
 * Lumière, couleur et exposition : les valeurs communes à tous les rendus.
 * Les règles sont expliquées dans docs/CHARTE_LUMIERE.md. Les luminances sont
 * linéaires, avant exposition.
 */
export const LIGHT = {
  /** Vu de l'espace, le Soleil est blanc : l'atmosphère seule le colore. */
  sunColor: 0xffffff,
  sunIntensity: 4.5,
  /** Le disque du Soleil dépasse de loin tout ce qu'il éclaire. */
  sunDiskLuminance: 60,
  /** Dans l'espace, la face à la nuit est presque noire. */
  spaceAmbient: 0.02,
  /** Luminance visée pour la moyenne des zones éclairées (gris à 18 %). */
  keyValue: 0.18,
  /** Les zones claires ne sont pas poussées au-delà. */
  highlightLimit: 1.4,
  /** Bornes de l'exposition automatique, en crans. */
  minStops: -2,
  maxStops: 2.5,
  /** L'éclat ne vient que de ce qui est plus lumineux que le seuil. */
  bloom: { strength: 0.22, radius: 0.45, threshold: 1.3 },
} as const
