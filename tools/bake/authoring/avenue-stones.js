import { MeshStandardMaterial } from 'three'
import { PI, rng, tint } from './geometry.js'
import { canvas, texture } from './materials.js'

const key = 'avenueEngraving'
const W = 1280,
  H = 1024
// Keep the inscriptions on one transparent map. Long passages that
// cannot be read in the references are represented by shallow marks.
function lettering(g) {
  const ctx = canvas(W, H),
    rand = rng(1947)
  ctx.fillStyle = '#c7aa72'
  ctx.font = 'bold 83px KaiTi, STKaiti, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, c] of Array.from('海大赋').entries()) ctx.fillText(c, 1182, 76 + i * 108)
  const marks = (x, y, w, h, cols, rows) => {
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const u = x + (w * i) / cols,
          v = y + (h * j) / rows
        if (rand() < 0.021) continue
        for (let k = 0; k < 4; k++) {
          const gap = ((rand() * w) / cols) * 0.26
          ctx.fillRect(u + gap, v + ((k * h) / rows) * 0.203, ((rand() * w) / cols) * 0.42 + 4, 2.46)
        }
        ctx.fillRect(u + ((rand() * w) / cols) * 0.51, v + 2, 2.43, (h / rows) * 0.67)
      }
    }
  }
  marks(37, 21, 1054, 348, 43, 14)
  ctx.fillStyle = '#983724'
  ctx.fillRect(12, 332, 21, 31)
  ctx.fillStyle = '#922e1a'
  ctx.font = 'bold 103px KaiTi, STKaiti, serif'
  ctx.fillText('渔界所至  海权所在也', 640, 472)
  ctx.font = 'bold 136px KaiTi, STKaiti, serif'
  ctx.fillText('渔权即海权', 640, 634)
  ctx.font = 'bold 111px Georgia, serif'
  ctx.fillStyle = '#eccc85'
  ctx.fillText('1947', 997, 871)
  marks(33, 758, 680, 224, 23, 6)
  g.mats[key] = new MeshStandardMaterial({
    name: key,
    map: texture(ctx, 1, 1, false),
    alphaTest: 0.29,
    roughness: 0.72,
    metalness: 0.183,
  })
}
function words(g, face, top, h) {
  if (!g.mats[key]) lettering(g)
  const a = 1 - (top + h) / H,
    b = 1 - top / H
  g.face(key, face, 0xffffff, [0, a, 1, a, 1, b, 0, b])
}

// A broad ground face on either side, with irregular broken bevels
// through to the top ridge and the two ends of the stone.
function rock(g, outline, depth, centre, color) {
  const rand = rng(2008)
  const point = ([x, y], scale, z) => [x * scale, centre + (y - centre) * scale, z]
  const layers = outline.map((p) => [
    point(p, 0.88, -depth),
    point(p, 0.96, -depth * (0.792 + 0.113 * rand())),
    point(p, 0.996 + 0.05 * rand(), depth * (rand() - 0.5)),
    point(p, 0.98, depth * (0.811 + 0.11 * rand())),
    point(p, 0.89, depth),
  ])
  for (let i = 0; i < outline.length; i++) {
    const a = layers[i],
      b = layers[(i + 1) % layers.length]
    for (let k = 0; k < 4; k++) {
      const p = a[k],
        q = b[k],
        r = b[k + 1],
        s = a[k + 1]
      g.face('rock', [p, q, r], tint(color, 0.8 + 0.32 * rand()))
      g.face('rock', [p, r, s], tint(color, 0.82 + 0.328 * rand()))
    }
    g.face('rock', [[0, centre, depth], a[4], b[4]], color)
    g.face('rock', [[0, centre, -depth], b[0], a[0]], color)
  }
}

export function haidaFu(g) {
  const rim = [
    [-2.794, -0.084],
    [-2.191, -0.091],
    [0.65, -0.09],
    [2.528, -0.064],
    [2.746, 0.289],
    [2.786, 1.06],
    [2.831, 1.407],
    [2.59, 1.563],
    [2.21, 1.543],
    [0.84, 1.574],
    [0.29, 1.492],
    [-0.136, 1.575],
    [-0.827, 1.552],
    [-1.669, 1.491],
    [-1.879, 1.042],
    [-2.192, 0.721],
    [-2.739, 0.586],
    [-2.815, 0.316],
  ]
  rock(g, rim, 0.747, 0.731, 0x858483)
  const z = 0.752
  words(
    g,
    [
      [-1.381, 0.416, z],
      [2.288, 0.416, z],
      [2.288, 1.296, z],
      [-1.381, 1.296, z],
    ],
    0,
    388
  )
}

export function seaRights(g) {
  const rim = [
    [-2.242, -0.147],
    [0.391, -0.178],
    [2.083, -0.081],
    [2.367, 0.449],
    [2.423, 1.178],
    [2.281, 1.599],
    [1.884, 1.961],
    [1.233, 2.215],
    [0.428, 2.383],
    [-0.187, 2.317],
    [-0.733, 2.201],
    [-1.178, 2.223],
    [-1.82, 1.91],
    [-2.278, 1.557],
    [-2.416, 0.843],
  ]
  rock(g, rim, 0.936, 1.11, 0xaa8975)
  for (const i of [0, 1])
    g.frame(0, 0, i * PI, () => {
      const w = i ? 1.97 : 1.786,
        z = 0.941,
        lo = i ? 0.925 : 1.029
      words(
        g,
        [
          [-w, lo, z],
          [w, lo, z],
          [w, lo + 0.475, z],
          [-w, lo + 0.475, z],
        ],
        i ? 548 : 392,
        i ? 183 : 155
      )
    })
}

// A sloped lectern with a raised fold. Text follows the cut of the two
// pages. Split the map at the spine so neither page clips the other.
export function reopening(g) {
  g.box('rock', 0, -0.031, 0, 2.249, 0.178, 1.267, 0x44413e)
  g.box('rock', 0, 0.119, 0, 0.768, 0.28, 1.131, 0x999487)
  g.box('rock', 0.183, 0.346, 0, 1.194, 0.107, 1.012, 0x726d68)
  const profile = [
    [-1.057, 0.022],
    [-0.792, 0.002],
    [-0.296, 0],
    [0.119, 0.027],
    [0.323, 0.076],
    [0.398, 0.087],
    [0.496, 0.065],
    [0.777, 0.014],
    [1.038, 0.023],
  ]
  const p = ([x, h], s, f) => [x, 0.52 - 0.206 * s + h + f, s * 0.517]
  if (!g.mats[key]) lettering(g)
  const dark = 0xa3a098,
    tone = 0xdad9d3
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1],
      b = profile[i]
    const page = (f) => [p(a, 1, f), p(b, 1, f), p(b, -1, f), p(a, -1, f)]
    g.face('rock', page(0.121), tone)
    const l = (a[0] + 1.057) / 2.095,
      r = (b[0] + 1.057) / 2.095
    g.face(key, page(0.126), 0xffffff, [l, 0.016, r, 0.016, r, 0.281, l, 0.281])
    for (const s of [-1, 1]) {
      const face = [p(a, s, -0.031), p(b, s, -0.031), p(b, s, 0.121), p(a, s, 0.121)]
      g.face('rock', s === 1 ? face : face.reverse(), dark)
    }
    g.face('rock', page(-0.031).reverse(), dark)
  }
  for (const [i, q] of [profile[0], profile.at(-1)].entries()) {
    const face = [p(q, 1, -0.031), p(q, -1, -0.031), p(q, -1, 0.121), p(q, 1, 0.121)]
    g.face('rock', i ? face : face.reverse(), dark)
  }
}
