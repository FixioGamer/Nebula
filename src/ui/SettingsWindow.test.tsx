// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { SettingsWindow } from './SettingsWindow.tsx'

// jsdom n'implémente pas les fenêtres modales.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})

afterEach(cleanup)

describe('fenêtre des paramètres', () => {
  it('change la qualité et se ferme', () => {
    const onQualityChange = vi.fn()
    const onClose = vi.fn()
    const onReset = vi.fn()
    render(
      <SettingsWindow
        sensitivity={1}
        onSensitivityChange={() => undefined}
        fieldOfView={40}
        onFieldOfViewChange={() => undefined}
        quality="high"
        version="1"
        saveFailed={false}
        onQualityChange={onQualityChange}
        onClose={onClose}
        onReset={onReset}
        fadeInterface
        onFadeInterfaceChange={() => undefined}
      />,
    )
    expect(screen.getByLabelText<HTMLInputElement>('Élevée').checked).toBe(true)
    fireEvent.click(screen.getByLabelText('Faible'))
    expect(onQualityChange).toHaveBeenCalledWith('low')
    expect(screen.getByText(/atmosphère en 32 pas/)).toBeDefined()
    fireEvent.click(
      screen.getByRole('button', { name: 'Revenir aux réglages d’origine' }),
    )
    expect(onReset).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(onClose).toHaveBeenCalled()
  })
})
