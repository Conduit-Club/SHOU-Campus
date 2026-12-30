import { PI, lerp } from './geometry.js'
import { shape } from './fabric.js'
import { course } from './architecture.js'
import { collectorBase, endRooms, floors } from './training-plan.js'

const { attic, eave, top, head } = floors
const edge = 0xe2dbca,
  stone = 0xc7bdac,
  iron = 0x696866,
  cap = 0xbdb8af,
  steel = 0x8b928e,
  greyStone = 0x898073

function pitch(g, x, w, low, high, h, collectors = false) {
  const half = w / 2,
    sign = Math.sign(low - high)
  const p = (u, t, lift = 0) => [x + u, lerp(eave, h, t) + lift, lerp(low, high, t)]
  g.frame(x, 0, -PI / 2, () =>
    g.wall(
      'solid',
      [
        [low, eave - 0.11],
        [low, eave - 0.037],
        [high, h - 0.037],
        [high, eave - 0.11],
      ],
      [],
      0,
      w - 0.4,
      stone
    )
  )
  const sheet = [p(-half, 0), p(half, 0), p(half, 1), p(-half, 1)]
  g.face('tile', sign > 0 ? sheet : sheet.reverse(), 0x494b4f)
  g.trim(x, eave - 0.195, low, w + 0.15, 0.225, 0.197, edge)
  g.trim(x, h - 0.175, high, w + 0.11, 0.188, 0.173, iron)
  for (const s of [-1, 1]) g.beam('stone', p(half * s, 0), p(half * s, 1), 0.146, 0.135, edge)
  if (!collectors) return
  // Eighteen columns, three rows. The narrow strip along the
  // western end and both gutters are visible from B002.
  const start = -half + 1.86,
    end = half - 0.491
  const panel = (i, j) => p(lerp(start, end, i / 18), 0.051 + j * 0.295, 0.091)
  for (let i = 0; i < 18; i++) {
    for (let j = 0; j < 3; j++)
      g.face(
        'glass',
        [
          panel(i + 0.037, j + 0.021),
          panel(i + 0.963, j + 0.021),
          panel(i + 0.963, j + 0.979),
          panel(i + 0.037, j + 0.979),
        ],
        (i + j) % 5 === 1 ? 0x334554 : 0x223749
      )
  }
  for (let j = 0; j <= 3; j++) g.beam('metal', panel(0, j), panel(18, j), 0.068, 0.068, j === 3 ? edge : steel)
  for (let i = 0; i <= 18; i++) g.beam('metal', panel(i, 0), panel(i, 3), 0.094, 0.069, i % 2 ? 0xa9a99f : edge)
}

function headRoom(g, [x, z, w, d], west) {
  const rim = shape(x, z, w, d)
  g.prism('stone', rim, attic - 0.07, head - attic - 0.37, stone, 'roof', west ? 0x928879 : 0x686567)
  course(g, rim, head - 0.472, 0.435, 0.179, edge)
  course(g, rim, head - 0.077, 0.077, 0.297, cap)
  for (const s of [-1, 1])
    g.trim(x + s * (w / 2 - 0.12), attic, z + 0.372, 0.247, head - attic - 0.451, d - 0.677, 0xdbd4c5)
  if (west) {
    for (let i = 0; i < 3; i++) {
      const u = x + (i - 1) * 1.754,
        v = z - 0.144
      g.trim(u, head - 0.447, v, 1.386, 0.597, 1.207, 0xa7a69e)
      g.cyl('metal', u, head + 0.117, v, 0.433, 0.073, iron, 10)
    }
    g.pane(x + 1.12, 20.39, z + d / 2 + 0.049, 1.471, 1.927, 0.217, 0x384350)
  }
}

function serviceLedge(g, s) {
  const w = s < 0 ? 3.69 : 3.42,
    x = s < 0 ? -20.136 : 20.36
  const rim = shape(x, 2.366, w, 7.291)
  g.prism('stone', rim, attic - 0.11, 19.073 - attic, stone, 'roof', 0x78746b)
  course(g, rim, 18.932, 0.454, 0.157, edge)
  course(g, rim, 19.386, 0.093, 0.261, cap)
  if (s > 0) {
    g.trim(x, 18.96, 2.882, w, 0.512, 0.176, edge)
    return
  }
  for (const u of [-0.666, 0.666])
    for (let k = 0; k < 4; k++) {
      const v = 0.74 + 1.328 * k
      g.trim(x + u, 18.933, v, 1.17, 0.822, 1.213, 0xd1cec2)
      g.cyl('metal', x + u, 19.743, v, 0.41, 0.078, 0x414745, 10)
    }
}

// The two slopes don't share a ridge. A row of short cross walls
// divides the open well between them.
export function trainingRoof(g) {
  const [cx, cz, w, d] = collectorBase
  const south = cz + d / 2,
    ridge = cz - d / 2
  const upper = [
    [-21.97, -5.26],
    [-14.79, -5.26],
    [-14.79, -6.38],
    [15.02, -6.38],
    [15.02, -1.31],
    [18.58, -1.31],
    [18.58, 6.421],
    [-18.58, 6.421],
    [-18.58, -0.86],
    [-21.97, -0.86],
  ]
  g.prism('stone', upper, attic - 0.015, eave - attic - 0.167, stone, 'roof', 0x848077)
  // Flat sill of the light well. Set it below the deck finishes
  // and carry its ends right up to the two stair heads.
  g.trim(-3.46, eave - 0.265, -1.595, 22.816, 0.234, 3.826, cap)
  g.trim(0, eave - 0.265, 4.12, w + 0.19, 0.256, 8.151, edge)
  g.trim(-3.29, eave - 0.261, -5.68, 23.38, 0.256, 5.19, edge)
  pitch(g, cx, w, south, ridge, top - 0.127, true)
  pitch(g, -3.29, 23.07, -8.18, -3.46, 22.38)
  for (let i = 0; i <= 7; i++) {
    const x = -14.791 + i * 3.237
    g.trim(x, eave - 0.19, -1.594, 0.153, 2.522, 3.688, edge)
    if (i < 7) g.trim(x + 1.618, eave - 0.12, -1.623, 2.757, 0.089, 2.977, 0x585b57)
  }
  for (const e of endRooms) headRoom(g, e, e[0] < 0)
  for (const s of [-1, 1]) serviceLedge(g, s)
  // Flat end above the inset bay, with a short metal awning.
  g.trim(16.61, attic - 0.08, -3.119, 3.133, 2.163, 3.801, greyStone)
  g.trim(16.61, 18.899, -3.119, 3.32, 0.143, 3.986, iron)
  for (let i = 0; i < 7; i++) g.trim(15.217 + i * 0.443, 19.037, -3.071, 0.402, 0.066, 3.382, 0x91534b)
}
