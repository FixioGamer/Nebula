// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Hud } from './Hud.tsx'

afterEach(cleanup)

describe('HUD', () => {
  it('affiche les données de l’univers et peut être masqué', () => {
    const onBack = vi.fn()
    render(
      <Hud
        universe={{ name: 'Alpha', seed: 'abc', createdAt: 0 }}
        frameRate={60}
        onOpenSettings={() => {}}
        onBack={onBack}
      />,
    )
    for (const text of ['Alpha', 'abc', '60']) {
      expect(screen.getByText(text)).toBeDefined()
    }
    fireEvent.click(screen.getByRole('button', { name: 'Masquer les informations' }))
    expect(screen.queryByText('abc')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Retour à la bibliothèque' }))
    expect(onBack).toHaveBeenCalled()
  })
})
