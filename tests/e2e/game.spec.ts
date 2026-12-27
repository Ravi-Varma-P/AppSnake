import { expect, test } from '@playwright/test'

test('play Free mode, load music, pause and restart', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('#mode')).toHaveText('Free')
  await expect(page.locator('#upload')).toBeVisible()
  const track = page.waitForResponse('**/fireflies.mp3', { timeout: 5000 })
  if (info.project.use.hasTouch) await page.getByRole('button', { name: 'Down' }).tap()
  else await page.keyboard.press('ArrowDown')
  expect((await track).ok()).toBeTruthy()
  await page.locator('#pause').click()
  await page.getByRole('button', { name: 'Audio' }).click()
  await expect(page.getByRole('slider')).toHaveCount(2)
  await page.getByRole('button', { name: 'Resume' }).click()
  await page.locator('#pause').click()
  await page.locator('#dialog').getByText('Restart').click()
  await expect(page.locator('#eaten')).toHaveText('0')
  await expect(page.locator('#play')).toBeVisible()
  expect(errors).toEqual([])
})

test('independent audio channels persist on reload', async ({ page }) => {
  await page.goto('/')
  const music = page.locator('#music')
  const effects = page.locator('#sound')
  await music.click()
  await expect(effects).toHaveAttribute('aria-pressed', 'true')
  await effects.click()
  await music.click()
  await page.reload()
  await expect(music).toHaveAttribute('aria-pressed', 'true')
  await expect(effects).toHaveAttribute('aria-pressed', 'false')
})

test('screenshot review works alongside the music player', async ({ page }) => {
  await page.goto('/')
  const music = page.locator('#music')
  await music.click()
  await music.click()
  const sample = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 600
    canvas.height = 1200
    const c = canvas.getContext('2d')!
    c.fillStyle = '#182030'
    c.fillRect(0, 0, 600, 1200)
    for (let i = 0; i < 24; i++) {
      c.fillStyle = '#ffcc55'
      c.fillRect(42 + i % 4 * 140, 125 + Math.floor(i / 4) * 162, 88, 88)
    }
    return canvas.toDataURL().split(',')[1]!
  })
  await page.locator('#photo').setInputFiles({
    name: 'synthetic.png', mimeType: 'image/png', buffer: Buffer.from(sample, 'base64')
  })
  await expect(page.locator('#apply')).toHaveText('Use 24 icons')
  await page.locator('#apply').click()
  await expect(page.locator('#upload')).toContainText('24 icons')
  await expect(music).toHaveAttribute('aria-pressed', 'true')
})
