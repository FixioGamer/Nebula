// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Hud } from './Hud.tsx'
import { QUIET_DELAY_MS } from './useQuiet.ts'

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

  it('s’estompe au repos et revient au moindre geste', () => {
    vi.useFakeTimers()
    render(
      <Hud
        fades
        sceneStatus="ready"
        universe={{ name: 'Alpha', seed: 'abc', createdAt: 0 }}
        frameRate={60}
        inspection={{ kind: 'Univers', name: 'Fiche Alpha', sections: [] }}
        onOpenSettings={() => {}}
        onOpenHelp={() => {}}
        onBack={() => {}}
        onRecenter={() => undefined}
        flying={false}
        onToggleFlight={() => undefined}
        onApproach={() => undefined}
      />,
    )
    const hud = screen.getByRole('main')
    act(() => {
      vi.advanceTimersByTime(QUIET_DELAY_MS)
    })
    expect(hud.classList.contains('quiet')).toBe(true)
    fireEvent.keyDown(window, { key: 'w' })
    expect(hud.classList.contains('quiet')).toBe(true)
    fireEvent.pointerMove(window)
    expect(hud.classList.contains('quiet')).toBe(false)
    vi.useRealTimers()
  })
})
