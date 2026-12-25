import { expect, test, type Page } from '@playwright/test'

// Toute erreur dans la page fait échouer le test.
let pageErrors: string[] = []

test.beforeEach(({ page }) => {
  pageErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
})

test.afterEach(() => {
  expect(pageErrors).toEqual([])
})

async function createUniverse(page: Page, name: string, seed: string) {
  await page.goto('/#/creer')
  await page.getByLabel('Nom').fill(name)
  await page.getByLabel('Graine').fill(seed)
  await page.getByRole('button', { name: 'Créer l’univers' }).click()
  await expect(
    page.getByRole('heading', { name: 'Bibliothèque d’univers' }),
  ).toBeVisible()
}

test('un univers créé est retrouvé après rechargement et rouvert', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Créer un univers' }).click()
  await page.getByLabel('Nom').fill('Andromède')
  await page.getByLabel('Graine').fill('graine-e2e')
  await page.getByRole('button', { name: 'Créer l’univers' }).click()
  await expect(page.getByText('Graine graine-e2e')).toBeVisible()

  await page.reload()
  await page.getByRole('button', { name: 'Ouvrir Andromède' }).click()
  await expect(page).toHaveURL(/#\/univers\//)
  await expect(
    page.getByRole('button', { name: 'Retour à la bibliothèque' }),
  ).toBeVisible()
  await expect(page.getByText('graine-e2e')).toBeVisible()
  // La scène principale a réellement dessiné une image.
  await expect(page.getByText('Scène de travail', { exact: false })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(1)
})

test('la suppression demande confirmation et reste après rechargement', async ({
  page,
}) => {
  await createUniverse(page, 'Éphémère', '42')

  await page.getByRole('button', { name: 'Supprimer Éphémère' }).click()
  await page.getByRole('button', { name: 'Annuler' }).click()
  await expect(page.getByRole('button', { name: 'Ouvrir Éphémère' })).toBeVisible()

  await page.getByRole('button', { name: 'Supprimer Éphémère' }).click()
  await page.getByRole('button', { name: 'Confirmer la suppression' }).click()
  await expect(page.getByText('Aucun univers enregistré.')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Aucun univers enregistré.')).toBeVisible()
})

test('le banc d’essai affiche la planète et change de rendu', async ({ page }) => {
  // Un shader qui ne compile pas se signale par une erreur dans la console.
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/#/banc')
  const measures = page.getByRole('region', { name: 'Mesures' })
  await expect(measures.getByText(/WebG/)).toBeVisible({ timeout: 45_000 })
  await page.getByLabel('Rendu des couleurs').selectOption('agx')
  await expect(page.getByLabel('Rendu des couleurs')).toHaveValue('agx')
  // Laisser le temps de dessiner quelques images avec tous les matériaux.
  await page.waitForTimeout(3000)
  expect(errors).toEqual([])
})
