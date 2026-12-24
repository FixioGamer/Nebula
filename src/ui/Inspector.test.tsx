// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Inspector } from './Inspector.tsx'

afterEach(cleanup)

describe('inspecteur', () => {
  it('affiche la fiche reçue et se ferme', () => {
    const onClose = vi.fn()
    render(
      <Inspector
        inspection={{
          kind: 'Objet',
          name: 'X',
          sections: [{ title: 'S', properties: [{ label: 'Masse', value: '1' }] }],
        }}
        onClose={onClose}
      />,
    )
    expect(screen.getByText('Masse')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la fiche' }))
    expect(onClose).toHaveBeenCalled()
  })
})
