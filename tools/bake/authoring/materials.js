import * as T from 'three'
import { rng, lerp } from './geometry.js'

export function canvas(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })
}
export function texture(ctx, periodX = 1, periodY = periodX, repeat = true) {
  const tex = new T.CanvasTexture(ctx.canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  if (repeat) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(1 / periodX, 1 / periodY)
  }
  return tex
}
export function noiseField(seed, n = 128) {
  const rand = rng(seed),
    a = new Float32Array(n * n).map(() => rand())
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j
    const U = u * u * (3 - 2 * u),
      V = v * v * (3 - 2 * v)
    const base = (j & (n - 1)) * n,
      next = ((j + 1) & (n - 1)) * n,
      u0 = i & (n - 1),
      u1 = (i + 1) & (n - 1)
    return lerp(lerp(a[base + u0], a[base + u1], U), lerp(a[next + u0], a[next + u1], U), V)
  }
}
function grain(ctx, strength, seed = 93) {
  const random = rng(seed),
    W = ctx.canvas.width,
    H = ctx.canvas.height
  const pix = ctx.getImageData(0, 0, W, H),
    data = pix.data
  for (let i = 0; i < data.length; i += 4) {
    const f = (0.55 - random() * 0.72 - random() * 0.38) * strength
    data[i] += f
    data[i + 1] += f
    data[i + 2] += f
  }
  ctx.putImageData(pix, 0, 0)
}
function blockMap(w, h, nx, ny, periodX, periodY, seam, step, variation, noise, stagger = 0) {
  const ctx = canvas(w, h),
    a = w / nx,
    b = h / ny,
    r = rng(nx * 83 + ny)
  ctx.fillStyle = 'rgb(' + seam + ',' + seam + ',' + seam + ')'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < ny; i++)
    for (let j = -1; j < nx; j++) {
      const x = (j + stagger * (i % 2)) * a,
        y = i * b
      const k = Math.round(241 - (r() - 0.33) * variation)
      ctx.fillStyle = 'rgb(' + k + ',' + k + ',' + k + ')'
      ctx.fillRect(x + step, y + step, a - step, b - step)
      ctx.fillStyle = 'rgba(255,255,252,.34)'
      ctx.fillRect(x + step, y + step, a - step, step * 0.68)
      ctx.fillStyle = 'rgba(50,40,30,.085)'
      ctx.fillRect(x + step, y + b - step, a - step, step * 0.75)
    }
  grain(ctx, noise)
  return texture(ctx, periodX, periodY)
}
function metalRoof() {
  const g = canvas(512),
    r = rng(771)
  g.fillStyle = '#e0e1e4'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 128; i++) {
    g.fillStyle = 'rgba(62,61,65,' + r() * 0.22 + ')'
    g.fillRect(i * 4, 0, 2, 512)
  }
  for (let i = 0; i < 8; i++) {
    g.fillStyle = '#a2a5aa'
    g.fillRect(i * 64, 0, 3, 512)
    g.fillStyle = '#fafafa'
    g.fillRect(i * 64 + 3, 0, 3, 512)
    g.fillStyle = 'rgba(24,14,14,.17)'
    g.fillRect(0, i * 64, 512, 1)
  }
  grain(g, 22)
  return texture(g, 4.8)
}
function graniteMap() {
  const N = 512,
    g = canvas(N),
    r = rng(6468)
  const broad = noiseField(517, 8),
    fine = noiseField(713, 64),
    fleck = noiseField(123, 256)
  const pix = g.createImageData(N, N),
    d = pix.data
  for (let y = 0, i = 0; y < N; y++)
    for (let x = 0; x < N; x++, i += 4) {
      const warp = broad(x / 64, y / 64) * 1.38
      const layers = broad(x / 32 + y / 16, warp + y / 64)
      const quartz = fine(x / 8 + warp, y / 8),
        grain = fleck(x * 0.5 + quartz, y * 0.5)
      const v =
        188 +
        34 * (warp - 0.68) +
        42 * (layers - 0.5) +
        28 * (quartz - 0.5) +
        53 * (grain - 0.5) +
        42 * (r() - 0.5)
      const k = grain < 0.19 ? -63 : layers > 0.78 && quartz > 0.52 ? 27 : 0
      d[i] = v + k + 3
      d[i + 1] = v + k
      d[i + 2] = v + k - 6
      d[i + 3] = 255
    }
  g.putImageData(pix, 0, 0)
  return texture(g, 3.9)
}
function grassMap(size = 1024) {
  const g = canvas(size),
    r = rng(96),
    f = noiseField(31, size / 32)
  const p = g.createImageData(size, size),
    d = p.data
  for (let y = 0, i = 0; y < size; y++)
    for (let x = 0; x < size; x++, i += 4) {
      const n = f(x / 32, y / 32) * 0.33 + f(x / 8, y / 8) * 0.27 + f(x / 2, y / 2) * 0.18 + r() * 0.22
      const m = (n - 0.5) * 155
      d[i] = 216 + m * 1.25
      d[i + 1] = 228 + m * 0.88
      d[i + 2] = 182 + m * 1.12
      d[i + 3] = 255
    }
  g.putImageData(p, 0, 0)
  const scale = size / 1024
  for (let i = 0; i < 95000 * scale * scale; i++) {
    const x = r() * size,
      y = r() * size
    g.strokeStyle = r() > 0.45 ? 'rgba(249,247,190,.4)' : 'rgba(51,76,18,.25)'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + r() * 3 - 1.5, y - r() * 4)
    g.stroke()
  }
  return texture(g, 14 * scale)
}
// A small tile for the close view of a clipped hedge. Laminae turn
// in pairs, with one face in shade. Continue each spray across seams.
function hedgeMap() {
  const size = 256,
    g = canvas(size),
    rand = rng(5426)
  const noise = noiseField(735, 8)
  g.fillStyle = '#625d53'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 1050; i++) {
    const x = rand() * size,
      y = rand() * size
    const rot = rand() * Math.PI * 2
    const tone = 130 + rand() * 82 + noise(x / 32, y / 32) * 60
    const scale = 0.62 + rand() * 0.62
    for (const dx of [0, x < size / 2 ? size : -size])
      for (const dy of [0, y < size / 2 ? size : -size]) {
        if ((dx && Math.abs(x - size / 2) < size / 2 - 27) || (dy && Math.abs(y - size / 2) < size / 2 - 27))
          continue
        g.save()
        g.translate(x + dx, y + dy)
        g.rotate(rot)
        g.scale(scale, scale)
        for (let j = 0; j < 4; j++) {
          g.rotate(2.34)
          const k = Math.floor(tone * (0.74 + 0.092 * j))
          const side = (f) =>
            'rgb(' + Math.round(k * f) + ',' + Math.round(k * f * 0.98) + ',' + Math.round(k * f * 0.89) + ')'
          g.beginPath()
          g.moveTo(0, 0)
          g.quadraticCurveTo(6, -6, 13, 0)
          g.quadraticCurveTo(6, 5, 0, 0)
          g.fillStyle = side(0.62)
          g.strokeStyle = '#544f47'
          g.lineWidth = 0.7
          g.stroke()
          g.fill()
          g.beginPath()
          g.moveTo(0, 0)
          g.quadraticCurveTo(6, -6, 13, 0)
          g.fillStyle = side(1.08)
          g.fill()
        }
        g.restore()
      }
  }
  return texture(g, 1.85)
}
export const C = {
  sand: 0xe7d7c1,
  stone: 0xd7c4ac,
  trim: 0xf7ecda,
  ivory: 0xf1e9d7,
  brick: 0x81796e,
  coal: 0x6f655e,
  base: 0x978b7e,
  black: 0x25262a,
  bronze: 0x423932,
  bars: 0x31343b,
  alu: 0xb8b6ad,
  dark: 0x343740,
  tile: 0x504f57,
  zinc: 0x737780,
  teal: 0x426575,
  glass: 0x537785,
  blue: 0x69909f,
  lite: 0x90aeb6,
  wood: 0x985b37,
  pave: 0xc6c1b9,
  lightPave: 0xdbd6cb,
  border: 0xb7b0a4,
  grass: 0x8fa771,
}

export function materials() {
  const m = {}
  const mat = (key, options = {}) => {
    const b = new T.MeshStandardMaterial({
      name: key,
      roughness: 0.85,
      metalness: 0.015,
      vertexColors: true,
      ...options,
    })
    return (m[key] = b)
  }
  const brick = blockMap(512, 512, 8, 26, 2.1, 2.1, 159, 1.35, 27, 22, 0.5)
  const ashlar = blockMap(512, 512, 4, 9, 2.71, 2.67, 129, 1.79, 24, 32, 0.5)
  const slateBlocks = blockMap(256, 256, 6, 18, 1.12, 1.011, 144, 1.06, 94, 37, 0.5)
  const stone = blockMap(512, 512, 4, 5, 3.6, 3.6, 163, 1.25, 13, 14)
  const concrete = blockMap(512, 512, 2, 2, 5, 5, 202, 0.65, 14, 28)
  const brickPave = blockMap(512, 512, 6, 12, 3.6, 3.6, 133, 1.32, 32, 28, 0.5)
  const pave = blockMap(1024, 1024, 10, 20, 8, 8, 127, 1.6, 27, 26, 0.5)
  const slate = blockMap(512, 512, 12, 16, 3.6, 3.6, 132, 1.55, 36, 31)
  const roof = metalRoof()
  mat('ashlar', { map: ashlar, bumpMap: ashlar, bumpScale: 0.059, roughness: 0.8 })
  mat('brick', { map: brick, bumpMap: brick, bumpScale: 0.078 })
  mat('slateBlocks', { map: slateBlocks, bumpMap: slateBlocks, bumpScale: 0.029, roughness: 0.89 })
  mat('stone', { map: stone, bumpMap: stone, bumpScale: 0.055, roughness: 0.78 })
  mat('solid')
  mat('metal', { roughness: 0.43, metalness: 0.43 })
  mat('concrete', { map: concrete, bumpMap: concrete, bumpScale: 0.048 })
  mat('roof', { map: roof, bumpMap: roof, bumpScale: 0.115, roughness: 0.62, metalness: 0.16, side: T.DoubleSide })
  mat('tile', { map: slate, bumpMap: slate, bumpScale: 0.065, roughness: 0.74 })
  mat('glass', { roughness: 0.22, metalness: 0.26, side: T.DoubleSide })
  mat('glassWarm', { roughness: 0.2, metalness: 0.22, side: T.DoubleSide })
  mat('skylight', { roughness: 0.28, metalness: 0.38, side: T.DoubleSide })
  mat('light', { emissive: 0xffefd2, emissiveIntensity: 0.2 })
  mat('lightTall', { emissive: 0xffcd91, emissiveIntensity: 0.0 })
  mat('grass', { map: grassMap(), roughness: 1 })
  mat('hedge', { map: hedgeMap(), roughness: 1 })
  // Small beds use a shorter repeat at the same texel density. This keeps
  // the full field texture out of the housing and teaching layers.
  mat('garden', { map: grassMap(512), roughness: 1 }).userData.noShadow = true
  mat('pave', { map: pave, bumpMap: pave, bumpScale: 0.085 })
  mat('pavers', { map: brickPave, bumpMap: brickPave, bumpScale: 0.064 })
  mat('road', { map: concrete, roughness: 0.85 })
  const rock = graniteMap()
  mat('rock', { map: rock, bumpMap: rock, bumpScale: 0.073, roughness: 0.89 })
  mat('ground', { roughness: 0.96 })
  mat('leafSmall', { roughness: 0.91, side: T.DoubleSide })
  for (const key of ['grass', 'pave', 'pavers', 'road', 'ground']) m[key].userData.noShadow = true
  return m
}

export function signMaterial(
  m,
  key,
  text,
  color,
  font = 'KaiTi, STKaiti, serif',
  gap = 0,
  weight = 'bold',
  size = 160
) {
  const width = text.length * (size + gap) - gap + 16,
    height = Math.round(size * 1.225)
  const g = canvas(width, height)
  g.font = weight + ' ' + size + 'px ' + font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = color
  Array.from(text).forEach((ch, i) => g.fillText(ch, 8 + size * 0.5 + i * (size + gap), height * 0.52))
  const tex = texture(g, 1, 1, false)
  m[key] = new T.MeshStandardMaterial({
    name: text,
    map: tex,
    alphaTest: 0.25,
    side: T.DoubleSide,
    roughness: 0.54,
    metalness: 0.28,
    emissive: new T.Color(color),
    emissiveIntensity: 0.2,
  })
  return width / height
}
export function sign(g, key, x, y, z, w, h) {
  g.face(
    key,
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    0xffffff,
    [0, 0, 1, 0, 1, 1, 0, 1]
  )
}
