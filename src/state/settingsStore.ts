import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import { DEFAULT_SETTINGS, parseSettings, type UserSettings } from '../config/index.ts'

export interface SettingsState extends UserSettings {
  /** Change certains réglages ; les valeurs invalides sont corrigées. */
  update: (changes: Partial<Record<keyof UserSettings, unknown>>) => void
}

/** Fabrique un store isolé, utile pour les tests. */
export function createSettingsStore() {
  return createStore<SettingsState>()((set) => ({
    ...DEFAULT_SETTINGS,
    update: (changes) => set((state) => parseSettings({ ...state, ...changes })),
  }))
}

export const settingsStore = createSettingsStore()

export function useSettings<T>(selector: (state: SettingsState) => T): T {
  return useStore(settingsStore, selector)
}
