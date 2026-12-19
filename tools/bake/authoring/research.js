import { PI, TAU, arc, sin, offset } from './geometry.js'
import { span, subdivision } from './fabric.js'
import { ocean, humanities, biology, information, rectangle } from './research-plan.js'
import { sides, hip, parapet } from './details.js'
import { signMaterial, sign } from './materials.js'

const chalk = 0xe5e2da,
  slate = 0x414650,
  sill = 0xcac6bb,
  granite = 0x8e8880,
  steel = 0x596165,
  glass = 0x374a54

function around(g, ring, draw) {
  // The outlines in research-plan are counterclockwise in XZ. Reverse
  // each segment so the positive Z of the bay faces out of the building.
  ring.forEach((p, i) => span(g, ring[(i + 1) % ring.length], p, (length) => draw(length, i)))
}

function band(g, ring, y, rise, projection, tone) {
  around(g, ring, (length) => g.trim(0, y, 0, length + projection, rise, projection, tone))
}

// Follow a concave parapet as well as a rectangular one. The opening in
// the hip gives a recessed service deck instead of intersecting roof caps.
export function deck(g, ring, eaves, top, inset) {
  const low = offset(ring, -0.62, true),
    high = offset(ring, inset, true)
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length
    const p = (a, y) => [a[0], y, a[1]]
    const pts = [p(low[j], eaves), p(low[i], eaves), p(high[i], top - 0.26), p(high[j], top - 0.26)]
    g.face(
      'roof',
      pts,
      slate,
      pts.flatMap(([x, , z]) => [x, z])
    )
    g.beam('metal', pts[1], pts[2], 0.095, 0.102, 0x71777c)
  }
  band(g, low, eaves - 0.15, 0.22, 0.19, chalk)
  band(g, high, eaves + 0.01, top - eaves - 0.08, 0.22, 0xa0a3a1)
  band(g, high, top - 0.26, 0.26, 0.43, chalk)
}
function plantScreen(g, x, z, n, y, angle = 0, height = 1.26) {
  g.frame(x, z, angle, () => {
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 3.4
      g.trim(u, y, 0, 2.81, height, 2.23, 0x979794)
      g.trim(u, y + height, 0, 2.88, 0.14, 2.31, 0xcccac6)
      g.trim(u, y + height + 0.14, 0, 1.67, 0.08, 1.71, 0x454d4f)
      g.trim(u, y + height + 0.2, 0, 1.74, 0.07, 0.077, 0xc8c7bf)
    }
  })
}

function doorway(g, x, z, yaw, w, caption) {
  g.frame(x, z, yaw, () => {
    g.pane(0, 0.12, 0.18, w, 4.1, 0.36, 0x293f49)
    for (let i = -3; i <= 3; i++) g.trim((i * w) / 6, 0.11, 0.41, 0.078, 3.94, 0.12, 0xa49f93)
    g.trim(0, 3.02, 0.42, w, 0.1, 0.12, sill)
    g.trim(0, 4.05, 1.66, w + 1.9, 0.29, 3.63, chalk)
    g.trim(0, 4.35, 1.66, w + 1.49, 0.075, 3.17, steel)
    for (const s of sides) g.trim(s * (w / 2 + 0.46), 0, 2.83, 0.23, 4.1, 0.23, 0x989891)
    if (caption) {
      g.trim(0, 4.48, 0.18, w + 0.96, 1.34, 0.43, 0x685f56)
      sign(g, caption, 0, 4.67, 0.413, Math.min(7.31, w - 0.28), 0.96)
    }
  })
}

function glazedBlock(g, ring, top, levels, tone = 0xd9d8d4, setback = 0.46) {
  subdivision(g, 'stoneBays', ring, 0.06, top - setback, tone, 3.8, levels)
  g.surface('tile', ring, top - setback, 0x696863)
  band(g, ring, 0.05, 0.52, 0.35, granite)
  band(g, ring, top - setback - 0.07, setback + 0.07, 0.64, chalk)
  for (let i = 1; i < levels; i++) band(g, ring, ((top - setback + 0.06) * i) / levels, 0.21, 0.35, sill)
}

function northTower(g, [ring, top], levels, light) {
  const base = 8.75,
    eaves = top - 3.4,
    height = (eaves - base) / (levels - 2)
  const wall = light ? 0xbfc0bd : 0xa4a6a5
  g.prism('stone', ring, 0.06, base - 0.06, 0xd8cdbd)
  g.prism('concrete', ring, base, eaves - base, wall, 'tile', 0x72716d)
  around(g, ring, (l) => {
    const n = Math.round((l - 2.3) / (light ? 3.06 : 3.28)),
      pitch = (l - 2.3) / n
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * pitch
      const end = i < 2 || i >= n - 2
      const w = pitch * (end ? 0.46 : 0.63)
      for (let j = 0; j < levels; j++) {
        const lower = j < 2,
          last = j === levels - 1
        const floor = lower ? (j * base) / 2 : base + (j - 2) * height
        const h = lower ? 2.88 : last ? 1.94 : 1.79
        const y = floor + (lower ? 0.87 : 0.94)
        g.pane(u, y, 0.034, w, h, 0.139, lower ? 0x303b40 : last ? 0x25363d : glass)
        g.trim(u, y - 0.105, 0.103, w + 0.19, 0.111, 0.27, lower ? sill : chalk)
        if (!end) g.trim(u, y, 0.119, 0.064, h, 0.076, steel)
      }
      if (i > 1 && i < n - 2) {
        g.trim(
          u - pitch / 2,
          base + 0.05,
          0.14,
          pitch * 0.225,
          eaves - base - height - 0.3,
          0.42,
          light ? 0xdcdedb : 0xbdbfbc
        )
        g.trim(u - pitch / 2, 0.13, 0.12, 0.46, base - 0.14, 0.37, 0xe1d7c6)
      }
    }
    for (const s of sides) {
      g.trim(s * (l / 2 - 0.52), 0.09, 0, 1.26, eaves - 0.18, 0.66, light ? chalk : 0xaaaead)
      g.trim(s * (l / 2 - 0.51), base - 0.38, 0.33, 1.45, 0.64, 0.48, sill)
    }
  })
  for (const y of [0.12, base - 0.39, eaves - height - 0.18, eaves - 0.44])
    band(g, ring, y, 0.4, 0.82, y < base ? sill : chalk)
  deck(g, ring, eaves, top, light ? 8.3 : 8.6)
}

function oceanTower(g) {
  northTower(g, ocean.parts[0], ocean.plan.f, false)
  for (const [ring, h] of ocean.parts.slice(1)) glazedBlock(g, ring, h, 2)
  plantScreen(g, -3, -19.7, 10, 39.64)
  plantScreen(g, 20.9, 3.16, 7, 39.64, PI / 2)
  for (let i = 0; i < 7; i++) g.trim(-21.4 + 6.5 * i, 42.51, -19.13, 0.21, 0.23, 8.73, chalk)
  for (let i = 0; i < 6; i++) g.trim(21.1, 42.51, -13.3 + 6.28 * i, 5.73, 0.23, 0.22, chalk)
  doorway(g, -2.1, 32.05, 0, 10.85, 'oceanName')
  g.surface('paving', rectangle([-2.1, 38.1, 22.3, 12.1]), 0.081, 0xc6c0b3)
  g.surface('paving', rectangle([-2.1, 59.1, 10.1, 30.1]), 0.082, 0xc6c0b3)
  for (const s of sides) g.trim(-2.1 + s * 4.91, 0.082, 59.1, 0.21, 0.019, 30, granite)
  const [x, z, w, d, top] = ocean.skylight
  g.surface('paving', rectangle(ocean.skylight), 0.082, 0xaaa797)
  g.pane(x, top - 0.27, z, w, 0.17, d, 0x66838a)
  g.pane(x, 9.12, z - d / 2, w, top - 9.31, 0.18, glass)
  for (let i = -4; i <= 4; i++) {
    const u = x + (w / 9) * i
    g.trim(u, top - 0.2, z, 0.16, 0.2, d + 0.21, 0xbbbbb4)
    g.trim(u, 9.12, z - d / 2, 0.16, top - 9.12, 0.22, 0xbbbbb4)
  }
}

function secondLibrary(g) {
  northTower(g, humanities.parts[0], humanities.plan.f, true)
  plantScreen(g, 0, -22.4, 11, 33.34)
  for (const [ring, h] of humanities.parts.slice(1)) glazedBlock(g, ring, h, h > 10 ? 3 : 2)
  // The patterned roof garden occupies the podium, below the tall north bar.
  const y = 12.75
  g.surface('concrete', rectangle([0, 10.84, 45.72, 44.09]), y, 0x989387)
  g.surface('tile', rectangle([0, 14.3, 37.79, 34.21]), y + 0.018, 0x8a995d)
  g.surface('stone', rectangle([0, 14.3, 5.64, 34.14]), y + 0.055, 0xd3cfc1)
  g.surface('stone', rectangle([0, 14.3, 37.76, 2.01]), y + 0.058, 0xccc7bc)
  g.ring('tile', 0, 14.3, 8.28, 9.95, 0, TAU, y + 0.06, 0.07, 0x8cb3c0, 48)
  g.surface('tile', arc(0, 14.3, 8.26, 0, TAU, 48).slice(0, -1), y + 0.11, 0x75874d)
  for (const s of sides) {
    g.surface('tile', rectangle([0, 14.3 + s * 13.04, 6.29, 6.9]), y + 0.115, 0x6195b2)
    g.trim(16.4 * s, y + 0.03, 14.3, 1.08, 0.12, 30.3, 0xcec7b9)
    g.trim(s * 19.17, 0, 34.05, 0.82, 12.67, 2.1, chalk)
    for (const t of sides) g.trim(12 * s, y + 0.03, 14.3 + 10 * t, 4.7, 0.112, 6.21, 0xab8d7c)
  }
  g.face(
    'skylight',
    [
      [-18.7, y + 0.04, -3.01],
      [18.7, y + 0.04, -3.01],
      [18.7, y + 0.74, -11.5],
      [-18.7, y + 0.74, -11.5],
    ],
    0x7b9b9e
  )
  for (let i = -10; i <= 10; i++)
    g.beam('metal', [1.84 * i, y + 0.04, -3], [1.84 * i, y + 0.8, -11.5], 0.1, 0.15, 0xdddedd)
  // Three levels behind the stone entrance frame.
  for (let i = -6; i <= 6; i++) {
    const x = i * 3.53
    if (Math.abs(i) > 1) g.trim(x, 0.12, 33.4, 0.77, 12.43, 0.87, chalk)
  }
  g.trim(0, 12.48, 33.68, 48.57, 0.68, 1.22, chalk)
  g.pane(0, 1.1, 33.53, 10.91, 9.67, 0.28, glass)
  for (const s of sides) g.trim(s * 5.73, 0.12, 33.8, 1.11, 10.91, 1.72, 0xc8c2b1)
  g.trim(0, 10.68, 33.92, 12.57, 0.75, 1.68, 0xdfd4bf)
  doorway(g, 0, 33.79, 0, 8.32, 'humanitiesName')
  g.surface('paving', rectangle([0, 40, 29.62, 13.6]), 0.082, 0xd3cbbc)
  g.surface('paving', rectangle([0, 59.48, 13.9, 25.47]), 0.083, 0xd3cbbc)
  for (const s of sides) g.trim(s * 6.31, 0.083, 59.47, 0.29, 0.016, 25.42, granite)
  for (let j = 0; j < 5; j++) g.trim(0, 0.083, 49.12 + j * 5.11, 12.38, 0.014, 0.21, 0xbab4a5)
  doorway(g, 0, -33.1, PI, 7.68)
}

function aquaticResearch(g) {
  for (const [i, [ring, h]] of biology.parts.entries()) {
    glazedBlock(g, ring, h, i === 3 ? 7 : biology.plan.f, 0xd1d3cf, 1.06)
    const [x0, z0] = ring[0],
      [x1, z1] = ring[2]
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2
    parapet(g, x, z, x1 - x0, z1 - z0, h - 0.78, 0.69, chalk)
    if (i < 2) plantScreen(g, x, z, 10, h - 1.06, 0, 0.76)
  }
  // A double-height screen faces the canal. The tops of the vertical
  // sunshades follow a continuous curve across the long elevation.
  g.frame(0.7, -21.1, PI, () => {
    g.pane(0, 0.43, 0.23, 75.84, 7.61, 0.45, glass)
    for (let j = -17; j <= 17; j++) g.trim(j * 2.17, 0.19, 0.55, 0.16, 7.85, 0.42, 0xd4c9b6)
    const edge = (i) => [(i - 25) * 1.46, 9.07 + 21.72 * (0.5 + 0.49 * sin((i / 50 - 0.5) * PI)), 1.11]
    for (let i = 0; i <= 50; i++) {
      const [x, y] = edge(i)
      g.trim(x, 8.27, 0.77, 0.157, y - 8.27, 1.21, 0x9ea3a0)
      if (i) g.beam('metal', edge(i - 1), edge(i), 0.76, 0.49, 0xd8d7ce)
    }
    g.trim(0, 8.03, 0.47, 77.89, 0.35, 1.66, 0xe5ddce)
    g.trim(0, 33.81, 0.67, 78.16, 0.68, 1.76, 0xc7c5bf)
  })
  g.frame(-14.75, 18.3, 0, () => {
    for (let j = -14; j <= 14; j++) g.trim(j * 2.14, 0.2, 0.25, 0.24, 33.46, 0.6, 0xc6c6bb)
    g.trim(0, 33.59, 0.54, 63.91, 0.79, 1.55, 0xe1ded0)
  })
  // Recessed entrance, brick-coloured wall and a clear atrium between
  // the two long laboratory ranges.
  g.frame(-29.8, -1.3, -PI / 2, () => {
    g.pane(0, 0.12, 0.15, 16.76, 29.69, 0.26, 0x293e45)
    for (let j = -5; j <= 5; j++) g.trim(1.52 * j, 0.19, 0.33, 0.08, 29.6, 0.23, steel)
    for (let j = 1; j <= 6; j++) g.trim(0, 4.22 * j, 0.34, 16.81, 0.16, 0.34, 0x858782)
    for (let j = -20; j <= 20; j++) {
      const y = Math.abs(j) < 13 ? 9.21 : 5.16
      g.trim(0.38 * j, y, 0.69, 0.238, 29.65 - y, 0.49, j % 4 === 0 ? 0xad7052 : 0x965338)
    }
    for (const y of [9.11, 13.23, 17.34, 21.45, 25.56, 29.57]) g.trim(0, y, 0.77, 15.58, 0.13, 0.4, 0x82513c)
    g.trim(0, 29.82, 0.33, 16.81, 0.78, 1.76, chalk)
  })
  g.surface('paving', rectangle([-39, -1.3, 20.5, 16.8]), 0.081, 0xbbb9b4)
  g.surface(
    'paving',
    [
      [-49, -15.2],
      [-65.2, -15.2],
      [-62, 11.9],
      [-49, 11.9],
    ],
    0.082,
    0xd4d1c5
  )
  for (let i = 0; i < 4; i++) g.trim(-52 - 3.2 * i, 0.082, -1.3, 0.31, 0.013, 26.9, granite)
  for (let j = -2; j <= 2; j++) g.trim(-56, 0.083, 5.17 * j - 1.3, 13.8, 0.014, 0.19, granite)
  doorway(g, -30.22, -1.3, -PI / 2, 10.4, 'aquaticName')
  const [x, z, w, d, top] = biology.skylight
  g.pane(x, top - 0.4, z, w, 0.22, d, 0x79999f)
  for (let i = -7; i <= 7; i++) g.trim(x + i * 2.21, top - 0.2, z, 0.155, 0.19, d + 0.18, 0xdfe5de)
  for (let i = -2; i <= 2; i++) g.trim(x, top - 0.19, z + i * 3.47, w, 0.18, 0.12, 0xd8dbd4)
  for (const s of sides) {
    g.trim(s > 0 ? 39.67 : -38.26, 0.27, -15.32, 0.56, 32.8, 3.94, 0xb4afa4)
    g.pane(s > 0 ? 40 : -38.59, 1.1, -15.32, 0.23, 30.53, 2.69, 0x4b6467)
  }
}

function informationTower(g) {
  const [[body, top]] = information.parts
  const base = 8.76,
    eaves = top - 2.74,
    step = (eaves - base) / 7
  g.prism('stone', body, 0.06, base - 0.06, 0xd8cbb8)
  g.prism('brick', body, base, eaves - base, 0x6f7274, 'tile', 0x737574)
  deck(g, body, eaves, top, 5.14)
  plantScreen(g, 0, -0.1, 9, 37.85)
  for (const s of sides) {
    // Nine levels: two pale stone storeys, paired vertical window bays,
    // then the recessed top row under a dark hipped eave.
    g.frame(0, s * 10.4, s > 0 ? 0 : PI, () => {
      for (let i = -7; i <= 7; i++) {
        const u = 4.34 * i
        for (let level = 0; level < information.plan.f; level++) {
          const y = level < 2 ? (level * base) / 2 : base + (level - 2) * step
          for (const t of sides)
            g.pane(u + t * 0.94, y + 0.79, 0.083, 1.69, 2.76, 0.21, level < 2 ? 0x25343a : 0x3e535f)
          g.trim(u, y + 0.65, 0.17, 3.75, 0.17, 0.23, 0x959994)
        }
        g.trim(u, base, 0.21, 0.18, step * 6, 0.41, 0xb5b8b4)
        g.trim(u - 2.17, 0.12, 0.2, 0.49, base - 0.1, 0.61, chalk)
        g.trim(u - 2.17, base, 0.21, 0.43, step * 6, 0.63, 0x999fa0)
      }
      for (const y of [base - 0.37, eaves - step - 0.04, eaves - 0.4]) g.trim(0, y, 0, 68.3, 0.41, 1.1, chalk)
      for (const t of sides) g.trim(33.34 * t, 0.16, 0, 0.92, eaves - 0.23, 1.34, 0xb3b2a8)
    })
    g.frame(s * 41.98, 0, 0, () => {
      const tower = rectangle([0, 0, 11.84, 17.3])
      g.prism('stone', tower, 0.05, base - 0.05, 0xc8b9a3)
      g.prism('brick', tower, base, 38.97 - base, 0x797b7a, 'roof', 0x767875)
      band(g, tower, base - 0.34, 0.47, 0.95, chalk)
      band(g, tower, 38.65, 0.61, 0.92, sill)
      g.pane(0, 39.18, 0, 9.73, 1.8, 15.17, 0x293136)
      hip(g, 0, 0, 11.34, 16.7, 40.91, 1.44, 8.2, 13.54, slate)
      for (const t of sides) {
        g.frame(0, t * 8.65, t > 0 ? 0 : PI, () => {
          g.trim(0, 9.08, 0.05, 7.77, 28.44, 0.37, 0xc3c1bc)
          g.pane(0, 9.48, 0.28, 6.64, 18.16, 0.16, 0x344957)
          for (let j = -2; j <= 2; j++) g.trim(1.22 * j, 9.44, 0.37, 0.17, 18.27, 0.23, 0x919a9b)
          g.trim(0, 28.91, 0.29, 6.16, 7.78, 0.12, 0x858982)
          g.pane(0, 29.63, 0.36, 4.95, 6.26, 0.14, 0x39424a)
          g.trim(0, 30.37, 0.44, 2.18, 4.88, 0.27, 0xbbbab0)
          for (const x of [-4.97, 4.97]) g.trim(x, 0.17, 0, 0.86, 38.54, 0.97, 0xadafa8)
        })
      }
      g.frame(s * 5.92, 0, (s * PI) / 2, () => {
        g.pane(0, 8.89, 0.08, 9.58, 28.3, 0.33, glass)
        for (let j = -3; j <= 3; j++) g.trim(1.32 * j, 8.73, 0.29, 0.21, 28.61, 0.42, 0xbebfba)
      })
    })
    g.pane(s * 34.98, 0.15, 0, 2.16, 36.95, 14.8, 0x34474e)
    for (let j = 1; j < 9; j++) g.trim(s * 34.98, j * step, 0, 2.17, 0.24, 15.08, 0xb0b0a5)
  }
  for (const [ring, h] of information.parts.slice(5)) glazedBlock(g, ring, h, 2)
  doorway(g, 47.9, 0, PI / 2, 8.87, 'informationName')
  g.surface(
    'paving',
    [
      [47.9, -10],
      [69.83, -10],
      [62.1, 10],
      [47.9, 10],
    ],
    0.082,
    0xc5bdae
  )
  for (const s of sides) g.trim(55.26, 0.082, s * 5.51, 14.61, 0.018, 0.27, granite)
}

export function researchBuildings(g) {
  for (const [site, name, label, draw] of [
    [ocean, '海洋科技大楼', 'oceanName', oceanTower],
    [humanities, '文科大楼', 'humanitiesName', secondLibrary],
    [biology, '水生生物科研楼', 'aquaticName', aquaticResearch],
    [information, '海洋信息工程大楼', 'informationName', informationTower],
  ]) {
    signMaterial(g.mats, label, name, '#ede8d8', 'KaiTi, STKaiti, serif', 11)
    g.group(name, () => g.frame(site.x, site.z, site.yaw, () => draw(g)))
  }
}
