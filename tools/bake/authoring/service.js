import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { shopfront, course } from './architecture.js'
import { signMaterial, sign } from './materials.js'
import { storage, postDoor, postFront, parkHut } from './service-plan.js'
import { weatherSite } from './west-plan.js'

const pale = 0xd6d5cf,
  grey = 0x727d7f

// Keep the instruments small. Only the row spacing, hedge and prominent
// white marks can be read in plan. Slats and supports are illustrative.
export function weatherLawn(g) {
  const { x, z, yaw } = weatherSite
  const paint = 0xebeae2
  g.group('气象观测场', () =>
    g.frame(x, z, yaw, () => {
      g.surface('garden', shape(-5.11, 12.74, 27.6, 43.32), 0.069, 0x87984a)
      // The hedge and both openings belong to the permanent site boundary layer.
      const path = (u, v, w, d) => g.surface('paving', shape(u, v, w, d), 0.088, 0xc8c7b9)
      path(-5.11, -4.43, 1.11, 18.78)
      path(-5.11, 30.41, 1.11, 11.95)
      const posts = [-9.61, -0.18]
      for (const u of posts) path(u, 14.75, 0.61, 23.31)
      for (const v of [4.73, 10.25, 17.32, 24.32]) {
        g.surface('paving', shape(-5.11, v, 17.66, 0.62), 0.094, 0xd5d2c3)
      }
      for (const u of [-16.43, -11.42, -5.73, 1.92]) {
        g.trim(u, 0.08, 5.41, 0.96, 0.154, 0.88, pale)
        for (const s of [-1, 1]) g.trim(u + s * 0.226, 0.218, 5.41, 0.07, 1.18, 0.077, paint)
        for (let j = 0; j < 6; j++) g.trim(u, 1.38 + 0.084 * j, 5.41, 0.71, 0.063, 0.52, paint)
        g.trim(u, 1.86, 5.41, 0.88, 0.094, 0.66, paint)
      }
      for (const u of [-11.7, 1.61]) {
        g.cyl('metal', u, 0.075, -1.93, 0.335, 0.19, grey, 10)
        g.cyl('metal', u, 0.24, -1.93, 0.059, 3.2, paint, 8)
        g.trim(u, 2.47, -1.93, 1.37, 0.081, 0.085, grey)
        for (const s of [-1, 1]) g.trim(u + s * 0.632, 2.54, -1.93, 0.165, 0.178, 0.17, paint)
        g.cyl('metal', u, 3.44, -1.93, 0.081, 0.11, grey, 8)
      }
      for (const [u, v] of [
        [-13.31, 18.43],
        [-4.51, 25.71],
        [0.78, 18.3],
      ]) {
        g.trim(u, 0.07, v, 0.86, 0.141, 0.85, pale)
        g.cyl('metal', u, 0.21, v, 0.196, 0.51, 0xa2a7a2, 12)
        g.cyl('metal', u, 0.72, v, 0.177, 0.15, paint, 12, 0.224)
      }
    })
  )
}
function panels(g, x, z, w, d, y, color) {
  g.trim(x, y - 0.25, z, w, 0.24, d, grey)
  g.trim(x, y - 0.01, z, w, 0.07, d, color)
  const n = Math.ceil(w / 0.89)
  for (let j = 0; j < n; j++) g.trim(x + w * ((j + 0.5) / n - 0.5), y + 0.05, z, 0.052, 0.049, d, color)
}
function lockers(g, n) {
  for (let j = 0; j < n; j++) {
    const u = 0.93 * (j - (n - 1) / 2)
    g.trim(u, 0.15, 0, 0.94, 2.33, 0.65, 0x54636a)
    g.trim(u, 0.18, 0.334, 0.84, 2.24, 0.045, j === 1 ? 0x387e87 : 0xd6d6c7)
    for (let k = 1; k < 7; k++) g.trim(u, k * 0.31 + 0.25, 0.365, 0.85, 0.018, 0.016, 0x6e7473)
  }
}
// Glazing without door handles. The long bays beside the two service
// counters have fixed windows, distinct from the walk-up openings.
function glazing(g, x, z, w, n, y = 0.45, h = 2.52) {
  const steel = 0x4d5958
  g.pane(x, y, z, w, h, 0.126, 0x344d54)
  for (let k = 0; k <= n; k++) g.trim(x + w * (k / n - 0.5), y, z + 0.07, 0.083, h, 0.089, steel)
  for (const level of [y, y + h - 0.65, y + h - 0.065]) g.trim(x, level, z + 0.069, w, 0.076, 0.094, steel)
  g.trim(x, y - 0.09, z + 0.057, w + 0.092, 0.123, 0.227, pale)
}
function letterbox(g, x, z) {
  const green = 0x146644
  g.cyl('metal', x, 0.054, z, 0.311, 0.185, 0x42524c, 20)
  g.cyl('metal', x, 0.226, z, 0.262, 1.094, green, 20)
  g.cyl('metal', x, 1.303, z, 0.29, 0.062, 0x20583b, 20)
  g.cyl('metal', x, 1.358, z, 0.285, 0.121, green, 20, 0.081)
  g.trim(x, 1.094, z + 0.25, 0.29, 0.087, 0.04, 0x132823)
  g.trim(x, 1.184, z + 0.267, 0.316, 0.038, 0.15, green)
  g.trim(x, 0.789, z + 0.256, 0.23, 0.172, 0.022, 0xe1ded1)
  g.gateBlock(x, z, 0.58, 0.58)
}

export function postOffice(g, b) {
  const ring = b.geo[0][0]
  const base = b.groundGeo[0][0]
  const enamel = 0x076449,
    framing = 0xe2e1d6
  g.prism('stone', base, 0.06, 3.19, framing)
  g.prism('stone', ring, 3.24, 1.06, 0xe9e5d8)
  course(g, base, 0.06, 0.24, 0.148, 0x8a8681)
  panels(g, 34.52, 669.93, 13.09, 8.86, 4.56, 0x794f49)
  panels(g, 45.55, 669.93, 8.94, 8.86, 4.56, 0x736562)
  panels(g, 42.59, 676.14, 6.41, 4.09, 4.38, 0x637692)
  g.frame(postDoor, postFront, PI, () => {
    g.surface('paving', shape(0, -0.39, 3.86, 1.97), 0.092, 0xbebbad)
    shopfront(g, 3.85, 0.103, -1.03, 3.041, 0, true)
    g.trim(0, 0.094, -0.82, 3.86, 0.043, 0.34, 0x676862)
    for (const x of [-1.87, 1.87]) g.trim(x, 0.09, -0.39, 0.135, 3.19, 0.96, 0xc2c2b9)
    glazing(g, -6.49, 0.104, 6.57, 5, 0.681, 2.41)
    glazing(g, 7.1, 0.104, 3.56, 3, 0.69, 2.4)
    // The dark teal and red fascia runs split at the change of tenant.
    g.trim(-3.92, 3.2, 0.341, 15.13, 1.29, 0.91, enamel)
    g.trim(7.08, 3.2, 0.341, 6.76, 1.29, 0.91, 0x8f4841)
    g.trim(3.67, 0.08, 0.089, 0.32, 4.52, 0.357, pale)
    g.trim(-3.92, 3.23, 0.81, 15.13, 0.061, 0.03, 0xd2b059)
    g.trim(-0.43, 4.49, 0.29, 22.05, 0.098, 1.108, pale)
    signMaterial(g.mats, 'postSign', '中国邮政', '#fffcee', 'Microsoft YaHei,sans-serif', 31)
    sign(g, 'postSign', -3.88, 3.454, 0.809, 3.79, 0.849)
    letterbox(g, -2.78, 0.733)
  })
  g.frame(49.84, 667.62, PI / 2, () => {
    g.pane(0, 0.12, 0.112, 1.24, 2.349, 0.11, 0x474d47)
    g.trim(0, 0.171, 0.174, 1.093, 2.207, 0.061, 0x635949)
    g.trim(0.426, 0.891, 0.239, 0.043, 0.32, 0.07, pale)
    g.trim(0, 2.513, 0.34, 1.61, 0.082, 0.849, grey)
  })
  glazing(g, 31.27, 674.292, 1.94, 2, 0.91, 1.72)
}

export function parcelCentre(g, b) {
  const ring = b.geo[0][0]
  g.prism('metal', ring, 0.08, 4.81, 0xc0c8c6)
  course(g, ring, 0.08, 0.57, 0.23, grey)
  course(g, ring, 4.57, 0.37, 0.54, 0x536d74)
  panels(g, 70.81, 678.9, 8.19, 21.27, 5.13, 0x87979a)
  panels(g, 81.2, 674.59, 12.59, 12.47, 5.12, 0x9aa6a4)
  // Open canopy on the southeast corner. Keep the sorting aisles clear.
  g.surface(
    'paving',
    [
      [55.83, 668.23],
      [88.61, 668.23],
      [88.61, 687.23],
      [83.03, 692.81],
      [55.83, 692.81],
    ],
    0.076,
    0xbfbab0
  )
  panels(g, 81.83, 685.13, 14.17, 9.31, 3.61, 0xebe5da)
  for (const u of [74.99, 81.76, 88.61]) {
    g.trim(u, 0.087, 689.47, 0.12, 3.34, 0.12, grey)
    g.trim(u, 3.17, 685.05, 0.11, 0.21, 9.05, grey)
  }
  g.frame(80.8, 681.1, 0, () => lockers(g, 12))
  g.frame(74.99, 685.88, PI / 2, () => lockers(g, 7))
  g.frame(66.71, 678.64, -PI / 2, () => {
    // In the save a broad opening interrupts the north bank of glazing.
    // A deep pier separates that bay from the narrower return to the south.
    g.frame(-5.42, 0, 0, () => shopfront(g, 4.86, 0.123, 0.176, 3.115, 4, true))
    glazing(g, -8.46, 0.14, 2.45, 2)
    glazing(g, -1.45, 0.14, 2.89, 2)
    g.trim(0.71, 0.08, 0.26, 1.193, 3.46, 0.647, 0x536168)
    g.frame(2.78, 0, 0, () => shopfront(g, 2.85, 0.129, 0.164, 3.08, 2))
    glazing(g, 7.13, 0.14, 5.83, 5)
    g.trim(0, 3.22, 1.02, 19.72, 0.18, 2.68, 0x526d72)
    for (let j = -3; j <= 3; j++) g.trim(3.09 * j, 3.4, 1.08, 0.072, 0.081, 2.56, pale)
    g.trim(0, 3.27, 2.38, 19.84, 1.06, 0.18, 0x246576)
    signMaterial(g.mats, 'parcelSign', b.name, '#fff8e6', 'Microsoft YaHei,sans-serif', 36)
    sign(g, 'parcelSign', 0, 3.4, 2.478, 4.51, 0.84)
  })
}
export function stores(g) {
  for (const [i, [x, z, w, d]] of storage.entries()) {
    g.frame(x, z, 0, () => {
      g.box('metal', 0, 0.071, 0, w, 3.48, d, 0xb9bfbd)
      g.trim(0, 0.064, 0, w, 0.38, d + 0.08, grey)
      const colour = i === 2 ? 0xb8c4c6 : 0xd8d9d4
      // The seams and the three ridges run from the shared threshold
      // back to the boundary. Leave the end against the trees closed.
      for (const s of [-1, 1]) {
        const eave = (s * w) / 2,
          edge = d / 2 + 0.13
        const p = (u, v) => [u * eave, u ? 3.53 : 4.29, v * edge]
        const side = [p(0, -1), p(0, 1), p(1, 1), p(1, -1)]
        g.face('roof', s === 1 ? side : side.reverse(), colour)
        const gable = [
          [-w / 2, 3.53, (s * d) / 2],
          [w / 2, 3.53, (s * d) / 2],
          [0, 4.29, (s * d) / 2],
        ]
        g.face('metal', s === 1 ? gable : gable.reverse(), pale)
        for (let j = 0; j < 4; j++) g.beam('metal', p(j / 4, -1), p(j / 4, 1), 0.059, 0.053, pale)
        for (const v of [-1, 1]) g.beam('metal', p(1, v), p(0, v), 0.103, 0.114, pale)
      }
      g.trim(0, 0.103, d / 2 + 0.071, 3.87, 2.941, 0.155, 0x727c80)
      for (let j = 1; j < 13; j++) g.trim(0, j * 0.22, d / 2 + 0.158, 3.81, 0.036, 0.052, 0xb4bbbe)
      g.trim(0, 3.16, d / 2 + 0.34, w, 0.14, 0.98, pale)
    })
  }
}
export function serviceHut(g) {
  const { x, z, w, d, yaw } = parkHut
  g.frame(x, z, yaw, () => {
    g.box('stone', 0, 0.06, 0, w, 2.96, d, 0xacaba5)
    g.trim(0, 2.93, 0, w + 0.52, 0.24, d + 0.52, pale)
    g.trim(0, 3.17, 0, w + 0.19, 0.21, d + 0.16, 0x874840)
    // The access branch meets the southwest edge of the compound.
    g.surface('paving', shape(0, 4.33, 6.51, 5.82), 0.078, 0xb8ada0)
    g.surface('paving', shape(-5.51, 3.21, 11.34, 2.23), 0.079, 0xb8ada0)
    g.surface('paving', shape(-6.8, -3.59, 8.76, 14.71), 0.08, 0xb8ada0)
    g.surface('paving', shape(-1.35, -2.24, 8.69, 1.47), 0.081, 0xb8ada0)
    g.gateBlock(0, -6.85, 9.83, 8.14)
    g.box('stone', 0, 0.06, -6.85, 9.83, 0.52, 8.14, grey)
    for (let i = -2; i <= 2; i++) {
      const u = i * 1.91
      g.trim(u, 0.57, -6.85, 1.66, 0.04, 7.62, 0x394243)
      for (const v of [-10.65, -4.91, -3.07]) g.trim(u, 0.58, v, 1.96, 0.38, 0.17, pale)
      g.trim(u, 0.64, -3.94, 1.64, 0.51, 1.8, 0x535e61)
    }
    for (let i = -2.5; i <= 2.5; i++) g.trim(i * 1.91, 0.58, -6.85, 0.16, 0.38, 7.79, pale)
    for (let k = -1; k <= 1; k++) {
      g.trim(1.12 * k, 0.22, d / 2, 1.08, 2.35, 0.18, grey)
      for (let i = 0; i < 8; i++) g.trim(1.12 * k, 1.45 + 0.12 * i, d / 2 + 0.12, 0.96, 0.08, 0.11, 0x515d60)
    }
  })
}
