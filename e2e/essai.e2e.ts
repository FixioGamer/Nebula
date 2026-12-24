import { expect, test } from '@playwright/test'

test('échoue volontairement', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('texte absent')).toBeVisible()
})
