import { PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { entrySteps, rail } from './entry-steps.js'
import { clippedHedge } from './hedges.js'
import { garageLane } from './garage-lane.js'
import { officeSlope as path, officeEdge as edge, throat, officeLevel } from './administration-plan.js'
const { u, v, half } = throat
const stone = 0xb9b3a6,
  steel = 0xb1b9b6,
  dark = 0x53595c,
  paint = 0xf1bc46

function sideEntrance(g) {
  // The short side flight runs along the wall, then turns to the
  // landing below the high stair window. Keep the west return open.
  g.frame(30.5, 32.92, 0, () => {
    entrySteps(g, { width: 2.44, top: officeLevel, count: 6, front: 5.39, openSide: -1, rails: false })
  })
  g.tread(28.64, 0, 34.48, 1.28, officeLevel, 3.12, 0xcfc9bb, 'pavers')
  // Guard only the exposed edges of the raised return. Its inside
  // corner stays clear for the turn from the steps to the door.
  g.trim(29.19, 0, 37.176, 0.19, officeLevel + 0.018, 2.272, stone)
  rail(g, [28.12, officeLevel, 32.97], [31.69, officeLevel, 32.97], 3)
  rail(g, [28.12, officeLevel, 35.99], [29.19, officeLevel, 35.99], 1)
  rail(g, [29.19, officeLevel, 35.99], [29.19, officeLevel, 38.33], 2)
  g.frame(28, 34.48, PI / 2, () => {
    glassDoors(g, 2.14, officeLevel, 0.221, 3.29)
    g.trim(0, 4.27, 0.92, 3.34, 0.316, 1.96, stone)
  })
  // The dividing wall closes the back of the landing.
  g.trim(31.95, 0.065, 31.73, 0.29, 2.27, 10.37, stone)
  g.trim(31.95, 2.335, 31.73, 0.357, 0.118, 10.42, 0xd1cbc1)
  g.guard([31.95, 26.48], [31.95, 36.94])
  clippedHedge(
    g,
    [
      [33.51, 28.91],
      [33.72, 31.14],
      [33.69, 37.08],
      [34.02, 42.92],
    ],
    2.38,
    1.83,
    0x4b692e,
    0.047
  )
}

// The school flood-drill photographs show an open post-and-glass
// roof and a yellow hatched apron, not the temporary exercise banner.
function apron(g) {
  const d = 6.92
  g.box('asphalt', u, 0.01, v + d / 2, 8.18, 0.073, d + 0.008, 0x98958c)
  for (let i = 0; i < 5; i++) g.trim(u, 0.083, v + 0.033 + i * 0.045, half * 2, 0.005, 0.029, dark)
  for (const s of [-1, 1]) {
    g.trim(u + s * half, 0.083, v + d / 2, 0.168, 0.011, d, paint)
    g.trim(u, 0.083, v + d / 2 + s * (d / 2 - 0.131), half * 2, 0.011, 0.165, paint)
    g.beam('metal', [u - s * half, 0.091, v + 0.11], [u + s * half, 0.091, v + d - 0.11], 0.171, 0.012, paint)
  }
}

function shutter(g) {
  const { x, z, h } = path.at(-1)
  g.frame(x, z, PI / 2, () => {
    g.guard([-half, 0], [half, 0])
    g.trim(0, h - 0.22, -0.382, 2 * half + 0.51, 3.526 - h, 0.799, stone)
    g.trim(0, h, 0.049, 2 * half - 0.35, 0.468 - h, 0.093, 0x343738)
    for (let j = 0; j < 26; j++) g.trim(0, h + 0.123 * j, 0.109, 2 * half - 0.73, 0.102, 0.076, dark)
    g.trim(0, 0.42, 0.189, 2 * half + 0.31, 0.337, 0.49, stone)
    g.trim(0, 0.67, 0.243, 2 * half + 0.55, 0.154, 0.69, steel)
    for (const s of [-1, 1]) {
      const t = s * (half - 0.281)
      g.trim(t, h, 0.272, 0.299, 0.495 - h, 0.615, 0xd3cabc)
      for (let j = 0; j < 8; j++) g.trim(t, h + 0.267 * j, 0.598, 0.303, 0.137, 0.051, j % 2 ? 0x575653 : paint)
    }
  })
}

function canopy(g, { point, kerb }) {
  const top = 3.39
  for (const s of [-1, 1]) {
    const d = s * half
    kerb(d, 0.156, () => -3.08, 4.06, stone)
    kerb(d, 0.185, () => 0.98, 0.112, 0xddd7c7)
    kerb(d - s * 0.245, 0.131, (row) => row.h - 0.02, 0.127, dark)
    g.guard(...path.map((row) => edge(row, d)))
    for (const [i, row] of path.entries()) {
      const [x, z] = edge(row, d)
      if (row.a === 0 || row.a === PI / 2 || i % 4 === 3) {
        g.trim(x, 1.075, z, 0.146, top - 1.086, 0.176, steel, row.a)
        g.trim(x, 0.93, z, 0.2, 0.214, 0.214, dark, row.a)
      }
    }
  }
  function rib(row) {
    g.beam(
      'metal',
      point(row, -half - 0.22, top - 0.183),
      point(row, half + 0.22, top - 0.183),
      0.141,
      0.218,
      steel
    )
  }
  rib(path[0])
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      size = half + 0.42
    const p = (row, d) => point(row, d, top)
    g.face('glass', [p(a, -size), p(a, size), p(b, size), p(b, -size)], j % 3 ? 0x87a7a6 : 0x95b1ac)
    for (let k = -3; k <= 3; k++) {
      const d = (k * (size - 0.21)) / 3
      g.beam('metal', point(a, d, top - 0.05), point(b, d, top - 0.05), 0.101, 0.145, steel)
    }
    if (j % 2 || b.a === 0 || b.a === PI / 2) rib(b)
    if (j === 3) for (const t of [0.25, 0.5, 0.75]) rib({ ...a, z: a.z + t * (b.z - a.z) })
  }
}

export function coveredDrive(g) {
  const lane = garageLane(g, path, edge, half)
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i]
    lane.pavement(a, b)
    const stripe = (row) => lane.point(row, 0, row.h + 0.013)
    g.beam('metal', stripe(a), stripe(b), 0.127, 0.016, paint)
  }
  canopy(g, lane)
  shutter(g)
  apron(g)
  sideEntrance(g)
}
