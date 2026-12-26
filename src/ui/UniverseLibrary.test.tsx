// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UniverseLibrary, type LibraryState } from './UniverseLibrary.tsx'

afterEach(cleanup)

function setup(state: LibraryState) {
  const handlers = {
    onDelete: vi.fn(),
    onRename: vi.fn(),
    onRetry: vi.fn(),
    onBack: vi.fn(),
    onCreate: vi.fn(),
    onOpen: vi.fn(),
  }
  render(<UniverseLibrary state={state} {...handlers} />)
  return handlers
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('bibliothèque d’univers', () => {
  const ready: LibraryState = {
    status: 'ready',
    universes: [{ id: 'universe:a', name: 'Alpha', seed: 's', createdAt: 0 }],
    unreadable: 0,
  }

  it('demande confirmation avant de supprimer', () => {
    const { onDelete } = setup(ready)
    click('Supprimer Alpha')
    click('Annuler')
    expect(onDelete).not.toHaveBeenCalled()
    click('Supprimer Alpha')
    click('Confirmer la suppression')
    expect(onDelete).toHaveBeenCalledWith('universe:a')
  })

  it('ouvre l’univers choisi', () => {
    const { onOpen } = setup(ready)
    click('Ouvrir Alpha')
    expect(onOpen).toHaveBeenCalledWith('universe:a')
  })

  it('renomme, et refuse un nom vide', () => {
    const { onRename } = setup(ready)
    click('Renommer Alpha')
    const field = screen.getByLabelText('Nouveau nom')
    fireEvent.change(field, { target: { value: '  ' } })
    click('Enregistrer le nom')
    expect(screen.getByRole('alert').textContent).toContain('Donnez un nom')
    fireEvent.change(field, { target: { value: 'Bêta' } })
    click('Enregistrer le nom')
    expect(onRename).toHaveBeenCalledWith('universe:a', 'Bêta')
  })

  it('filtre la liste', () => {
    setup(ready)
    const search = screen.getByLabelText('Rechercher un nom ou une graine')
    fireEvent.change(search, { target: { value: 'zzz' } })
    expect(screen.queryByRole('button', { name: 'Ouvrir Alpha' })).toBeNull()
    expect(screen.getByRole('status').textContent).toContain('0 sur 1')
  })

  it('propose de réessayer après un échec', () => {
    const { onRetry } = setup({ status: 'failed' })
    click('Réessayer')
    expect(onRetry).toHaveBeenCalled()
  })
})
