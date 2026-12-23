import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import { DEFAULT_QUALITY, toQualityLevel, type QualityLevel } from '../config/index.ts'

export interface SettingsState {
  readonly quality: QualityLevel
  setQuality: (quality: unknown) => void
}

/** Fabrique un store isolé, utile pour les tests. */
export function createSettingsStore() {
  return createStore<SettingsState>()((set) => ({
    quality: DEFAULT_QUALITY,
    setQuality: (quality) => set({ quality: toQualityLevel(quality) }),
  }))
}

export const settingsStore = createSettingsStore()

export function useSettings<T>(selector: (state: SettingsState) => T): T {
  return useStore(settingsStore, selector)
}
