import { expect, test } from '@playwright/test'

test('one pickup, no preview blocks, pause and restart', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.locator('[data-level="0"]')).toHaveAttribute('aria-pressed', 'true')
  if (info.project.use.hasTouch) await page.getByRole('button', { name: 'Down' }).tap()
  else await page.keyboard.press('ArrowDown')
  await expect(page.locator('#pause')).toBeEnabled()
  await expect(page.locator('#pieces > :not(.head,.body,.food)')).toHaveCount(0)
  await expect(page.locator('#pieces .food')).toHaveCount(1)
  await page.locator('#pause').click()
  await page.getByText('Restart board').click()
  await expect(page.locator('#eaten')).toHaveText('0')
  await expect(page.locator('#pieces .head')).toHaveCount(1)
})
