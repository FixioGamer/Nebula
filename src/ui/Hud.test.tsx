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
        sceneStatus="ready"
        universe={{ name: 'Alpha', seed: 'abc', createdAt: 0 }}
        frameRate={60}
        inspection={{ kind: 'Univers', name: 'Fiche Alpha', sections: [] }}
        onOpenSettings={() => {}}
        onOpenHelp={() => {}}
        onBack={onBack}
        onRecenter={() => undefined}
        flying={false}
        onToggleFlight={() => undefined}
        onApproach={() => undefined}
      />,
    )
    for (const text of ['Alpha', 'abc', '60']) {
      expect(screen.getByText(text)).toBeDefined()
    }
    fireEvent.click(screen.getByRole('button', { name: 'Inspecter' }))
    expect(screen.getByText('Fiche Alpha')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la fiche' }))
    expect(screen.queryByText('Fiche Alpha')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Masquer les informations' }))
    expect(screen.queryByText('abc')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Retour à la bibliothèque' }))
    expect(onBack).toHaveBeenCalled()
  })
})
