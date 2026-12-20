import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { shopfront, course } from './architecture.js'
import { signMaterial, sign } from './materials.js'
import { storage, southSheds, parkHut } from './service-plan.js'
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
      for (const s of [-1, 1]) {
        g.box('garden', -5.11 + s * 13.8, 0.065, 12.74, 0.75, 1.36, 44, 0x527132)
        for (const v of [-8.92, 34.4]) {
          g.box('garden', -5.11 + s * 7.39, 0.065, v, 12.17, 1.36, 0.75, 0x54763a)
          g.trim(-5.11 + s * 1.34, 0.07, v, 0.174, 1.44, 0.174, pale)
        }
      }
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
export function parcelCentre(g, b) {
  const ring = b.geo[0][0]
  g.prism('metal', ring, 0.08, 4.81, 0xc0c8c6)
  course(g, ring, 0.08, 0.57, 0.23, grey)
  course(g, ring, 4.57, 0.37, 0.54, 0x536d74)
  panels(g, 70.81, 678.9, 8.19, 21.27, 5.13, 0x87979a)
  panels(g, 81.2, 674.59, 12.59, 12.47, 5.12, 0x9aa6a4)
  // Open canopy on the southeast corner. Keep the sorting aisles clear.
  g.surface('paving', shape(72.3, 680.59, 32.61, 24.72), 0.076, 0xbfbab0)
  panels(g, 81.83, 685.13, 14.17, 9.31, 3.61, 0xebe5da)
  for (const u of [74.99, 81.76, 88.61]) {
    g.trim(u, 0.087, 689.47, 0.12, 3.34, 0.12, grey)
    g.trim(u, 3.17, 685.05, 0.11, 0.21, 9.05, grey)
  }
  g.frame(80.8, 681.1, 0, () => lockers(g, 12))
  g.frame(74.99, 685.88, PI / 2, () => lockers(g, 7))
  g.frame(66.71, 678.64, -PI / 2, () => {
    for (const u of [-6.36, 0, 6.36]) g.frame(u, 0, 0, () => shopfront(g, 5.31, 0.12, 0.17, 3.16, 4))
    g.trim(0, 3.22, 1.02, 19.72, 0.18, 2.68, 0x526d72)
    for (let j = -3; j <= 3; j++) g.trim(3.09 * j, 3.4, 1.08, 0.072, 0.081, 2.56, pale)
    g.trim(0, 3.27, 2.38, 19.84, 1.06, 0.18, 0x246576)
    signMaterial(g.mats, 'parcelSign', b.name, '#fff8e6', 'Microsoft YaHei,sans-serif', 36)
    sign(g, 'parcelSign', 0, 3.4, 2.478, 4.51, 0.84)
  })
}
export function stores(g, b) {
  const north = b.id === 170,
    list = north ? storage : southSheds
  for (const [i, [x, z, w, d]] of list.entries()) {
    g.frame(x, z, 0, () => {
      g.box('metal', 0, 0.08, 0, w, 3.54, d, 0xb6babc)
      g.trim(0, 0.078, 0, w + 0.14, 0.36, d + 0.16, grey)
      const col = north ? (i === 2 ? 0xabb3b2 : 0xd1d2ce) : i ? 0x998775 : 0x627ea4
      for (const s of [-1, 1]) {
        const p = (u, v) => [u * w * 0.507, v ? 3.66 : 4.34, v * (d / 2 + 0.13)]
        const face = [p(-1, 0), p(-1, s), p(1, s), p(1, 0)]
        g.face('roof', s === 1 ? face : face.reverse(), col)
        const gable = [p(s, -1), p(s, 0), p(s, 1)]
        g.face('metal', s === 1 ? gable : gable.reverse(), pale)
        for (let j = 0; j <= 6; j++) g.beam('metal', p(j / 3 - 1, 0), p(j / 3 - 1, s), 0.054, 0.034, grey)
        g.frame(0, (d * s) / 2, s === 1 ? 0 : PI, () => {
          g.trim(0, 0.11, 0.071, 3.87, 2.94, 0.155, 0x727c80)
          for (let i = 1; i < 13; i++) g.trim(0, i * 0.22, 0.158, 3.81, 0.036, 0.052, 0xb4bbbe)
          g.trim(0, 3.16, 0.34, w, 0.14, 0.98, pale)
        })
      }
    })
  }
}
export function serviceHut(g) {
  const { x, z, w, d, yaw } = parkHut
  g.frame(x, z, yaw, () => {
    g.box('stone', 0, 0.06, 0, w, 2.96, d, 0xacaba5)
    g.trim(0, 2.93, 0, w + 0.52, 0.24, d + 0.52, pale)
    panels(g, 0, 0, w + 0.32, d + 0.32, 3.34, 0x565b5a)
    for (let k = -1; k <= 1; k++) {
      g.trim(1.12 * k, 0.22, d / 2, 1.08, 2.35, 0.18, grey)
      for (let i = 0; i < 8; i++) g.trim(1.12 * k, 1.45 + 0.12 * i, d / 2 + 0.12, 0.96, 0.08, 0.11, 0x515d60)
    }
  })
}
