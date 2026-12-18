import fs from 'node:fs/promises'
import { dirname } from 'node:path'
import { build } from 'esbuild'
import { NodeIO, Logger, Verbosity } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { dedup, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'
import { localBrowser } from '../shared/browser.mjs'

const input = process.argv.slice(2)
const save = async (name, data) => {
  await fs.mkdir(dirname(name), { recursive: true })
  await fs.writeFile(name, data)
}
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
})
const warnings = new Logger(Verbosity.WARN)
async function compact(src, key) {
  const d = await io.readBinary(src)
  d.setLogger(warnings)
  // Preserve metre-scale positions (railings and facade relief can be millimetres thick).
  // Geometry compression is lossless, and instances remain on the GPU.
  await d.transform(dedup())
  if (key === 'campus/overview' || key === 'campus/land') await d.transform(weld())
  for (const texture of d.getRoot().listTextures()) {
    const image = texture.getImage()
    if (!image) throw Error('Texture not embedded ' + key)
    const s = sharp(image)
    const { width, height } = await s.metadata()
    if (width * height < 5300) continue
    const stats = await s.stats()
    const encoded = stats.isOpaque
      ? await s.removeAlpha().jpeg({ quality: 89, chromaSubsampling: '4:4:4' }).toBuffer()
      : await s.png({ palette: true, quality: 95, effort: 4 }).toBuffer()
    if (encoded.length < image.length) {
      texture.setImage(encoded).setMimeType(stats.isOpaque ? 'image/jpeg' : 'image/png')
    }
  }
  d.createExtension(EXTMeshoptCompression).setRequired(true)
  const bytes = await io.writeBinary(d)
  const parsed = await io.readBinary(bytes)
  if (!parsed.getRoot().listMeshes().length) throw Error('No geometry ' + key)
  return bytes
}

const result = await build({
  entryPoints: ['tools/bake/browser.js'],
  format: 'iife',
  platform: 'browser',
  bundle: true,
  write: false,
  target: 'es2022',
})
const browser = await localBrowser(false)
try {
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 240))
  })
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 230)))
  await page.setContent('<!doctype html><meta charset="utf-8">')
  await page.addScriptTag({ content: result.outputFiles[0].text })
  if (errors.length) throw Error(errors.join(' '))
  const keys = await page.evaluate(() => window.baker.keys())
  const items = keys.filter((k) => !input.length || input.includes(k) || input.includes(k.split('/')[0]))
  if (!items.length) throw Error('Expected campus, rooms or full relative keys, e.g. rooms/pool')
  if (!input.length || input.includes('campus') || input.includes('campus/land')) {
    const { layout, ...catalog } = await page.evaluate(() => window.baker.site())
    await save('src/content/places.json', JSON.stringify(catalog, null, 2) + '\n')
    await save('public/navigation/footprints.json', JSON.stringify(layout))
    for (const far of [false, true]) {
      const b64 = await page.evaluate((far) => window.baker.mapImage(far), far)
      await save(
        'public/media/' + (far ? 'district' : 'campus') + '.webp',
        await sharp(Buffer.from(b64, 'base64')).webp({ quality: 92 }).toBuffer()
      )
    }
    const waves = await page.evaluate(() => window.baker.waveMap())
    await save('public/media/waves.png', Buffer.from(waves, 'base64'))
    const png = await page.evaluate(() => window.baker.mapTexture())
    await save(
      'public/media/shading.png',
      await sharp(Buffer.from(png, 'base64')).png({ palette: true, quality: 98, effort: 4 }).toBuffer()
    )
  }
  for (const key of items) {
    const n = await page.evaluate((s) => window.baker.buildUnit(s), key)
    if (errors.length) throw Error(errors.join(' '))
    const bytes = Buffer.alloc(n),
      size = 1572864
    for (let i = 0; i < n; i += size) {
      const part = await page.evaluate(([a, b]) => window.baker.readChunk(a, b), [i, i + size])
      Buffer.from(part, 'base64').copy(bytes, i)
    }
    const file = await compact(bytes, key)
    await save('public/models/' + key + '.glb', file)
    console.log(key, n, '->', file.length)
  }
} finally {
  await browser.close()
}
