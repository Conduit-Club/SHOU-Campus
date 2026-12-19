import { PI, TAU, mix2, offset, len } from './geometry.js'
import { shape, span, subdivision } from './fabric.js'
import { signMaterial, sign } from './materials.js'
import { course, edges, parapet, splitRoof, planter } from './architecture.js'
import { displayMaterial, shopSign, storefront } from './shop-windows.js'
import { streetFrame, toStreet, edgeOfRoad as edge0, bays } from './shangyuan-plan.js'

const ivory = 0xeadbc7,
  chalk = 0xece7db,
  bronze = 0x5c473e,
  ink = 0x3b4244
const sides = [-1, 1]
const heights = [4.22, 7.92, 11.62]
// Follow the surveyed folds. The ground floor retreats behind the dark
// structural piers. The upper windows stay on the street wall.
const fronts = {
  51: [8, 7, 6, 5, 4, 3],
  52: [9, 8, 7, 6],
  53: [9, 8, 7, 6],
  54: [13, 12],
}
function arcade(g, front, recessed, id) {
  edges(
    g,
    front,
    (l, j) => {
      const bays = Math.max(1, Math.round(l / 5.4)),
        bay = l / bays
      g.trim(0, 0.095, -0.78, l, 0.11, 2.4, 0xb6b1a9)
      g.trim(0, 3.61, -0.66, l, 0.52, 2.31, 0xa9a291)
      g.trim(0, 4.1, 0, l, 0.32, 0.72, chalk)
      for (const y of heights) {
        g.trim(0, y - 0.14, 0.22, l, 0.1, 0.23, bronze)
        g.trim(0, y, 0.19, l, 0.096, 0.27, chalk)
      }
      for (let i = 0; i < bays; i++) {
        const x = ((i + 0.5) / bays - 0.5) * l,
          w = bay - 0.71
        g.frame(x, 0, 0, () => shopSign(g, bay - 0.49, i + 2 * j + id))
        for (let floor = 0; floor < 2; floor++) {
          const y = heights[floor] + 0.91
          g.trim(x, y - 0.87, 0, w + 0.23, 3.53, 0.23, ivory)
          g.pane(x, y, 0.154, w, 2.11, 0.097, ink)
          for (const s of sides) {
            g.unit(
              (j * 3 + i + floor + id) % 9 === 0 ? 'hot' : 'pane',
              x + (s * w) / 4,
              y + 0.11,
              0.21,
              w / 2 - 0.131,
              1.91,
              0.067,
              s < 0 ? 0x53626a : 0x4d6066
            )
            g.trim(x + (s * w) / 4, y + 0.12, 0.25, 0.059, 1.86, 0.05, 0x3f4140)
          }
          g.trim(x, y + 1.44, 0.251, w, 0.071, 0.054, 0x333639)
          g.trim(x, y - 0.12, 0.21, w + 0.09, 0.125, 0.32, chalk)
        }
        if ((i + j) % 2 === 0) g.unit('illuminated', x, 3.52, -0.53, 1.56, 0.078, 0.21, 0xe5dfca)
      }
      for (let i = 0; i <= bays; i++) {
        if (j > 0 && i === 0) continue
        const x = (i / bays - 0.5) * l
        g.trim(x, 0.14, 0.04, 0.49, 11.52, 1.02, bronze)
        g.trim(x, 0.22, 0.58, 0.21, 11.42, 0.105, 0x443733)
        g.trim(x, 0.105, 0.11, 0.62, 0.29, 1.13, 0x756e63)
        g.trim(x, 11.46, 0.13, 0.62, 0.36, 1.14, bronze)
      }
    },
    false
  )
  edges(
    g,
    recessed,
    (l, j) => {
      const n = Math.round(len(front[j], front[j + 1]) / 5.4) || 1
      for (let i = 0; i < n; i++)
        g.frame(((i + 0.5) / n - 0.5) * l, 0, 0, () => {
          const k = i + 2 * j + id
          storefront(g, l / n - 0.14, k)
        })
    },
    false
  )
}
function endTower(g, x, z, s) {
  // Paired square stair heads and the two low flat rear courts flank
  // the north-west passage between buildings 52 and 53.
  g.frame(x, z, 0, () => {
    g.box('stone', 0, 0.06, 0, 10.7, 12.19, 10.16, ivory)
    const top = shape(0, 0, 10.52, 10.04)
    g.surface('roof', top, 12.27, 0x89857d)
    parapet(g, top, 12.24, chalk, 0.29, 0.89)
    g.trim(0, 12.29, 0, 5.33, 0.26, 4.88, 0x666965)
    for (let j = -2; j <= 2; j++) g.trim(1.08 * j, 12.55, 0, 0.084, 0.149, 4.84, 0xbfbab3)
    g.frame(s * 5.36, 0, (s * PI) / 2, () => {
      for (const y of [2.54, 6.18, 9.87])
        for (let k = -3; k <= 3; k++) g.pane(k * 1.21, y, 0, 0.58, 0.65, 0.23, 0x4c4742)
      g.trim(0, 0.08, 0, 10.15, 0.42, 0.33, bronze)
    })
    g.frame(0, 13, 0, () => {
      g.box('stone', 0, 0.055, 0, 5.77, 13.63, 5.61, ivory)
      const rim = shape(0, 0, 5.63, 5.47)
      g.surface('roof', rim, 13.7, 0x596066)
      parapet(g, rim, 13.7, chalk, 0.24, 0.49)
      for (let k = 0; k < 4; k++)
        g.frame(0, 0, (PI * k) / 2, () => {
          g.trim(0, 10.54, 2.8, 5.8, 0.27, 0.38, chalk)
          g.pane(0, 11.18, 2.81, 3.86, 1.57, 0.21, 0x413d38)
          for (let i = -3; i <= 3; i++) g.trim(i * 0.53, 11.21, 2.94, 0.065, 1.56, 0.09, 0x705647)
          g.trim(0, 13.43, 2.83, 6.01, 0.26, 0.49, ivory)
        })
    })
  })
}
function head(g) {
  g.frame(58.25, -29.65, 0, () => {
    g.cyl('glass', 0, 0.16, 0, 8.19, 11.67, 0x42555e, 48)
    for (const y of [0.21, 3.91, 7.67, 11.31]) {
      g.ring('stone', 0, 0, 7.96, 8.46, 0, TAU, y, 0.55, chalk, 48)
      g.ring('metal', 0, 0, 8.12, 8.5, 0, TAU, y + 0.43, 0.126, bronze, 48)
    }
    for (let j = 0; j < 24; j++)
      g.frame(0, 0, (TAU * j) / 24, () => {
        g.trim(
          0,
          0.12,
          8.17,
          j % 3 === 0 ? 0.31 : 0.108,
          11.63,
          j % 3 === 0 ? 0.64 : 0.29,
          j % 3 === 0 ? bronze : ink
        )
        for (const y of [2.84, 6.73, 10.31]) g.trim(0, y, 8.18, 2.16, 0.08, 0.147, ink)
      })
    g.cyl('roof', 0, 11.84, 0, 8.22, 0.14, 0x696866, 48)
    g.ring('stone', 0, 0, 7.98, 8.35, 0, TAU, 11.98, 0.63, chalk, 48)
    g.ring('skylight', 0, 0, 0, 5.72, 0, TAU, 12, 0.17, 0x587080, 48)
    for (let j = -3; j <= 3; j++)
      g.trim(j * 1.39, 12.14, 0, 0.096, 0.18, Math.sqrt(5.71 ** 2 - (j * 1.39) ** 2) * 2, 0xaeadab)
    g.frame(0, 0, 0.38, () => {
      g.trim(0, 3.41, 8.28, 6.08, 1.31, 0.49, 0x494137)
      sign(g, 'sharedName', 0, 3.56, 8.554, 3.72, 1.04)
      g.trim(0, 3.34, 8.88, 6.48, 0.17, 2.02, 0x978a7a)
    })
  })
}

function roof(g, id, front) {
  const y = 11.78
  if (id === 51) {
    splitRoof(
      g,
      [
        [-218.3, -55.9],
        [-199.78, -37.75],
        [-161.8, -37.72],
      ],
      y,
      6.74
    )
    splitRoof(
      g,
      [
        [-247.91, -19.49],
        [-217.16, -49.5],
      ],
      y + 0.08,
      6.54,
      1.51
    )
  } else if (id === 54) {
    splitRoof(
      g,
      [
        [9, -35.83],
        [53, -35.54],
      ],
      y,
      9.98,
      1.66,
      2.45
    )
  } else {
    const axis = offset(front, -6.18)
    axis[id === 52 ? 3 : 0][0] = id === 52 ? -92.13 : -47.96
    splitRoof(g, axis, y, 6.99)
    const x = id === 52 ? -140.72 : -0.54,
      z = id === 52 ? -39.31 : -38.01
    // Gabled cross-wing at the outer end of each arcade.
    g.frame(x, z, PI / 2, () => {
      const w = 20.8,
        d = 4.76
      for (const s of sides) {
        const e0 = [(-s * w) / 2, y, s * d],
          e1 = [(s * w) / 2, y, s * d],
          ridge = [(s * w) / 2, y + 2.35, 0]
        g.face('tile', [e0, e1, ridge, [(-s * w) / 2, y + 2.35, 0]], 0x48484b)
        g.trim(0, y - 0.235, s * d, w, 0.32, 0.23, ivory)
        g.face('brick', [[(s * w) / 2, y, s * d], [(s * w) / 2, y, -s * d], ridge], 0x684940)
        for (const t of sides) g.beam('metal', [(s * w) / 2, y, t * d], ridge, 0.18, 0.16, bronze)
      }
      g.trim(0, y + 2.3, 0, w, 0.13, 0.23, 0x625a54)
    })
    const s = id === 52 ? 1 : -1
    endTower(g, -70.12 - 11.55 * s, -38.87, s)
  }
}

export function sharedBuildings(g, buildings) {
  displayMaterial(g.mats)
  signMaterial(g.mats, 'sharedName', '共享区', '#f8ebce', 'Microsoft YaHei,sans-serif', 24)
  g.frame(...streetFrame, () => {
    for (const b of buildings.filter((b) => b.kind === 'retail')) {
      const id = b.id,
        ring = b.geo[0][0].map(toStreet)
      const front = fronts[id].map((i) => ring[i]),
        recessed = offset(front, -1.78)
      const ground = ring.map((p, i) => recessed[fronts[id].indexOf(i)] ?? p)
      g.group('上元路 · 共享区' + (id - 50) + '号楼', () => {
        subdivision(g, 'shops', ground, 0.11, 4.19, 0xe9ded0, 4.94, 1)
        g.surface('concrete', ring, 4.19, 0xbeb7a9, [], true)
        subdivision(g, 'cityLight', ring, 4.19, 11.76, 0xfff3de, 4.23, 2)
        g.surface('roof', ring, 11.76, 0xcac2ae)
        course(g, ring, 11.44, 0.42, 0.39, chalk)
        course(g, ground, 0.08, 0.42, 0.34, 0x736154)
        arcade(g, front, recessed, id)
        roof(g, id, front)
        if (id === 54) head(g)
      })
    }
    g.group('上元路 · 共享区前街', () => promenade(g))
  })
}

// Bands of grey stone follow the shopfronts instead of cutting across the arcade.
function promenade(g) {
  const strip = (a, b, w, y, c) => g.strip('paint', [a, b], w, y, c)
  const pale = 0xd5d1c5,
    grey = 0x999b96
  const forecourt = [
    [-264, edge0(-264)],
    [72, edge0(72)],
    [71, -49],
    [8, -51],
    [-146, -51],
    [-154, -45.2],
    [-194, -47],
    [-215, -65],
    [-261, -19],
  ]
  g.surface('paving', forecourt, 0.083, pale)
  const route = [
    [-250, -13.34],
    [-239, -13.34],
    [-225, -22.61],
    [-196, -22.61],
    [-191, -25.85],
    [-121, -25.85],
    [-111, -18.07],
    [-32.9, -17.47],
    [-24.1, -24.64],
    [8.08, -24.41],
    [13.41, -19.72],
    [39.43, -19.42],
    [48.62, -14.51],
    [67, -14.48],
  ]
  g.strip('paint', route, 1.62, 0.102, 0xa09e96)
  for (let j = 1; j < route.length; j++) {
    const p = route[j - 1],
      q = route[j],
      n = Math.round(len(p, q) / 2.43)
    for (let k = 0; k < n; k++)
      span(g, mix2(p, q, k / n), mix2(p, q, (k + 0.47) / n), (l) => {
        g.surface('paint', shape(0, 0, l, 1.56), 0.107, 0xb4b4ac)
      })
  }
  // Short angled bays stay between the traffic lane and the planting curb.
  const curb = (u) => edge0(u) - 5.43
  g.surface(
    'asphalt',
    [
      [-149, edge0(-149)],
      [65, edge0(65)],
      [65, curb(65)],
      [-149, curb(-149)],
    ],
    0.091,
    0x96928b
  )
  for (const [start, count] of bays) {
    for (let i = 0; i <= count; i++) {
      const u = start + 3.07 * i
      strip([u, edge0(u) - 0.21], [u + 2.21, curb(u) + 0.21], 0.094, 0.104, 0xeee4cd)
    }
  }
  const planting = [
    [
      [-145, -14.29],
      [-126, -14.26],
      [-123, -17.42],
      [-133, -16.73],
      [-140, -16.86],
    ],
    [
      [-99.4, -14.11],
      [-80, -13.95],
      [-80.3, -15.61],
      [-97.2, -16.36],
    ],
    [
      [-65.6, -13.84],
      [-46.1, -13.76],
      [-44.4, -15.21],
      [-64.4, -15.69],
    ],
    [
      [-42, -13.59],
      [-14.6, -13.37],
      [-14.6, -17.7],
      [-23.5, -19.25],
      [-34.2, -15.64],
    ],
    [
      [12, -13.32],
      [31.4, -13.03],
      [30.67, -15.56],
      [13.61, -15.94],
    ],
  ]
  planting.forEach((poly, i) => {
    g.prism('stone', poly, 0.09, 0.31, 0x999287, 'garden', i % 2 ? 0x81814b : 0x717d48)
    course(g, poly, 0.3, 0.24, 0.21, 0xe3ddc7)
    const [p, q] = poly
    for (let j = 1; j <= 18; j++) {
      const [x, z] = mix2(p, q, j / 19)
      g.trim(x, 0.39, z - 0.67, 0.91, 0.25 + 0.094 * Math.sin(j), 0.83, j % 7 < 4 ? 0x963f35 : 0x70773e)
    }
  })
  // Two long planted strips and a shallow turquoise-edged court.
  for (const v of [-15.06, -21.02]) {
    g.trim(-177, 0.09, v, 42.31, 0.21, 3.91, 0xb5b2a2)
    g.trim(-177, 0.31, v, 41.96, 0.089, 3.58, 0x71814d)
    for (let j = 0; j <= 15; j++) g.trim(-197.5 + j * 2.72, 0.39, v, 0.094, 0.021, 3.51, 0xb4b096)
  }
  const pool = [
    [-139.2, -18.71],
    [-120.4, -16.52],
    [-117.1, -20.45],
    [-118.1, -24.32],
    [-138, -24.46],
  ]
  g.prism('stone', pool, 0.093, 0.23, 0xa3a49c, 'pave', 0xcac4b3)
  course(g, pool, 0.24, 0.14, 0.37, 0xdadacf)
  for (const path of [
    [
      [-132, -23.7],
      [-137.31, -23.67],
      [-138.3, -19.21],
      [-129, -18.1],
    ],
    [
      [-125.1, -17.76],
      [-120.83, -17.36],
      [-118, -20.65],
      [-118.84, -23.51],
      [-123.03, -23.51],
    ],
  ]) {
    g.strip('windowGlass', path, 0.87, 0.354, 0x6ab9c1)
  }
  for (const v of [-1, 1])
    g.strip(
      'paint',
      [
        [-19, -19.3],
        [-14, -22.74],
        [2, -22.4],
        [6.8, -18.4],
        [-2, -16.46],
        [-19, -19.3],
      ].map(([x, z]) => [x, z + v * 0.31]),
      0.16,
      0.112,
      grey
    )
  strip([-256, edge0(-256)], [68, edge0(68)], 0.24, 0.117, 0xd7d6ca)
  for (const x of [-146, -72.2, 5.9, 68.5]) {
    for (let i = -2; i <= 2; i++)
      g.surface('paint', shape(x + i * 0.88, edge0(x) - 2.72, 0.38, 4.62), 0.117, 0xe8ddc4)
    for (const s of sides) g.cyl('metal', x + s * 2.3, 0.09, edge0(x) - 6.38, 0.092, 0.77, 0x383e3c, 9)
  }
  for (const [x, z] of [
    [-226, -17.32],
    [-207, -17.36],
    [-138, -27.5],
    [-107, -19.84],
    [-19, -21.66],
    [24, -17.69],
    [46, -16.65],
  ]) {
    for (const s of sides) g.trim(x + s * 0.77, 0.09, z, 0.14, 0.41, 0.6, 0x4b4c45)
    for (let k = -2; k <= 2; k++) g.trim(x, 0.48, z + 0.127 * k, 2.17, 0.083, 0.102, 0x966b44)
  }
  for (const x of [-148.3, -68.6, 6.07, 69.24]) {
    const z = x === -68.6 ? -26.4 : -27.6
    for (const s of sides) {
      g.cyl('metal', x + 3.62 * s, 0.09, z, 0.081, 3.28, 0x4e4c41, 8)
      g.unit('illuminated', x + 3.62 * s, 3.29, z, 0.37, 0.47, 0.37, 0xeddfc8)
      g.trim(x + 3.62 * s, 3.73, z, 0.56, 0.12, 0.56, 0x524c41)
    }
  }
  for (const x of [-235, -211, 29, 46]) planter(g, x, x < 0 ? -12.16 : -14.67, 3.71, 1.48)
}
