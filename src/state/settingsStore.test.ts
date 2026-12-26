import { describe, expect, it } from 'vitest'
import { createSettingsStore } from './settingsStore.ts'

describe('store des réglages', () => {
  it('change la qualité sans toucher aux autres stores', () => {
    const store = createSettingsStore()
    const other = createSettingsStore()
    store.getState().update({ quality: 'ultra' })
    expect(store.getState().quality).toBe('ultra')
    expect(other.getState().quality).toBe('high')
  })

  it('refuse une valeur invalide', () => {
    const store = createSettingsStore()
    store.getState().update({ quality: 42 })
    expect(store.getState().quality).toBe('high')
  })
})
