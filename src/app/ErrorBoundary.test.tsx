// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary.tsx'

afterEach(cleanup)

function Broken(): never {
  throw new Error('panne de test')
}

describe('écran d’erreur', () => {
  it('affiche le contenu quand tout va bien', () => {
    render(<ErrorBoundary>contenu</ErrorBoundary>)
    expect(screen.getByText('contenu')).toBeDefined()
  })

  it('remplace un affichage en panne par un message', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Recharger' })).toBeDefined()
  })
})
