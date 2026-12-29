import AxeBuilder from '@axe-core/playwright'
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
  await expect(page.getByText('Aperçu orbital', { exact: false })).toBeVisible({
    timeout: 45000,
  })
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

test('le rendu se relance après une perte de la carte graphique', async ({ page }) => {
  await page.goto('/#/banc')
  const measures = page.getByRole('region', { name: 'Mesures' })
  const technique = measures.getByText(/WebG/)
  await expect(technique).toBeVisible({ timeout: 45_000 })
  // Seul WebGL permet de provoquer la perte à la demande.
  test.skip(!(await technique.innerText()).startsWith('WebGL'), 'WebGPU actif')

  // Texte évalué dans la page : ces tests sont compilés sans les types du DOM.
  await page.evaluate(
    `document.querySelector('canvas').getContext('webgl2')
      .getExtension('WEBGL_lose_context').loseContext()`,
  )
  await page.getByRole('button', { name: 'Relancer le rendu' }).click()
  await expect(technique).toBeVisible({ timeout: 45_000 })
  await expect(page.locator('canvas')).toHaveCount(1)
})

test('la scène d’univers repart après une perte de la carte graphique', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/#/creer')
  await page.getByLabel('Nom').fill('Panne')
  await page.getByRole('button', { name: 'Créer l’univers' }).click()
  await page.getByRole('button', { name: 'Ouvrir Panne' }).click()
  await expect(page.getByText('Aperçu orbital')).toBeVisible({ timeout: 45_000 })

  // Sans effet si la scène tourne en WebGPU : le test est alors sans objet.
  const lost = await page.evaluate(`(() => {
    const canvas = document.querySelector('canvas')
    const gl = canvas.getContext('webgl2')
    if (!gl) return false
    canvas.id = 'ancien'
    gl.getExtension('WEBGL_lose_context').loseContext()
    return true
  })()`)
  test.skip(!lost, 'WebGPU actif')

  await expect(page.locator('canvas:not(#ancien)')).toHaveCount(1)
  await expect(page.locator('#ancien')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('la caméra tourne autour de la scène et se recentre', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 960, height: 600 })
  // Sans animations, deux vues identiques donnent la même image.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/creer')
  await page.getByLabel('Nom').fill('Orbite')
  await page.getByLabel('Graine').fill('aurore')
  await page.getByRole('button', { name: 'Créer l’univers' }).click()
  await page.getByRole('button', { name: 'Ouvrir Orbite' }).click()
  await expect(page.getByText('Aperçu orbital')).toBeVisible({ timeout: 45_000 })
  // L'orbite de la lune évolue même quand les animations sont réduites.
  await page.getByRole('button', { name: 'Pause' }).click()
  await page.getByRole('button', { name: 'Masquer les informations' }).click()

  // Une bande au centre, loin des boutons et de l'horloge.
  const view = () =>
    page.screenshot({ clip: { x: 310, y: 170, width: 350, height: 175 } })
  // Sur une machine lente, la première image tarde : on attend une vue stable.
  let start = await view()
  await expect
    .poll(async () => {
      await page.waitForTimeout(500)
      const next = await view()
      const stable = next.equals(start)
      start = next
      return stable
    })
    .toBe(true)
  const moved = async () => !(await view()).equals(start)

  await page.mouse.move(400, 300)
  await page.mouse.down()
  await page.mouse.move(600, 360, { steps: 5 })
  await page.mouse.up()
  await expect.poll(moved).toBe(true)
  await page.getByRole('button', { name: 'Recentrer la vue' }).click()
  await expect.poll(moved).toBe(false)

  await page.locator('canvas').focus()
  await page.evaluate('document.activeElement.blur()')
  await page.keyboard.press('ArrowLeft')
  await expect.poll(moved).toBe(true)
  await page.getByRole('button', { name: 'Recentrer la vue' }).click()
  await expect.poll(moved).toBe(false)

  await page.mouse.move(600, 300)
  await page.mouse.wheel(0, -300)
  await expect.poll(moved).toBe(true)
  await page.getByRole('button', { name: 'Recentrer la vue' }).click()
  await expect.poll(moved).toBe(false)

  // Voyage : par le bouton, puis par double-clic sur l'objet.
  await page.getByRole('button', { name: 'Approcher l’objet' }).click()
  await expect.poll(moved).toBe(true)
  await page.getByRole('button', { name: 'Recentrer la vue' }).click()
  await expect.poll(moved).toBe(false)
  await page.mouse.dblclick(495, 285)
  await expect.poll(moved).toBe(true)
  // Le double-clic a aussi sélectionné l'objet : on retire le cercle.
  await page.evaluate('document.activeElement.blur()')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Recentrer la vue' }).click()
  await expect.poll(moved).toBe(false)

  // Vol libre : avancer au clavier, regarder à la souris, puis tout annuler.
  await page.getByRole('button', { name: 'Vol libre' }).click()
  await expect(page.locator('canvas')).toHaveCSS('cursor', 'grab')
  await expect(page.getByRole('button', { name: 'Revenir en orbite' })).toBeVisible()
  // Laisser passer un rendu de vol puis arrêter avant la capture.
  await page.keyboard.down('KeyW')
  await page.evaluate(
    'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))',
  )
  await page.keyboard.up('KeyW')
  await expect.poll(moved).toBe(true)
  await page.getByRole('button', { name: 'Recentrer la vue' }).click()
  await expect.poll(moved).toBe(false)
  await page.getByRole('button', { name: 'Vol libre' }).click()
  await expect(page.locator('canvas')).toHaveCSS('cursor', 'grab')
  await page.mouse.move(400, 300)
  await page.mouse.down()
  await page.mouse.move(600, 300, { steps: 5 })
  await page.mouse.up()
  await expect.poll(moved).toBe(true)
  await page.getByRole('button', { name: 'Revenir en orbite' }).click()
  await expect.poll(moved).toBe(false)
})

test('un objet se sélectionne au clic ou au clavier', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/creer')
  await page.getByLabel('Nom').fill('Choix')
  await page.getByLabel('Graine').fill('aurore')
  await page.getByRole('button', { name: 'Créer l’univers' }).click()
  await page.getByRole('button', { name: 'Ouvrir Choix' }).click()
  await expect(page.getByText('Aperçu orbital')).toBeVisible({ timeout: 45_000 })
  await page.getByRole('button', { name: 'Masquer les informations' }).click()
  const panel = page.getByRole('region', { name: 'Sélection' })
  const marker = page.locator('.selection-marker')
  const size = page.viewportSize()!
  const centre = { x: size.width / 2, y: size.height / 2 }

  await page.mouse.click(centre.x, centre.y)
  await expect(panel.getByRole('heading', { name: 'Planète rocheuse' })).toBeVisible()
  await expect(panel.getByText('Océans libres de glace')).toBeVisible()
  await expect(marker).toBeVisible()
  // Glisser fait tourner la vue sans toucher à la sélection.
  await page.mouse.move(centre.x, 120)
  await page.mouse.down()
  await page.mouse.move(centre.x + 150, 140, { steps: 5 })
  await page.mouse.up()
  await expect(panel).toBeVisible()
  // Un clic dans le vide l'annule.
  await page.mouse.click(40, size.height / 2)
  await expect(panel).toHaveCount(0)
  await expect(marker).toBeHidden()

  await page.evaluate('document.activeElement.blur()')
  await page.keyboard.press('Enter')
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
})

test('un univers se renomme et se retrouve par la recherche', async ({ page }) => {
  await createUniverse(page, 'Andromède', 'a-1')
  await createUniverse(page, 'Orion', 'o-2')
  await page.getByRole('button', { name: 'Renommer Orion' }).click()
  await page.getByLabel('Nouveau nom').fill('Cassiopée')
  await page.getByRole('button', { name: 'Enregistrer le nom' }).click()
  await expect(page.getByRole('button', { name: 'Ouvrir Cassiopée' })).toBeVisible()

  await page.reload()
  await page.getByRole('searchbox').fill('cassiopee')
  await expect(page.getByRole('button', { name: 'Ouvrir Cassiopée' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ouvrir Andromède' })).toHaveCount(0)
})

/** Défauts d'accessibilité détectables automatiquement. */
async function problems(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations.map(
    ({ id, nodes }) => `${id} : ${nodes.map((node) => node.target.join(' ')).join(', ')}`,
  )
}

test('les menus passent le contrôle d’accessibilité', async ({ page }) => {
  // Sans animations : la 3D logicielle de GitHub est lente.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  test.setTimeout(120_000)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Créer un univers' })).toBeVisible()
  expect(await problems(page)).toEqual([])
  await page.getByRole('button', { name: 'Paramètres' }).click()
  expect(await problems(page)).toEqual([])

  await createUniverse(page, 'Accès', '1')
  expect(await problems(page)).toEqual([])
})

test('les vues 3D passent le contrôle d’accessibilité', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  test.setTimeout(180_000)
  await createUniverse(page, 'Vue', '1')
  await page.getByRole('button', { name: 'Ouvrir Vue' }).click()
  await expect(page.getByText('Aperçu orbital')).toBeVisible({ timeout: 45_000 })
  expect(await problems(page)).toEqual([])

  await page.evaluate('document.activeElement.blur()')
  await page.keyboard.press('?')
  await expect(page.getByRole('dialog', { name: 'Commandes' })).toBeVisible()
  expect(await problems(page)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.goto('/#/banc')
  const measures = page.getByRole('region', { name: 'Mesures' })
  await expect(measures.getByText(/WebG/)).toBeVisible({ timeout: 45_000 })
  expect(await problems(page)).toEqual([])
})

test('la présentation d’accueil se ferme pour de bon et se revoit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const welcome = page.getByRole('region', { name: 'Bienvenue' })
  await expect(welcome).toBeVisible()
  await page.getByRole('button', { name: 'J’ai compris' }).click()
  await expect(welcome).toHaveCount(0)

  await page.reload()
  await expect(page.getByRole('button', { name: 'Revoir la présentation' })).toBeVisible()
  await expect(welcome).toHaveCount(0)
  await page.getByRole('button', { name: 'Revoir la présentation' }).click()
  await expect(welcome).toBeVisible()
})

test('l’interface s’efface au repos et revient au mouvement', async ({ page }) => {
  await page.goto('/#/creer')
  await page.getByLabel('Nom').fill('Repos')
  await page.getByRole('button', { name: 'Créer l’univers' }).click()
  await page.getByRole('button', { name: 'Ouvrir Repos' }).click()
  await expect(page.getByText('Aperçu orbital')).toBeVisible({ timeout: 45_000 })
  const actions = page.locator('main.hud > .actions')
  await expect(actions).toHaveCSS('opacity', '0', { timeout: 15_000 })
  await page.mouse.move(500, 300)
  await expect(actions).toHaveCSS('opacity', '1')
})

test('le banc propose des vues fixes et enregistre une capture', async ({ page }) => {
  await page.goto('/#/banc')
  const measures = page.getByRole('region', { name: 'Mesures' })
  await expect(measures.getByText(/WebG/)).toBeVisible({ timeout: 45_000 })
  await page.getByRole('button', { name: 'Comparer' }).click()
  await page.getByLabel('Vue', { exact: true }).selectOption('croissant')
  await expect(page.getByText('À juger', { exact: false })).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Enregistrer une capture' }).click()
  expect((await download).suggestedFilename()).toBe('nebula-croissant.png')
})

test('le mode photo masque les panneaux, garde le cadrage et exporte un PNG', async ({
  page,
}) => {
  // Le mode photo suspend la réduction de résolution, y compris sans GPU.
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 640, height: 420 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/banc')
  const measures = page.getByRole('region', { name: 'Mesures' })
  await expect(measures.getByText(/WebG/)).toBeVisible({ timeout: 45_000 })
  await page.getByRole('button', { name: 'Comparer' }).click()
  await page.getByLabel('Vue', { exact: true }).selectOption('croissant')
  const canvas = page.locator('canvas')
  await page.getByRole('button', { name: 'Mode photo', exact: true }).click()
  const photo = page.getByRole('main', { name: 'Mode photo' })
  await expect(photo).toBeVisible()
  await expect(measures).toBeHidden()
  await expect(page.getByRole('region', { name: 'Comparaison' })).toBeHidden()
  await expect(page.locator('.scenery')).toHaveClass(/photo-mode/)
  // La résolution revient au maximum du préréglage sans recréer la caméra.
  await expect(canvas).toHaveCount(1)
  expect(Number(await canvas.getAttribute('width'))).toBeGreaterThan(0)
  expect(Number(await canvas.getAttribute('height'))).toBeGreaterThan(0)
  const download = page.waitForEvent('download')
  await photo.getByRole('button', { name: 'Capturer en PNG' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('nebula-croissant.png')
  const header = await page.evaluate(async (url) => {
    const response = await fetch(url)
    return Array.from(new Uint8Array(await response.arrayBuffer()).slice(0, 24))
  }, file.url())
  const png = Buffer.from(header)
  expect(png.subarray(1, 4).toString()).toBe('PNG')
  expect(png.readUInt32BE(16)).toBe(640)
  expect(png.readUInt32BE(20)).toBe(420)
  await page.keyboard.press('Escape')
  await expect(photo).toBeHidden()
  await expect(measures).toBeVisible()
  await expect(page.getByLabel('Vue', { exact: true })).toHaveValue('croissant')
  await expect(
    page.getByRole('button', { name: 'Mode photo', exact: true }),
  ).toBeFocused()
  await expect(canvas).toHaveCount(1)
})

test('le crépuscule conserve le canevas et permet le retour en orbite', async ({
  page,
}) => {
  test.setTimeout(150000)
  await page.setViewportSize({ width: 800, height: 500 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await createUniverse(page, 'Horizon', 'aurore')
  await page.getByRole('button', { name: 'Ouvrir Horizon' }).click()
  const twilight = page.getByRole('button', { name: 'Voir le crépuscule' })
  await expect(twilight).toBeVisible({ timeout: 75000 })
  await page.evaluate("document.querySelector('canvas').id='orbite'")
  await twilight.click()
  await expect(page.getByRole('button', { name: 'Revenir en orbite' })).toBeVisible()
  await expect(page.locator('canvas#orbite')).toBeVisible()
  await page.getByRole('button', { name: 'Recentrer la vue' }).click()
  await expect(page.getByRole('button', { name: 'Vol libre' })).toBeVisible()
  await expect(page.locator('canvas#orbite')).toBeVisible()
})

test('la lune rejoint le champ de vision et sa fiche décrit l’orbite', async ({
  page,
}) => {
  test.setTimeout(150000)
  await page.setViewportSize({ width: 960, height: 600 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await createUniverse(page, 'Satellite', 'nebula')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Ouvrir Satellite').click()
  await expect(button('Voir la lune')).toBeVisible({ timeout: 75000 })
  await button('Pause').click()
  await button('Voir la lune').click()
  await expect(button('Revenir en orbite')).toBeVisible()
  await expect(button('Reprendre')).toBeVisible()
  await button('Inspecter').click()
  await expect(page.getByText('Période orbitale')).toBeVisible()
  await expect(page.getByText('Disque dégagé')).toBeVisible()
  await expect(page.getByText('Diamètre apparent')).toBeVisible()
  await button('Fermer la fiche').click()
  await button('Recentrer la vue').click()
  await expect(button('Vol libre')).toBeVisible()
})

for (const [seed, command, altitude] of [
  ['nebula', 'Survoler la surface', '3,5 km'],
  ['delta', 'Survoler les nuages', '105 km'],
] as const) {
  test('survol local · ' + seed, async ({ page }) => {
    test.setTimeout(150000)
    await page.setViewportSize({ width: 960, height: 600 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await createUniverse(page, 'Survol', seed)
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await button('Ouvrir Survol').click()
    await expect(button(command)).toBeVisible({ timeout: 75000 })
    await button(command).click()
    await expect(page.locator('canvas')).toHaveCSS('cursor', 'grab')
    const reading = page.getByText(altitude, { exact: true })
    await expect(reading).toBeVisible()
    await page.keyboard.down('ArrowUp')
    await page.evaluate(
      'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))',
    )
    await page.keyboard.up('ArrowUp')
    await expect(reading).toBeVisible()
    await page.keyboard.down('Space')
    try {
      await expect(reading).toHaveCount(0)
    } finally {
      await page.keyboard.up('Space')
    }
    await button('Recentrer la vue').click()
    await expect(button('Vol libre')).toBeVisible()
  })
}

test('les mondes partagent l’horloge et retrouvent leur adresse', async ({ page }) => {
  test.setTimeout(300000)
  await page.setViewportSize({ width: 960, height: 680 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await createUniverse(page, 'Voyage', 'nebula')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Ouvrir Voyage').click()
  const ready = async (name: string) =>
    expect(button(name)).toBeVisible({ timeout: 90000 })
  await ready('Survoler la surface')
  await button('Pause').click()
  const date = await page.locator('.time-value').innerText()
  await button('Mondes').click()
  await button('Système suivant').click()
  await expect(page.getByText('Système 2', { exact: true })).toBeVisible()
  await button('Système précédent').click()
  await page.getByRole('button', { name: /Planète 7 · Géante gazeuse/ }).click()
  await ready('Survoler les nuages')
  await expect(page.locator('.time-value')).toHaveText(date)
  await button('Inspecter').click()
  await expect(page.getByText('Caméra → centre lunaire')).toBeVisible()
  await button('Fermer la fiche').click()
  await button('Mondes').click()
  await page.getByRole('button', { name: /Planète 1 · Monde désertique/ }).click()
  await ready('Survoler la surface')
  await expect(page.locator('.time-value')).toHaveText(date)
  await expect(page.getByText('G1 · S1 · P1 · Monde désertique')).toBeVisible()
})

test('une manette standard sélectionne un monde puis le désélectionne', async ({
  page,
}) => {
  test.setTimeout(150000)
  await page.setViewportSize({ width: 900, height: 630 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await createUniverse(page, 'Manette', 'nebula')
  await page.getByRole('button', { name: 'Ouvrir Manette' }).click()
  await expect(page.getByText('Aperçu orbital')).toBeVisible({ timeout: 75000 })
  await page.evaluate(`(() => {
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [
        {
          connected: true,
          mapping: 'standard',
          axes: [0, 0, 0, 0],
          buttons: [0, 1].map((i) => ({
            value: document.body.dataset.pad === String(i) ? 1 : 0,
          })),
        },
      ],
    })
    document.body.dataset.pad = '0'
    window.dispatchEvent(new Event('gamepadconnected'))
  })()`)
  const panel = page.getByRole('region', { name: 'Sélection' })
  await expect(panel).toBeVisible()
  await page.evaluate(`(() => {
    document.body.dataset.pad = '1'
  })()`)
  await expect(panel).toBeHidden()
})

test('Notre Univers permet de remonter le temps et de changer de planète', async ({
  page,
}) => {
  await page.goto('/#/notre-univers')
  const date = page.getByLabel('Date UTC')
  await page.getByRole('button', { name: 'An 1250' }).click()
  await expect(date).toHaveValue('1250-01-01')
  await page.getByRole('button', { name: 'Saturne' }).click()
  await expect(page.getByRole('heading', { name: 'Saturne' })).toBeVisible()
  await page.getByRole('button', { name: 'Reculer' }).click()
  await expect(date).toHaveValue(/^1249-/)
  await page.getByRole('button', { name: 'Pause' }).click()
  await date.fill('2000-01-01')
  await page.getByRole('button', { name: 'Avancer' }).click()
  await expect(date).not.toHaveValue('2000-01-01')
  await page.getByRole('button', { name: 'Accueil' }).click()
  await expect(page.getByRole('button', { name: 'Créer un univers' })).toBeVisible()
})

test('Chronologie du Big Bang aux archives futures', async ({ page }) => {
  await page.goto('/#/notre-univers')
  await page.getByText('Voyage dans le temps').click()
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Big Bang').click()
  await expect(button('Reculer')).toBeDisabled()
  await button('Avancer').click()
  await expect(button('Reculer')).toBeEnabled()
  await button('Pause').click()
  await page.getByRole('spinbutton').fill('-776')
  await button('Aller').click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('An 1250')
  await page.getByLabel('Chapitre', { exact: true }).selectOption('250')
  await expect(page.getByRole('heading', { name: 'Les ports lunaires' })).toBeVisible()
  await button('+12 milliards').click()
  await expect(button('Avancer')).toBeDisabled()
  await button('Reculer').click()
  await expect(button('Avancer')).toBeEnabled()
})

test('Surface rocheuse et niveaux de détail', async ({ page }) => {
  test.setTimeout(200_000)
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Shader Error')) errors.push(message.text())
  })
  await page.goto('/#/surface')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await expect(button('Ultra')).toHaveAttribute('aria-pressed', 'true', {
    timeout: 60000,
  })
  await page.locator('canvas').dblclick({ position: { x: 400, y: 400 } })
  await expect(page.getByText('Retour au point de vue')).toBeVisible()
  await expect(button('PNG 8K')).toBeEnabled()
  await button('Retour au point de vue').click()
  await button('Macro sable').click()
  await expect(page.getByText('1 mm', { exact: true })).toBeVisible({ timeout: 60000 })
  await page.mouse.move(400, 310)
  await page.mouse.wheel(0, -2000)
  await expect(page.getByText('0,25 mm', { exact: true })).toBeVisible({ timeout: 60000 })
  await button('Au ras du sol').click()
  await expect(button('Macro sable')).toHaveAttribute('aria-pressed', 'false')
  const width = await page.locator('canvas').getAttribute('width')
  await button('Standard').click()
  await expect(page.locator('canvas')).not.toHaveAttribute('width', width!)
  await button('Élevé').click()
  await button('Ultra').click()
  await expect(page.locator('canvas')).toHaveAttribute('width', width!)
  await button('Masquer').click()
  await page.keyboard.press('Escape')
  await button('Debout').click()
  await page.getByText('← Accueil').click()
  await expect(button('Explorer le sol')).toBeVisible()
  expect(errors).toEqual([])
})

test('Surface indisponible puis relance sans anticrénelage', async ({ page }) => {
  test.setTimeout(180000)
  await page.addInitScript(`{
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(type, options){
 if(type==='webgl2' && (options?.antialias || !document.body?.dataset.retry))return null
 return get.apply(this,arguments)
 }
 }`)
  await page.goto('/#/surface')
  await expect(page.getByRole('alert')).toContainText('Le navigateur refuse WebGL 2')
  await expect(
    page.getByRole('img', { name: 'Aster debout et au ras du sol' }),
  ).toBeVisible()
  await page.evaluate("document.body.dataset.retry = '1'")
  await page.getByText('Réessayer en mode léger').click()
  await expect(page.getByRole('button', { name: 'Standard' })).toHaveAttribute(
    'aria-pressed',
    'true',
    { timeout: 60000 },
  )
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('Mont Blanc, quatre points de vue et qualité réglable', async ({ page }) => {
  test.setTimeout(240000)
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Shader Error')) errors.push(message.text())
  })
  await page.setViewportSize({ width: 720, height: 480 })
  await page.goto('/#/mont-blanc')
  const quality = page.getByRole('slider')
  await expect(quality).toBeVisible({ timeout: 90000 })
  await expect(quality).toHaveValue('10')
  await quality.press('Home')
  await expect(quality).toHaveValue('0')
  await expect(page.locator('canvas')).toHaveAttribute('width', '468')
  await quality.press('End')
  await expect(page.locator('canvas')).toHaveAttribute('width', '1440')
  for (const name of ['Vue est', 'Panorama', 'Téléobjectif', 'Face nord']) {
    const btn = page.getByRole('button', { name })
    await btn.click()
    await expect(btn).toHaveAttribute('aria-pressed', 'true')
  }
  await page.getByText('Masquer').click()
  await page.keyboard.press('Escape')
  await expect(quality).toBeVisible()
  expect(errors).toEqual([])
})
