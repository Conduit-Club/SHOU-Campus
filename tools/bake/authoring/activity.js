import { PI } from './geometry.js'
import { sign, signMaterial } from './materials.js'
import { course, glassDoors, glazing, condensers } from './architecture.js'
import { rail } from './entry-steps.js'
import { activitySite, foyer, seam, landingTop, mainFront, hall } from './activity-plan.js'
import { southWing } from './activity-wing.js'

const brick = 0x746c68,
  trim = 0xb9b3a8,
  stone = 0xe2dcd0,
  coping = 0x9a9c9a
const frame = 0x494d4b,
  apron = 0xbeb7ad,
  slate = 0x414146
const roof = 9.82
const sides = [-1, 1]

// The innermost run starts on the entrance landing, the outer one
// at plaza level. The turn is at the far end of the glass wall.
function returnRamp(g) {
  const turn = 15.71,
    outer = 13.03,
    half = 14.88,
    inner = 16.73
  const grade = 0.083,
    mid = 0.476,
    end = 17.72
  g.tread(half, 0.049, (turn + end) / 2, inner - outer, mid - 0.049, end - turn, apron, 'stone')
  g.frame(0, 0, -PI / 2, () => {
    for (const [u, v, h] of [
      [(half + inner) / 2, mainFront, landingTop],
      [(outer + half) / 2, 10.18, grade],
    ]) {
      g.ramp(v, turn, -u, 1.85, h, mid, apron)
      for (const s of sides) {
        const z = -u + s * 0.86
        g.beam('stone', [v, h + 0.045, z], [turn, mid + 0.045, z], 0.123, 0.095, trim)
        rail(g, [v, h, z], [turn, mid, z], 6)
      }
    }
  })
  for (const u of [outer + 0.065, inner - 0.065]) {
    g.trim(u, mid, (turn + end) / 2, 0.123, 0.096, end - turn, trim)
    rail(g, [u, mid, turn], [u, mid, end - 0.06], 1)
  }
  g.trim(half, mid, end - 0.06, inner - outer, 0.09, 0.13, trim)
  rail(g, [outer + 0.065, mid, end - 0.06], [inner - 0.065, mid, end - 0.06], 3)
}

function grandStair(g) {
  // Each strip meets the diagonal wing in a mitre. Terminate the
  // bottom five at the ramp curb, leaving the top open to the turn.
  for (let j = 0; j < 6; j++) {
    const y = landingTop - j * 0.15,
      a = j ? mainFront + 0.36 * (j - 1) : -0.018,
      b = mainFront + 0.36 * j
    const end = j ? 12.91 : 16.88
    const ring = [
      [seam - a, a],
      [end, a],
      [end, b],
      [seam - b, b],
    ]
    g.landing('stone', ring, 0.036, y - 0.036, 0x8b857e, 'pavers', j ? 0xcac6bd : apron)
    const w = end - seam + b,
      u = end - w / 2
    g.trim(u, y - 0.052, b + 0.008, w, 0.051, 0.02, 0xebe6df)
    g.trim(u, y, b - 0.073, w, 0.003, 0.024, 0x797a79)
  }
  for (const u of [-20, -16, -12, -8, -4, 0, 4, 8, 12]) g.trim(u, landingTop, 5.2, 0.018, 0.004, 1.9, 0x827e76)
  g.beam('stone', [12.975, landingTop + 0.07, mainFront], [12.975, 0.226, 8.12], 0.166, 0.166, trim)
  g.guard([12.975, mainFront], [12.975, 8.12])
  g.tread(13.895, 0.048, (mainFront + 8.12) / 2, 1.97, landingTop - 0.048, 8.12 - mainFront, apron, 'pavers')
  rail(g, [13, landingTop, 8.06], [14.88, landingTop, 8.06], 2)
  rail(g, [13, landingTop, mainFront], [13, landingTop, 8.06], 2)
  returnRamp(g)
}

// Recessed doors under the continuous pale stone lintel. The
// upper window groups sit behind the eave, above the door heads.
function portico(g) {
  const pitch = 7.35,
    top = landingTop
  grandStair(g)
  signMaterial(g.mats, 'unionStone', '学生活动中心', '#655954', 'KaiTi,STKaiti,serif', 89)
  for (const j of [-1, 0, 1]) {
    g.frame(j * pitch, 0, 0, () => {
      glassDoors(g, pitch - 0.15, top, 0.164, 3.652, 2, frame)
      g.unit('illuminated', 0, 4.583, 2.65, 1.43, 0.052, 0.31, 0xffebc8)
      for (const s of sides) g.trim(s * 1.83, top + 1.14, 0.411, 3.56, 0.052, 0.031, 0xb39d79)
    })
  }
  for (const u of [-pitch / 2, pitch / 2]) {
    g.box('stone', u, top, 3.65, 1.02, 3.68, 1.06, stone)
    g.gateBlock(u, 3.65, 1.02, 1.06)
    g.trim(u, top, 3.65, 1.055, 0.35, 1.095, 0xb1aaa0)
    for (let i = 1; i < 6; i++) g.trim(u, top + i * 0.62, 3.65, 1.034, 0.011, 1.074, trim)
  }
  const a = seam - 4.16,
    b = 16.88
  for (const [side, left, right] of [
    [-1, a, -10.55],
    [1, 10.55, b],
  ]) {
    const wall = [
      [side < 0 ? seam : left, 0],
      [right, 0],
      [right, 4.16],
      [left, 4.16],
    ]
    g.prism('stone', wall, top, 3.68, stone)
    g.guard(...wall, wall[0])
    g.trim((left + right) / 2, top + 0.006, 4.17, right - left, 0.35, 0.042, trim)
    g.trim(side * 13.73, top + 1.27, 4.175, 0.57, 0.98, 0.08, 0xb8a88f)
    for (let i = 0; i < 7; i++) g.trim(side * 13.73, top + 1.4 + i * 0.086, 4.219, 0.36, 0.022, 0.011, 0x70665b)
  }
  g.prism(
    'stone',
    [
      [seam, 0],
      [b, 0],
      [b, 4.16],
      [a, 4.16],
    ],
    4.627,
    1.754,
    stone
  )
  g.trim((a + b) / 2, 6.336, 4.13, b - a, 0.121, 0.315, trim)
  for (let i = -12; i < 10; i++) {
    const u = 1.71 * i
    g.trim(u, 4.66, 4.163, 0.012, 1.67, 0.013, 0xc3bcb1)
  }
  sign(g, 'unionStone', 0, 4.854, 4.215, 9.39, 1.178)
  const line = 3.58
  g.prism(
    'brick',
    [
      [seam, 0],
      [b, 0],
      [b, line],
      [seam - line, line],
    ],
    6.378,
    3.21,
    brick
  )
  for (const [u, w, n] of [
    [-18.32, 2.02, 2],
    [-14.76, 0.79, 1],
    [-12.43, 2.07, 2],
    [-7.58, 2.52, 3],
    [0, 5.43, 6],
    [5.52, 1.97, 2],
    [9.75, 2.07, 2],
    [13.52, 2.07, 2],
    [15.82, 0.79, 1],
  ]) {
    g.frame(u, line, 0, () => {
      glazing(g, w, 6.59, 2.29, n)
      g.trim(0, 6.48, 0.157, w + 0.19, 0.116, 0.31, trim)
      g.trim(0, 8.26, 0.23, w, 0.087, 0.085, frame)
    })
  }
  for (const u of [-20.34, 16.33]) g.trim(u, 6.37, 3.875, 0.127, 3.21, 0.113, stone)
  const ridge = 1.52
  gable(g, seam - ridge, 16.88, 4.38, ridge, 9.81, 11.07, true)
}

function gable(g, a, b, v, ridge, low, high, skew = false) {
  const left = skew ? a + ridge - v : a
  g.face(
    'tile',
    [
      [left, low, v],
      [b, low, v],
      [b, high, ridge],
      [a, high, ridge],
    ],
    slate
  )
  g.surface(
    'stone',
    [
      [a, ridge],
      [b, ridge],
      [b, v],
      [left, v],
    ],
    low - 0.04,
    trim,
    [],
    true
  )
  g.trim((left + b) / 2, low - 0.63, v, b - left, 0.654, 0.277, 0xd0ccc4)
  g.trim((left + b) / 2, low - 0.064, v, b - left, 0.136, 0.299, frame)
  g.trim((a + b) / 2, low - 0.1, ridge, b - a, high - low + 0.21, 0.26, 0xaca89f)
  for (const [p, q] of [
    [left, a],
    [b, b],
  ]) {
    g.beam('stone', [p, low, v], [q, high, ridge], 0.183, 0.168, trim)
    g.face(
      'brick',
      [
        [p, low, v],
        [q, low, ridge],
        [q, high, ridge],
      ],
      brick
    )
  }
}

// The glass ribbon turns the corner at ground level. Four incisions break
// the parapet on each return. Keep their upper ends open to the sky.
function hallCorner(g, otherSide) {
  for (const z of [7.14, 9.08, 11.02, 12.96]) {
    const u = otherSide ? 50.94 : 16.88
    g.frame(u, z, otherSide ? PI / 2 : -PI / 2, () => {
      glazing(g, 0.538, 7.28, 5.36, 1, 0.075)
      g.trim(0, 7.18, 0.14, 0.63, 0.118, 0.33, trim)
    })
  }
  const a = otherSide ? 46.68 : 16.88
  g.box('brick', a + 2.13, 8.29, 13.82, 4.26, 4.37, 8.16, brick)
  g.trim(a + 2.13, 12.66, 17.86, 4.42, 0.198, 0.34, coping)
  g.trim(otherSide ? 46.68 : 21.14, 12.66, 13.82, 0.29, 0.198, 8.19, coping)
  const u = otherSide ? 50.94 : 16.88
  for (const [start, end] of [
    [4.18, 6.87],
    [7.41, 8.81],
    [9.35, 10.75],
    [11.29, 12.69],
    [13.23, 17.9],
  ]) {
    g.trim(u, 12.66, (start + end) / 2, 0.29, 0.198, end - start, coping)
  }
}

function reportHall(g) {
  const side = 16.88
  const high = [
    [seam, 0],
    [side, 0],
    [side, 17.9],
    [50.94, 17.9],
    [50.94, -25.07],
    [53.69, -25.07],
    [53.69, -41.13],
    [31.81, -41.13],
    [29.54, seam - 29.54],
  ]
  const wall = [
    [seam, 0],
    [side, 0],
    [side, 9.84],
    [21.12, 9.84],
    [21.12, 14.08],
    [46.72, 14.08],
    [46.72, 9.84],
    [50.94, 9.84],
    ...high.slice(4),
  ]
  g.prism('brick', foyer, 0.063, 5.587, brick, 'pavers', 0xd5cfc4)
  g.prism('brick', high, 5.65, 2.676, brick, 'roof', frame)
  g.prism('brick', wall, 8.326, roof - 8.326, brick, 'roof', slate)
  course(g, foyer.slice(2, -1), 0.074, 0.57, 0.216, 0x8a8381, false)
  // Dark continuous high window overlooking the triangular roof.
  for (const [u, dir, start] of [
    [side, -1, -26.34],
    [50.94, 1, -25.02],
  ]) {
    const z = (start + 9.75) / 2,
      w = 9.75 - start
    g.box('brick', u - dir * 0.23, roof, z, 0.46, 12.66 - roof, w, brick)
    g.trim(u - dir * 0.18, 12.66, (start + 4.19) / 2, 0.52, 0.198, 4.19 - start, coping)
    g.frame(u, z, (dir * PI) / 2, () => {
      g.frame(1.86 * dir, 0, 0, () => {
        glazing(g, w - 4.14, 10.14, 2.13, Math.round((w - 4.14) / 1.84))
        for (const t of [10.03, 12.27]) g.trim(0, t, 0.13, w - 3.72, 0.16, 0.33, 0x5e5b57)
      })
    })
  }
  for (const s of [false, true]) hallCorner(g, s)
  // Plaza return and full-height light behind the ramp.
  g.frame(side, 11, -PI / 2, () => {
    glazing(g, 13.88, 1.021, 3.94, 11, 0.084)
    g.trim(0, 0.65, 0.07, 13.88, 0.353, 0.29, 0x918c84)
    g.trim(0, 4.916, 0.081, 13.88, 0.185, 0.403, trim)
    for (let j = 0; j < 3; j++)
      g.beam('metal', [-5.8, 1.19 + j * 0.36, 0.22], [0.73, 3.83 + j * 0.36, 0.22], 0.061, 0.059, 0x607178)
  })
  for (const [u, w, n] of [
    [19.01, 4.31, 3],
    [31.65, 15.44, 11],
    [44.68, 6.06, 4],
  ]) {
    g.frame(u, 17.9, 0, () => glazing(g, w, 0.956, 3.99, n, 0.09, true))
  }
  g.trim(33.91, 4.916, 18.007, 34.19, 0.185, 0.424, trim)
  g.frame(33.91, 17.9, 0, () => glazing(g, 25.52, 6.07, 2.08, 18))
  for (const y of [5.9, 8.14]) g.trim(33.91, y, 18.12, 25.58, 0.216, 0.65, 0xd0cabe)
  gable(g, 21.06, 46.76, 18.46, 14.08, 8.872, 11.53)
  g.trim(33.91, 11.53, 14.08, 25.9, 0.145, 0.31, coping)
  g.trim(33.91, 8.252, 17.91, 25.65, 0.11, 1.31, frame)
  course(g, high.slice(5), roof, 0.522, 0.314, brick, false)
  course(g, high.slice(5), roof + 0.522, 0.16, 0.358, coping, false)
  g.trim(50.72, roof, -25.02, 0.53, 3, 0.26, brick)
}

function alongCanal(g) {
  // Lower rooms project beyond the first-floor strip windows.
  g.frame(54.18, -10.39, PI / 2, () => {
    glazing(g, 16.32, 0.78, 3.63, 12)
    for (const s of sides) {
      for (const x of [9.85, 11.78, 13.71])
        g.frame(x * s, 0, 0, () => {
          glazing(g, 0.9, 0.84, 2.86, 1)
          g.trim(0, 0.73, 0.156, 1.01, 0.139, 0.31, trim)
        })
    }
    g.trim(0, 5.39, 0.04, 29.48, 0.329, 0.37, coping)
    g.trim(0, 5.65, 0, 29.5, 0.356, 0.229, brick)
    for (const s of sides) g.trim(14.61 * s, 5.65, -1.55, 0.226, 0.36, 3.36, brick)
  })
  g.frame(50.94, -10.39, PI / 2, () => {
    glazing(g, 22.07, 6.13, 3.01, 16)
    condensers(g, 3.29, 1.36, 5.65, 2, 0, 1.44)
  })
  for (const t of [-27.72, -33.08, -38.42]) {
    g.frame(53.69, t, PI / 2, () => {
      glazing(g, 1.87, 0.702, 8.23, 1)
      for (const s of sides) g.box('brick', s * 1.83, 0.63, 0.49, 1.66, 9.58, 1.17, brick)
      for (const y of [8.01, 8.86]) g.trim(0, y, 0.87, 2.26, 0.25, 0.36, trim)
      g.trim(0, 10.21, 0.56, 5.29, 0.2, 1.37, coping)
    })
  }
  g.frame(42.65, -41.13, PI, () => {
    glazing(g, 19.84, 0.85, 8.23, 14, 0.123)
    g.trim(0, 9.08, 0.16, 20.21, 0.22, 0.43, trim)
    g.trim(-0.06, 2.581, 0.27, 4.01, 5.34, 0.316, trim)
    g.box('brick', -0.06, 2.837, 0.443, 3.53, 4.82, 0.143, brick)
    g.box('brick', -9.38, 0.05, 0.12, 3.22, 10.55, 0.61, brick)
  })
}

function lantern(g) {
  // Clip the last two corners of the skylight to the diagonal roof.
  const pane = [
    [-6.72, -7.04],
    [12.93, -7.04],
    [12.93, -27.51],
    [10.72, -27.51],
    [-6.72, -10.07],
  ]
  g.prism('metal', pane, roof, 0.368, frame, 'skylight', 0x647279)
  course(g, pane, roof + 0.3, 0.143, 0.142, frame)
  for (let j = 1; j < 11; j++) {
    const u = -6.72 + (j * 19.65) / 11,
      v = -7.04 - (j * 20.47) / 11
    g.line('metal', [u, -7.04], [u, Math.max(-27.51, -16.79 - u)], roof + 0.35, 0.052, 0.064, frame)
    g.line('metal', [12.93, v], [Math.max(-6.72, -16.79 - v), v], roof + 0.35, 0.052, 0.064, frame)
  }
  condensers(g, 1.48, -2.65, roof, 1)
  g.trim(5.01, roof, -2.53, 1.48, 0.81, 1.94, 0x6e6f65)
  g.trim(2.83, roof + 0.16, -2.79, 4.52, 0.15, 0.213, trim)
  g.trim(6.92, roof + 0.12, -2.42, 2.83, 0.53, 0.53, 0x575653)
}

function auditoriumRoof(g) {
  const deck = 16.29
  g.prism('brick', hall, roof, deck - roof, brick, 'concrete', 0xa8a198)
  course(g, hall, deck, 0.47, 0.25, 0xc3bfb5)
  course(g, hall, deck + 0.47, 0.186, 0.38, coping)
  for (const s of sides) {
    const x = 33.04 + s * 12.49
    for (const v of [-23.43, -10.11, 3.24]) g.trim(x, roof, v, 0.142, 6.53, 0.119, 0xd9d5cd)
    for (const v of [-27.35, 7.12]) {
      g.trim(33.04 + s * 10.65, deck, v, 1.47, 0.947, 1.35, 0x978f84)
      g.trim(33.04 + s * 10.65, deck + 0.947, v, 1.67, 0.115, 1.56, stone)
    }
    for (let i = 0; i < 4; i++) {
      const v = -9.81 + i * 1.82
      if (s < 0) {
        g.trim(33.04, deck, v, 1.86, 1.644, 1.746, 0xd1cfc6)
        g.cyl('metal', 33.04, deck + 1.644, v, 0.686, 0.07, frame, 12)
        g.trim(33.04, deck + 0.388, v, 3.07, 0.147, 0.151, trim)
      }
      g.pane(33.04 + s * 0.942, deck + 0.42, v, 0.073, 1.079, 1.49, 0x475155)
      g.trim(33.07 + s * 1.76, deck, 3.29 + i * 1.29, 0.123, 1.925, 0.123, frame)
    }
    // Follow the long axis of the high roof. Both runs meet the
    // cabinets and turn to the short blue screen at the far parapet.
    const u = 33.04 + s * 1.43
    g.trim(u, deck + 0.39, -0.768, 0.171, 0.146, 19.72, 0xcdc7bd)
    for (let i = 0; i <= 7; i++) g.trim(u, deck, -9.74 + i * 2.6, 0.348, 0.39, 0.22, 0x797670)
    g.trim(u, deck + 0.39, 7.08, 0.164, 1.44, 0.167, trim)
    g.trim(33.04 + s * 6.27, deck + 0.286, 6.16, 9.85, 0.157, 0.162, trim)
    for (let i = 0; i <= 4; i++) g.trim(33.04 + s * (2.14 + 2.15 * i), deck, 6.16, 0.197, 0.29, 0.31, frame)
  }
  g.trim(33.04, deck, 5.21, 1.96, 1.39, 3.14, 0x685b52)
  // Screen and short access ladder on the back wall.
  g.trim(33.04, deck + 1.83, 5.22, 4.69, 0.146, 5.97, 0x527999)
  for (let i = 0; i < 8; i++) g.trim(31.01 + i * 0.58, deck + 1.973, 5.22, 0.071, 0.056, 5.78, 0x648895)
  for (const u of [39.23, 39.93]) g.trim(u, roof + 1.61, -29.19, 0.068, 6.32, 0.074, 0x705a4c)
  for (let i = 0; i < 17; i++) g.trim(39.57, roof + 1.75 + i * 0.35, -29.19, 0.74, 0.051, 0.068, 0x705a4c)
  for (const v of [-19.2, -26.16]) {
    g.trim(29.56, deck, v, 3.97, 0.68, 1.67, 0x79756a)
    g.trim(30.89, deck + 0.62, v, 1.16, 0.53, 1.38, 0x7f5d47)
    g.trim(31.77, deck + 0.35, v, 0.89, 0.87, 1.46, 0x515e5c)
  }
  g.trim(31.74, deck + 0.25, -19.05, 0.126, 0.118, 17.23, trim)
  for (let i = 0; i < 6; i++) g.trim(31.74, deck, -12.39 - 2.98 * i, 0.229, 0.25, 0.182, frame)
  for (const v of [-29.32, -31.92, -34.31]) g.trim(42.87, roof, v, 0.29, 0.21, 0.194, frame)
  for (const u of [39.23, 39.93])
    for (const v of [2.15, 7.11]) g.trim(u, roof + v, -28.995, 0.057, 0.064, 0.445, 0x705a4c)
  condensers(g, 42.87, -33.65, roof, 3, PI / 2, 1.5)
  g.trim(42.87, roof + 0.21, -31.82, 0.217, 0.217, 5.84, trim)
}

export function activityCentre(g, key) {
  g.frame(activitySite.x, activitySite.z, activitySite.yaw, () => {
    reportHall(g)
    portico(g)
    alongCanal(g)
    lantern(g)
    auditoriumRoof(g)
  })
  southWing(g, key)
}
