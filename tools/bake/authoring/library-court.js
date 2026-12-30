import { shape } from './fabric.js'
import { smooth, offset } from './geometry.js'
import { librarySite, libraryBase } from './library-plan.js'
import { portico, porticoStairs } from './library-south-plan.js'
import { galleryBeds, portalBeds } from './plaza-plan.js'
import { clippedHedge, hedgeBetween } from './hedges.js'

// In DJI_0856 the handrails run alongside the flight and return
// horizontally to the first two piers. The gallery behind is open.
function galleryRails(g) {
  const front = ([, z, , d]) => z + d / 2
  const foot = front(porticoStairs[0]) - 0.082,
    landing = front(porticoStairs.at(-1)) - 0.082
  const steel = 0x9b9fa2
  for (const side of [-1, 1]) {
    const x = side * (porticoStairs[0][2] / 2 - 0.066)
    const post = (v, y) => {
      g.cyl('metal', x, y - 0.026, v, 0.03, 0.91, steel, 10)
      g.cyl('metal', x, y - 0.012, v, 0.054, 0.071, 0x777f81, 10)
    }
    for (const i of [0, 3, 5, 7]) {
      const step = porticoStairs[i]
      post(front(step) - 0.082, step[4])
    }
    const bottom = porticoStairs[0][4],
      top = porticoStairs.at(-1)[4],
      back = -0.356
    post(back, top)
    for (const h of [0.289, 0.568, 0.872]) {
      const r = h > 0.8 ? 0.052 : 0.027
      g.beam('metal', [x, bottom + h, foot], [x, top + h, landing], r, r, steel)
      g.beam('metal', [x, top + h, landing + 0.009], [x, top + h, back], r, r, steel)
    }
    g.guard([x, foot], [x, back])
  }
}

// Pale granite walls below the windows are higher than the shallow
// stone borders enclosing the detached beds beside the bicycle rows.
function coping(g, bed) {
  g.prism('stone', bed, 0.009, 0.436, 0xbdb7ac, 'stone', 0xe4ded0)
  g.surface('garden', offset(bed, 0.094, true), 0.449, 0x696f3b)
  g.blockArea(bed)
}
function terraceBeds(g) {
  for (const [x, z, w, d] of galleryBeds) {
    const left = x - w / 2,
      right = x + w / 2,
      a = z - d / 2,
      b = z + d / 2
    coping(g, shape(x, z, w, d).reverse())
    const n = Math.ceil(d / 1.21)
    for (let i = 1; i < n; i++) g.trim(right, 0.067, a + (i * d) / n, 0.023, 0.37, 0.013, 0x988f80)
    for (const edge of [a, b]) g.trim(x, 0.067, edge, 0.012, 0.37, 0.017, 0x988f80)
    clippedHedge(
      g,
      [
        [x, a + 0.099],
        [x, b - 0.099],
      ],
      right - left - 0.206,
      0.884,
      0x556d32,
      0.427
    )
  }
}

function flankingBeds(g) {
  for (const bed of portalBeds.slice(0, 2)) coping(g, bed)
  // One outline on each side follows both angled cheeks of the wide
  // stair. The crown extends to the bottom corner of the first step.
  hedgeBetween(
    g,
    [
      [5.271, 44.986],
      [15.39, 45.625],
      [16.17, 45.671],
      [18.182, 44.31],
    ],
    [
      [5.271, 42.183],
      [15.37, 42.183],
      [16.19, 42.444],
      [16.797, 42.578],
    ],
    3.26,
    0.937,
    0x556e34,
    0.417,
    0x50682e
  )
  hedgeBetween(
    g,
    [
      [23.265, 39.179],
      [24.3, 37.385],
      [23.805, 32.018],
      [32.122, 30.93],
      [32.517, 30.231],
    ],
    [
      [21.604, 37.824],
      [21.66, 36.818],
      [21.667, 30.019],
      [31.251, 30.019],
      [32.417, 30.019],
    ],
    2.532,
    0.816,
    0x6c7e3f,
    0.417,
    0x52612e
  )
}
function wingBeds(g) {
  // The broad clipped crown opens out towards the water in two lobes.
  // Leave the unplanted strip visible beneath the last cream course.
  const clipped = smooth(
    [
      [11.243, 62.461],
      [12.626, 62.792],
      [15.44, 64.108],
      [17.84, 64.652],
      [18.81, 63.704],
      [20.26, 62.263],
      [22.26, 61.633],
      [24.701, 60.886],
      [26.981, 61.168],
      [28.899, 62.966],
      [30.379, 63.223],
    ],
    false,
    3
  )
  hedgeBetween(
    g,
    clipped,
    clipped.map(([x]) => [x, 56.71]),
    7.41,
    0.714,
    0x7b8e36,
    0.122,
    0x62782d
  )
  const inner = smooth(
    [
      [36.59, 56.746],
      [36.12, 58.43],
      [35.632, 60.478],
      [36.098, 62.22],
      [36.92, 65.73],
      [36.361, 68.173],
    ],
    false,
    4
  )
  hedgeBetween(
    g,
    inner,
    inner.map(([, z]) => [39.314, z]),
    3.97,
    0.614,
    0x829140,
    0.123,
    0x576d28
  )
}

// The window side of the court uses smaller square tiles. On the
// tower side the narrow pale courses alternate in successive bays.
function paving(g) {
  const face = (x1, x2, z1, z2, y, color = 0xe5dfd0, mat = 'stone') =>
    g.surface(mat, shape((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1), y, color)
  const join = 54.371
  const grid = [
    [11.924, 45.255],
    [15.871, 45.027],
    [19.17, 43.04],
    [23.542, 38.79],
    [26.801, 31.381],
    [30.97, 30.836],
    [34.056, 29.965],
    [38.582, 29.965],
    [41.834, 29.965],
  ]
  g.surface('pavers', [...grid, [41.834, join], [11.924, join]], 0.054, 0xb4aea1)
  for (const [x, z] of grid) face(x - 0.135, x + 0.135, z, join, 0.064)
  const bar = (a, b, z) => face(a, b, z - 0.138, z + 0.138, 0.059)
  for (let i = 1; i < grid.length; i++) {
    const [a, north] = grid[i - 1],
      b = grid[i][0]
    for (let z = i % 2 === 0 ? 47.84 : 51.642; z > north; z -= 7.586) bar(a, b, z)
  }
  // The gallery landing is reached without crossing a band of grass.
  face(4.934, 11.79, 45.021, join, 0.048, 0xbcb7ad, 'paving')
  face(5.14, 9.528, join, 69.934, 0.048, 0xbcb7ad, 'paving')
  face(5.043, 11.924, 48.341, 48.543, 0.061)
  face(5.043, 11.924, 51.267, 51.469, 0.061)
  face(8.834, 9.019, 45.224, join, 0.063)
  face(11.792, 31.105, join - 0.274, join, 0.061)
}

export function libraryCourt(g) {
  g.group('图文信息中心 · 南翼台阶与花坛', () => {
    g.frame(
      librarySite.x,
      librarySite.z,
      librarySite.yaw,
      () => {
        g.frame(portico.x, portico.z, portico.yaw, () => galleryRails(g))
      },
      libraryBase
    )
    paving(g)
    terraceBeds(g)
    flankingBeds(g)
    wingBeds(g)
  })
}
