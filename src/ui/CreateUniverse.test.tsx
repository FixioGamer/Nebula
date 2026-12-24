// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CreateUniverse, type SubmitResult } from './CreateUniverse.tsx'

afterEach(cleanup)

function setup(result: SubmitResult) {
  const onSubmit = vi.fn(() => Promise.resolve(result))
  let draws = 0
  render(
    <CreateUniverse
      randomSeed={() => `graine-${++draws}`}
      onSubmit={onSubmit}
      onCancel={() => {}}
    />,
  )
  return onSubmit
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('formulaire de création', () => {
  it('envoie le nom et la graine choisie', () => {
    const onSubmit = setup({})
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Alpha' } })
    click('Tirer une autre graine')
    const seed = screen.getByLabelText<HTMLInputElement>('Graine').value
    click('Créer l’univers')
    expect(seed).not.toBe('graine-1')
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Alpha', seed })
  })

  it('affiche les erreurs et les échecs d’enregistrement', async () => {
    setup({ errors: { name: 'Nom manquant.' }, failed: true })
    click('Créer l’univers')
    expect(await screen.findByText('Nom manquant.')).toBeDefined()
    expect(screen.getByRole('alert')).toBeDefined()
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'A' } })
    expect(screen.queryByText('Nom manquant.')).toBeNull()
  })
})
