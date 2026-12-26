// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PhotoPanel } from './PhotoPanel.tsx'

afterEach(cleanup)

describe('mode photo', () => {
  it('donne accès à la capture et à la sortie', () => {
    const capture = vi.fn()
    const close = vi.fn()
    render(
      <PhotoPanel capturing={false} failed={false} onCapture={capture} onClose={close} />,
    )
    const exit = screen.getByRole('button', { name: /Quitter/ })
    expect(document.activeElement).toBe(exit)
    fireEvent.click(screen.getByRole('button', { name: 'Capturer en PNG' }))
    fireEvent.click(exit)
    expect(capture).toHaveBeenCalledOnce()
    expect(close).toHaveBeenCalledOnce()
  })

  it('évite une nouvelle capture pendant l’export et affiche les erreurs', () => {
    const capture = vi.fn()
    render(<PhotoPanel capturing failed onCapture={capture} onClose={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Capture en cours…' }))
    expect(capture).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toContain('échoué')
  })
})
