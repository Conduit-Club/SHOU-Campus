import { canvas, texture } from './materials.js'
import { rng } from './geometry.js'

// The museum uses the wording on each tablet, including the shorter
// third name. Dates mark the change represented by the corresponding gate.
export const history = [
  [1912, '江苏省立水产学校', 'moon'],
  [1928, '国立中央大学农学院水产学校', 'arch'],
  [1947, '上海市吴淞水产专科学校', 'triple'],
  [1952, '上海水产学院', 'split'],
  [1972, '厦门水产学院', 'triple'],
  [1985, '上海水产大学', 'arch'],
  [2008, '上海海洋大学', 'moon'],
]

const size = 1536,
  column = 176,
  right = 7 * column
const key = 'gateInscriptions'

// The seven vertical boards and the dates share one atlas. Leave a
// margin around each panel so the mipmaps stay dark along its edges.
function lettering(mats) {
  const ctx = canvas(size, 1024),
    r = rng(1912)
  ctx.fillStyle = '#403931'
  ctx.fillRect(0, 0, size, 1024)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  history.forEach(([year, title], i) => {
    const x = i * column
    const grain = ctx.createLinearGradient(x, 0, x + column, 0)
    grain.addColorStop(0, '#3f3024')
    grain.addColorStop(0.42, '#60452f')
    grain.addColorStop(1, '#3b3027')
    ctx.fillStyle = grain
    ctx.fillRect(x, 0, column, 1024)
    for (let k = 0; k < 180; k++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(255,204,169,.055)' : 'rgba(12,10,9,.14)'
      ctx.fillRect(x + r() * column, r() * 1024 - 330, 1 + r() * 3, 40 + r() * 790)
    }
    const pitch = 936 / title.length
    ctx.font = 'bold ' + Math.min(121, pitch * 0.926) + 'px KaiTi, STKaiti, serif'
    ctx.shadowColor = '#17110a'
    ctx.shadowOffsetX = 3
    ctx.shadowOffsetY = 4
    ctx.shadowBlur = 2
    ctx.fillStyle = '#efcd7d'
    Array.from(title).forEach((c, j) => ctx.fillText(c, x + column / 2, 45 + (j + 0.5) * pitch))
    ctx.shadowBlur = 0
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = '#595a57'
    ctx.fillRect(right, 144 * i, size - right, 144)
    ctx.font = 'bold 75px Arial, sans-serif'
    ctx.fillStyle = '#c9c6b9'
    ctx.fillText(year + '年', right + 152, i * 144 + 76, 266)
  })
  const mat = mats.stone.clone()
  mat.map = texture(ctx, 1, 1, false)
  mat.bumpMap = null
  mat.emissiveMap = mat.map
  mat.emissive.setHex(0xffe9cd)
  mat.emissiveIntensity = 0.082
  mat.vertexColors = false
  mat.name = key
  mats[key] = mat
}
function panel(g, x, y, z, w, h, left, top, width, height) {
  const l = left / size,
    r = (left + width) / size,
    b = 1 - (top + height) / 1024,
    t = 1 - top / 1024
  g.face(
    key,
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    0xffffff,
    [l, b, r, b, r, t, l, t]
  )
}

export function inscribe(g, i, x, face, y, dx, dy, dFace = face, h = 2.43) {
  if (!g.mats[key]) lettering(g.mats)
  const w = i === 1 || i === 2 ? 0.431 : 0.495
  g.trim(x, y, face + 0.079, w, h, 0.168, 0x41352b)
  panel(g, x, y + 0.017, face + 0.168, w - 0.032, h - 0.034, i * column + 9, 12, column - 18, 1000)
  for (const s of [-1, 1]) {
    g.trim(x + s * (w / 2 - 0.019), y + 0.018, face + 0.168, 0.017, h - 0.036, 0.014, 0x6b5134)
    for (const lift of [0.092, h - 0.09])
      g.trim(x + s * (w / 2 - 0.055), y + lift, face + 0.169, 0.012, 0.013, 0.009, 0xb29b6e)
  }
  panel(g, -dx, dy, dFace + 0.009, 0.591, 0.229, right + 7, i * 144 + 9, 290, 126)
}

// Small recessed caption plates. The source does not resolve their text.
export function captionPlate(g, x, y, z, w = 0.49) {
  g.trim(x, y, z + 0.016, w, 0.223, 0.05, 0x827e71)
  g.trim(x, y + 0.012, z + 0.041, w - 0.031, 0.201, 0.014, 0xbeb6a2)
  g.trim(x + 0.052, y - 0.19, z + 0.032, w * 0.54, 0.107, 0.036, 0xb7a164)
}
