import { expect, test } from '@playwright/test'

test('load locally, open instructions and return', async ({ page, baseURL }, info) => {
  const external: string[] = []
  page.on('request', req => {
    if (new URL(req.url()).origin !== baseURL) external.push(req.url())
  })
  await page.goto('/controls.html')
  await expect(page.getByRole('heading',{ name: 'AppSnake' })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0))).toBe(true)
  if (process.env.SNAPSHOTS) await page.screenshot({ path: process.env.SNAPSHOTS + '/' + info.project.name + '.png' })
  await page.getByRole('button',{name:'How to play'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByText('Got it').click()
  await expect(page.getByRole('dialog')).toBeHidden()
  expect(external).toEqual([])
})

test('controls fit and recognize all directions', async ({page}, info) => {
  const open = page.getByRole('button', {name:'Test controls'})
  await page.goto('/controls.html')
  await open.click()
  const pad = page.getByRole('group', {name:'Direction pad'})
  const output = page.locator('output')
  if (info.project.use.hasTouch) {
    await expect(pad).toBeVisible()
    await expect(page.getByRole('button',{name:'Down'})).toBeInViewport({ratio:1})
    for (const name of ['Up','Left','Right']) {
      await page.getByRole('button',{name,exact:true}).tap()
      await expect(output).toHaveText(name)
    }
    const surface = await page.locator('#surface').boundingBox()
    if (!surface) throw new Error('Missing input surface')
    await page.mouse.move(surface.x + 60,surface.y + 18)
    await page.mouse.down()
    await page.mouse.move(surface.x + 60,surface.y + 64)
    await page.mouse.up()
    await expect(output).toHaveText('Down')
  } else {
    await expect(pad).toBeHidden()
    await expect(page.getByText('Use arrow keys or WASD')).toBeVisible()
    for (const key of ['w','ArrowLeft','D','ArrowDown']) await page.keyboard.press(key)
  }
  await expect(page.getByText('All four directions work!')).toBeVisible()
  await expect(page.getByText('Back to home')).toBeInViewport({ratio:1})
  if (process.env.SNAPSHOTS) await page.screenshot({ path: process.env.SNAPSHOTS + '/check-' + info.project.name + '.png' })
  await page.getByText('Back to home').click()
  await open.click()
  await expect(output).toHaveText('Waiting for input')
})
