/*
 * Les réglages choisis par la personne. Un réglage se déclare ici, avec sa
 * valeur d'origine et son contrôle : le store et la sauvegarde suivent.
 */
import { FIELD_OF_VIEW, SENSITIVITY, toFieldOfView, toSensitivity } from './camera.ts'
import { DEFAULT_QUALITY, toQualityLevel, type QualityLevel } from './graphics.ts'

export interface UserSettings {
  readonly quality: QualityLevel
  readonly sensitivity: number
  readonly fieldOfView: number
  /** L'interface s'estompe quand on ne bouge plus. */
  readonly fadeInterface: boolean
}

export const DEFAULT_SETTINGS: UserSettings = {
  quality: DEFAULT_QUALITY,
  sensitivity: SENSITIVITY.default,
  fieldOfView: FIELD_OF_VIEW.default,
  fadeInterface: true,
}

/** Relit des réglages d'origine inconnue : chaque valeur invalide est remplacée. */
export function parseSettings(value: unknown): UserSettings {
  const data = (value ?? {}) as Partial<Record<keyof UserSettings, unknown>>
  return {
    quality: toQualityLevel(data.quality),
    sensitivity: toSensitivity(data.sensitivity),
    fieldOfView: toFieldOfView(data.fieldOfView),
    fadeInterface: data.fadeInterface !== false,
  }
}
