import { PI, TAU, mix2, offset, len } from './geometry.js'
import { shape, span, subdivision } from './fabric.js'
import { signMaterial, sign } from './materials.js'
import { course, edges, parapet, splitRoof, planter } from './architecture.js'
import { displayMaterial, shopSign, storefront } from './shop-windows.js'
import { streetFrame, arcadeBays, retailPlan, edgeOfRoad as edge0, bays } from './shangyuan-plan.js'

const ivory = 0xeadbc7,
  chalk = 0xece7db,
  bronze = 0x5c473e,
  ink = 0x3b4244
const sides = [-1, 1]
const heights = [4.22, 7.92, 11.62]
const gallery = (id, j) => (id === 52 ? j > 0 : id === 53 ? j < 2 : id === 51 && j === 2)
// Upper galleries return around the inward corners of the two central
// shopping courts. Over the display windows the occupied wall steps
// forward again. Keep the grey brick spandrels behind the stone piers.
function arcade(g, { front, recessed, stairs }, id) {
  let y = 0.083
  for (const { outline, top } of stairs) {
    g.prism('stone', outline, y, top - y, 0x8e877e, 'paving', top > 0.46 ? 0xc7bcaf : 0xb5ab9e)
    y = top
  }
  edges(
    g,
    front,
    (l, j) => {
      const bays = arcadeBays(front, j),
        bay = l / bays
      const open = gallery(id, j)
      const gable = (id === 52 && j === 0) || (id === 53 && j === 2)
      g.trim(0, 3.88, -0.85, l, 0.31, 2.93, 0xbcb4a8)
      for (const level of heights) {
        g.trim(0, level - 0.2, 0.08, l, 0.24, 0.74, chalk)
        g.trim(0, level - 0.34, 0.26, l, 0.14, 0.26, 0x938a7d)
      }
      for (let i = 0; i < bays; i++) {
        const x = ((i + 0.5) / bays - 0.5) * l,
          w = bay - 0.67,
          k = i + 2 * j + id
        g.frame(x, 0, 0, () => shopSign(g, bay - 0.49, k), 0.2)
        if (k % 2 === 0) g.unit('illuminated', x, 3.83, -1.11, 1.59, 0.072, 0.24, 0xffeed5)
        for (let f = 0; f < 2; f++) {
          const h = heights[f]
          if (open) {
            g.trim(x, h, 0, w + 0.25, 0.86, 0.31, f ? 0xb6b3aa : 0x9c9a93)
            g.trim(x, h + 0.86, 0, w + 0.3, 0.15, 0.54, ivory)
            if (!f && k % 3 !== 0) g.frame(x, 0, 0, () => shopSign(g, w + 0.08, k + 2, true), h + 0.04)
            for (const s of sides) g.trim(x + s * 0.37 * w, h + 1.03, 0, 0.046, 0.17, 0.046, ink)
            g.trim(x, h + 1.19, 0, w + 0.3, 0.055, 0.073, ink)
            g.trim(x, h + 3.22, -1.11, w + 0.42, 0.17, 0.21, 0x988e7c)
            continue
          }
          // The gabled ends have a taller, narrow window group and a pale
          // frame. The hotel wing has smaller punched openings.
          const end = gable && (id === 52 ? i === 0 : i === bays - 1)
          const glazing = w * (end ? 0.69 : id === 51 ? 0.79 : 0.94)
          const sill = h + (end ? 0.43 : 0.83),
            height = end ? 2.8 : 2.31
          g.trim(x, h, -0.14, w + 0.39, 3.48, 0.38, end ? chalk : ivory)
          g.pane(x, sill, 0.1, glazing, height, 0.16, ink)
          const panes = end ? 3 : 4,
            pitch = glazing / panes
          for (let p = 0; p < panes; p++) {
            const u = x + (p + 0.5 - panes / 2) * pitch
            g.unit(
              (k + f + p) % 14 === 0 ? 'hot' : 'pane',
              u,
              sill + 0.08,
              0.203,
              pitch - 0.081,
              height - 0.16,
              0.058,
              (i + j + p) % 3 ? 0x52646e : 0x3a515a
            )
            if (p) g.trim(u - pitch / 2, sill, 0.231, 0.084, height, 0.12, ink)
          }
          g.trim(x, sill + height * 0.71, 0.242, glazing, 0.074, 0.125, ink)
          g.trim(x, sill - 0.122, 0.19, glazing + 0.13, 0.13, 0.44, chalk)
          if (f === 1 && id !== 51 && !end && k % 3 === 1)
            g.frame(x, 0, 0, () => shopSign(g, w + 0.08, k + 4, true), h + 0.02)
        }
      }
      for (let i = 0; i <= bays; i++) {
        if (j > 0 && i === 0) continue
        const x = (i / bays - 0.5) * l
        g.trim(x, 0.45, 0.045, 0.6, 11.21, 1.01, 0xd9cdb8)
        g.trim(x, 0.49, 0.08, 0.73, 0.74, 1.13, 0x887e72)
        g.trim(x, 1.2, 0.11, 0.79, 0.14, 1.13, 0xb5aa9a)
        g.trim(x, 4.29, 0.58, 0.17, 7.17, 0.126, 0xafa18f)
        for (const level of heights) g.trim(x, level - 0.17, 0.12, 0.79, 0.32, 1.14, chalk)
      }
    },
    false
  )
  // Close each end of a projected upper storey once, including diagonal mitres.
  front.forEach((p, j) => {
    const left = j > 0 && !gallery(id, j - 1)
    const right = j < front.length - 1 && !gallery(id, j)
    if (left !== right) span(g, p, recessed[j], (l) => g.trim(0, 4.15, 0, l, 7.4, 0.18, ivory))
  })
  edges(
    g,
    recessed,
    (l, j) => {
      const n = arcadeBays(front, j)
      for (let i = 0; i < n; i++)
        g.frame(((i + 0.5) / n - 0.5) * l, 0, 0, () => storefront(g, l / n - 0.14, i + 2 * j + id), 0.27)
    },
    false
  )
}
// Recessed entrances on both sides of the central passage, between
// the corner columns and the rear service stairs.
function shopReturn(g, ground, id) {
  const left = id === 52
  const a = left ? ground[6] : ground[9],
    b = left ? ground[5] : ground[0]
  const c = mix2(a, b, 7.74 / len(a, b))
  span(g, ...(left ? [a, c] : [c, a]), (l) => {
    for (const s of sides) {
      const x = (s * l) / 4
      g.frame(x, 0, 0, () => storefront(g, l / 2 - 0.24, id + s), -0.09)
      for (const h of heights.slice(0, 2)) {
        g.trim(x, h - 0.14, 0.012, l / 2, 3.75, 0.19, ivory)
        g.pane(x, h + 0.58, 0.16, 3.12, 2.47, 0.19, ink)
        for (const k of [-1, 0, 1]) g.trim(x + k * 0.78, h + 0.58, 0.28, 0.074, 2.47, 0.082, bronze)
        g.trim(x, h + 2.38, 0.28, 3.12, 0.082, 0.09, bronze)
        g.trim(x, h + 0.45, 0.21, 3.25, 0.13, 0.43, chalk)
      }
      g.trim(s * (l / 2 - 0.1), 0.17, 0.12, 0.34, 11.47, 0.48, ivory)
      g.trim(x, 3.67, 0.62, 0.12, 0.15, 1.32, bronze)
      g.unit('illuminated', x, 3.33, 0.8, 1.12, 0.052, 0.15, 0xfff2dc)
    }
    for (const h of heights) g.trim(0, h - 0.24, 0.18, l, 0.28, 0.47, chalk)
    g.trim(0, 3.21, 0.12, l, 0.54, 0.24, bronze)
    g.trim(0, 3.39, 0.75, l, 0.16, 1.7, 0x484443)
  })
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
    // The small flat roof belongs above the front gallery. Extending its
    // walls down to the pavement would block the through route below.
    g.frame(0, 13, 0, () => {
      g.box('stone', 0, 11.65, 0, 5.77, 2.04, 5.61, ivory)
      const rim = shape(0, 0, 5.63, 5.47)
      g.surface('roof', rim, 13.7, 0x596066)
      parapet(g, rim, 13.7, chalk, 0.24, 0.49)
      for (let k = 0; k < 4; k++)
        g.frame(0, 0, (PI * k) / 2, () => {
          g.trim(0, 11.69, 2.8, 5.8, 0.24, 0.38, chalk)
          g.pane(0, 12.12, 2.81, 3.86, 0.99, 0.21, 0x413d38)
          for (let i = -3; i <= 3; i++) g.trim(i * 0.53, 12.12, 2.94, 0.065, 1, 0.09, 0x705647)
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
    g.cyl('roof', 0, 12, 0, 7.87, 0.09, 0x514e49, 48)
    g.ring('stone', 0, 0, 7.88, 8.42, 0, TAU, 12.61, 0.13, ivory, 48)
    g.frame(0, 0, 0.38, () => {
      g.trim(0, 3.41, 8.28, 6.08, 1.31, 0.49, 0x494137)
      sign(g, 'sharedName', 0, 3.56, 8.554, 3.72, 1.04)
      g.trim(0, 3.34, 8.88, 6.48, 0.17, 2.02, 0x978a7a)
      g.pane(0, 0.21, 8.29, 4.78, 2.98, 0.24, 0x364950)
      for (let j = -2; j <= 2; j++) g.trim(j * 1.16, 0.18, 8.43, 0.095, 3.06, 0.13, 0x92887b)
      for (const s of sides) g.trim(s * 0.13, 1.04, 8.57, 0.05, 0.74, 0.063, ivory)
      g.trim(0, 2.66, 8.43, 4.78, 0.13, 0.18, 0xb3a48f)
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
        g.face('brick', [[(s * w) / 2, y, s * d], [(s * w) / 2, y, -s * d], ridge], 0xe4d9c5)
        g.trim(s * (w / 2 + 0.016), y + 0.47, 0, 0.12, 0.75, 1.2, ink)
        for (let k = 0; k < 5; k++)
          g.trim(s * (w / 2 + 0.097), y + 0.5 + k * 0.146, 0, 0.09, 0.055, 1.14, 0x837766)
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
        plan = retailPlan(b)
      const { ring, front, ground } = plan
      g.group('上元路 · 共享区' + (id - 50) + '号楼', () => {
        subdivision(g, 'shops', ground, 0.11, 4.19, 0xe9ded0, 4.94, 1)
        subdivision(g, 'cityLight', ground, 4.19, 11.76, 0xdbd4c0, 4.23, 2)
        for (const level of heights) g.prism('concrete', ring, level - 0.24, 0.24, 0xbcb2a2, 'paving', 0xb9b5a9)
        g.surface('roof', ring, 11.76, 0xa19b8d)
        course(g, ring, 11.44, 0.42, 0.39, chalk)
        course(g, ground, 0.08, 0.42, 0.34, 0x736154)
        arcade(g, plan, id)
        if (id === 52 || id === 53) shopReturn(g, ground, id)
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
  // Two long planted strips and a cut-corner forecourt with inset paving.
  for (const v of [-15.06, -21.02]) {
    g.trim(-177, 0.09, v, 42.31, 0.21, 3.91, 0xb5b2a2)
    g.trim(-177, 0.31, v, 41.96, 0.089, 3.58, 0x71814d)
    for (let j = 0; j <= 15; j++) g.trim(-197.5 + j * 2.72, 0.39, v, 0.094, 0.021, 3.51, 0xb4b096)
  }
  const court = [
    [-139.2, -18.71],
    [-120.4, -16.52],
    [-117.1, -20.45],
    [-118.1, -24.32],
    [-138, -24.46],
  ]
  g.surface('pave', court, 0.108, 0xb2ad9e)
  course(g, court, 0.09, 0.031, 0.37, 0xdadacf)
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
    g.strip('paint', path, 0.87, 0.119, 0x778b88)
  }
  for (const [x, z] of [
    [-134.32, -21.46],
    [-121.86, -20.87],
  ])
    planter(g, x, z, 3.31, 2.15)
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
