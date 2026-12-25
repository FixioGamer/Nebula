import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import {
  DEFAULT_QUALITY,
  FIELD_OF_VIEW,
  toFieldOfView,
  SENSITIVITY,
  toQualityLevel,
  toSensitivity,
  type QualityLevel,
} from '../config/index.ts'

export interface SettingsState {
  readonly quality: QualityLevel
  setQuality: (quality: unknown) => void
  readonly sensitivity: number
  setSensitivity: (sensitivity: unknown) => void
  readonly fieldOfView: number
  setFieldOfView: (fieldOfView: unknown) => void
}

/** Fabrique un store isolé, utile pour les tests. */
export function createSettingsStore() {
  return createStore<SettingsState>()((set) => ({
    quality: DEFAULT_QUALITY,
    setQuality: (quality) => set({ quality: toQualityLevel(quality) }),
    sensitivity: SENSITIVITY.default,
    setSensitivity: (value) => set({ sensitivity: toSensitivity(value) }),
    fieldOfView: FIELD_OF_VIEW.default,
    setFieldOfView: (value) => set({ fieldOfView: toFieldOfView(value) }),
  }))
}

export const settingsStore = createSettingsStore()

export function useSettings<T>(selector: (state: SettingsState) => T): T {
  return useStore(settingsStore, selector)
}
