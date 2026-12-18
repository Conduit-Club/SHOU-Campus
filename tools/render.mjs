import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { serve } from './shared/server.mjs'

// Always capture the production viewer. A changed GLB and its poster should show
// the exact same camera, lighting and material. No original photography is needed.
const { rooms } = JSON.parse(await fs.readFile('src/content/rooms.json', 'utf8'))
const { highlights } = JSON.parse(await fs.readFile('src/content/places.json', 'utf8'))
const targets = process.argv.slice(2)
const all = !targets.length
const wanted = (group, id) => all || targets.includes(group) || targets.includes(group + '/' + id)
const files = new Map()
const issues = []
const tick = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
await serve(async (browser, url) => {
  const list = rooms.filter((r) => wanted('rooms', r.id))
  const stops = highlights.filter((id) => wanted('stops', id))
  if (!list.length && !stops.length && !targets.includes('cover'))
    throw Error('Use rooms, rooms/pool, stops, stops/heart or cover')
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1200 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) issues.push(m.text().slice(0, 250))
  })
  await page.goto(url + '?ui=0&quality=high&diagnostics=1' + (list.length ? '&room=' + list[0].id : ''))
  await page.waitForFunction(() => window.campusDiagnostics?.inspect().view.ready, null, { timeout: 25000 })
  await page.addStyleTag({ content: '.restore,.toast,.waiting{display:none!important}' })
  const paint = async () => {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    const png = await page.screenshot({ type: 'png', animations: 'disabled' })
    const rgb = await sharp(png).resize(55, 35).removeAlpha().raw().toBuffer()
    assert(Math.max(...rgb) - Math.min(...rgb) > 55, 'blank screenshot')
    assert.equal(issues.length, 0, issues[0])
    return png
  }
  for (const item of list) {
    const status = await page.evaluate(async (key) => {
      const s = window.campusDiagnostics
      await s.indoors(key)
      return s.inspect()
    }, item.id)
    assert(status.view.room === item.id && status.roomValid && status.view.angle === 0, item.id + ' unavailable')
    const png = await paint()
    files.set(
      'interiors/' + item.id + '.jpg',
      await sharp(png).resize(1920, 1200).jpeg({ quality: 89, progressive: true }).toBuffer()
    )
    files.set('rooms/' + item.id + '.jpg', await sharp(png).resize(364, 228).jpeg({ quality: 84 }).toBuffer())
    console.log('room', item.id)
  }
  if (stops.length || targets.includes('cover')) {
    if (list.length) await page.evaluate(() => window.campusDiagnostics.outside())
    await page.waitForFunction(() => !!window.campusDiagnostics?.inspect().detail, null, { timeout: 20000 })
    const site = async (id) => {
      await page.evaluate((k) => window.campusDiagnostics.choose(k, 'orbit', true), id)
      await tick(325)
      await page.waitForFunction(() => window.campusDiagnostics.inspect().detail.pending.length === 0)
      await tick(335)
      assert.equal(await page.evaluate(() => window.campusDiagnostics.inspect().detail.missing.length), 0)
      return paint()
    }
    for (const id of stops) {
      files.set(
        'stops/tile-' + id + '.jpg',
        await sharp(await site(id))
          .resize(422, 264)
          .jpeg({ quality: 86 })
          .toBuffer()
      )
      console.log('stop', id)
    }
    if (targets.includes('cover') || all) {
      await page.setViewportSize({ width: 1920, height: 1008 })
      const cover = await site('heart')
      files.set('../campus.jpg', await sharp(cover).resize(1600, 840).jpeg({ quality: 91 }).toBuffer())
      files.set('loading.jpg', await sharp(cover).resize(1200, 630).blur(6).jpeg({ quality: 72 }).toBuffer())
    }
  }
  await page.close()
})
for (const [name, bytes] of files) await fs.writeFile('public/media/' + name, bytes)
console.log('Updated', files.size, 'images')
