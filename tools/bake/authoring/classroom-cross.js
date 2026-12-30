import { classroomWindow, roomGlass } from './classroom-windows.js'
import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { course, glassDoors, parapet, glazing } from './architecture.js'
import { lectureNumber } from './lecture-windows.js'
import { gardenWall } from './classroom-plan.js'
import { thirdWall } from './first-plan.js'
import { outerWall } from './classroom-ends.js'

const chalk = 0xe7e4dc,
  rim = 0xcac2b5,
  brick = 0x777470,
  iron = 0x40494a,
  slat = 0x906856

function offices(g, s, p, key) {
  const top = [
    [57.52, -34.16],
    [thirdWall, -34.16],
    [thirdWall, -24.73],
    [72.04, -24.73],
    [72.04, -15.34],
    [57.52, -15.34],
  ].map(([u, v]) => [s * u, v])
  g.prism('brick', top, 0.039, 17.468, brick, 'roof', 0xa49c91)
  parapet(g, top, 17.505, rim, 0.17, 0.541)
  course(g, top, 0.086, 0.43, 0.197, 0xaba39b)
  const [x, z, w] = p.returnWall
  g.frame(x + (s * w) / 2, z, (s * PI) / 2, () => {
    for (const y of [1.812, 6.081, 10.432, 14.95]) {
      for (const t of [-1, 1]) {
        const u = s * t * 2.02
        if (t === -1 && y > 14) classroomWindow(g, u, y, 1.743, 1.882, 2)
        else {
          for (const side of [-1, 1]) classroomWindow(g, u + side * 0.61, y, 0.715, y > 14 ? 1.963 : 2.572, 1)
          if (t === -1) g.trim(u + s * 1.216, y + 1.636, 0.134, 0.565, 1.029, 0.179, rim)
        }
      }
    }
    lectureNumber(g, 0, 13.937, 0.061, key)
  })
  for (const [u, v, a, width] of [
    [60.77, -34.16, PI, 6.5],
    [thirdWall, -26.86, (s * PI) / 2, 4.26],
  ]) {
    g.frame(s * u, v, a, () => {
      const n = width > 6 ? 3 : 2
      for (let i = 0; i < n; i++) classroomWindow(g, 1.579 * (i - (n - 1) / 2), 1.584, 1.093, 2.228, 1)
      for (let i = 0; i < 3; i++) {
        const y = 4.986 + i * 4.154
        glazing(g, width - 0.42, y, 3.013, n + 2)
        g.trim(0, y - 0.325, 0.333, width, 0.417, 0.954, brick)
        g.trim(0, y + 0.071, 0.724, width, 0.801, 0.156, chalk)
        g.trim(0, y + 0.918, 0.753, width, 0.076, 0.105, iron)
      }
    })
  }
  g.frame(s * 64.81, -15.34, 0, () => {
    for (const u of [-5.844, -3.889, -1.933, 0, 1.933, 3.889, 5.844])
      classroomWindow(g, u, 15.211, 1.017, 1.538, 1)
    g.trim(0, 17.316, 0.084, 14.589, 0.196, 0.275, rim)
  })
  for (const v of [-22.57, -17.58]) g.trim(s * 64.46, 17.526, v, 1.197, 0.622, v < -20 ? 2.987 : 1.628, rim)
}

// Continuous glazed strip between the two roof hips, with a much lower
// terrace on the street side. The last three floors turn behind the
// projecting slatted stair instead of a second wall full of windows.
function lantern(g, s, [x, z, w, d, h]) {
  const floor = 14.203,
    ring = shape(x, z, w, d)
  g.prism('stone', ring, 0.046, floor - 0.046, chalk, 'roof', 0xaca394)
  g.prism('skylight', ring, floor, h - floor - 0.32, 0x637881, 'roof', 0x93928d)
  parapet(g, ring, h - 0.321, rim, 0.164, 0.219)
  for (const t of [-1, 1]) {
    g.frame(x + (t * w) / 2, z, (t * PI) / 2, () => {
      g.pane(0, h - 1.658, 0.026, d, 1.392, 0.11, 0xaabec0)
      for (let i = -13; i <= 13; i++) g.trim((i * d) / 26, floor, 0.126, 0.073, h - floor - 0.237, 0.14, iron)
      for (const y of [14.34, 16.637, 17.673, 18.331, 18.921]) g.trim(0, y, 0.118, d, 0.078, 0.194, iron)
      for (let k = -2; k <= 2; k++) g.trim(k * 1.11, 16.522, 0.239, 0.091, 1.021, 0.078, iron)
    })
  }
  for (let i = -6; i <= 6; i++) g.trim(x, h - 0.317, z + i * 2.16, w - 0.188, 0.026, 0.038, 0x777978)
  g.frame(s * 62.42, 10.66, (s * PI) / 2, () => {
    for (const y of [0.916, 5.331, 9.766]) {
      glazing(g, 6.754, y, 3.413, 6)
      g.trim(0, y - 0.4, 0.014, 7.04, 0.457, 0.467, brick)
    }
  })
}

function screen(g, s, [x, z, w, d, h]) {
  const ring = shape(x, z, w, d)
  g.prism('skylight', ring, 0.071, h - 0.56, 0x48575a, 'roof', rim)
  parapet(g, ring, h - 0.49, iron, 0.125, 0.394)
  const shade = (n) => {
    const pitch = n / Math.ceil(n / 3.71)
    for (let i = 0; i <= Math.ceil(n / 3.71); i++)
      g.trim(i * pitch - n / 2, 0.069, 0.128, 0.223, h - 0.074, 0.256, iron)
    for (const y of [0.146, 4.517, 8.866, 13.218, 17.474, 19.512]) g.trim(0, y, 0.161, n, 0.183, 0.271, iron)
    for (let i = 0; i <= 67; i++) g.trim(0, 2.332 + i * 0.249, 0.122, n, 0.104, 0.163, slat)
    g.trim(0, 0.073, 0.038, n, 0.671, 0.23, 0x928c80)
  }
  g.frame(x + (s * w) / 2, z, (s * PI) / 2, () => shade(d))
  for (const t of [-1, 1]) g.frame(x, z + (t * d) / 2, t > 0 ? 0 : PI, () => shade(w))
}

// Three side-by-side louvres, long horizontal classroom windows and
// the door behind the sculptures, all on the inner face of the lantern.
function gardenFace(g, s) {
  g.frame(s * gardenWall, 0, (-s * PI) / 2, () => {
    const width = 29.02,
      center = -0.316 * s
    g.trim(center, 0.572, 0.028, width, 13.735, 0.123, chalk)
    g.trim(center, 0.082, 0.146, width, 0.596, 0.392, 0x928981)
    for (const t of [-1, 1]) {
      const u = center + t * 10.748
      g.frame(u, 0.048, 0, () => {
        for (const y of [1.673, 5.988, 10.34]) {
          glazing(g, 7.21, y, 2.866, 7)
          for (let i = -3; i <= 3; i++) roomGlass(g, i * 1.03, y + 0.092, 0.914, 2.678, 0.203, y > 9 ? 5 : 2)
          g.trim(0, y - 0.229, 0.152, 7.261, 0.248, 0.305, iron)
          g.trim(0, y + 2.159, 0.182, 7.188, 0.064, 0.116, iron)
          if (y < 10) g.trim(0, y + 2.866, 0.05, 7.217, 0.872, 0.113, 0x44545a)
        }
      })
    }
    for (let i = -1; i <= 1; i++) {
      const x = center + i * 4.595
      g.frame(x, 0.077, 0, () => {
        for (const t of [-1, 1]) g.trim(t * 2.139, 0.516, 0.095, 0.401, 13.467, 0.569, chalk)
        if (i) glazing(g, 3.649, 1.703, 2.739, 4)
        else glassDoors(g, 3.524, 0.643, 0.118, 3.692, 1)
        glazing(g, 3.649, 5.966, 2.849, 4)
        glazing(g, 3.649, 10.326, 2.845, 4)
        g.trim(0, 8.195, 0.168, 3.947, 1.941, 0.146, 0xb39f93)
        for (let j = 0; j < 16; j++) g.trim(0, 10.243 + 0.18 * j, 0.393, 3.867, 0.087, 0.209, slat)
        for (const t of [-1, 1]) g.trim(t * 1.944, 8.156, 0.403, 0.137, 4.981, 0.208, slat)
        g.trim(0, 13.124, 0.393, 4.013, 0.136, 0.203, slat)
      })
    }
    g.frame(center, 0, 0, () => {
      g.tread(0, 0, 0.97, 5.163, 0.643, 1.94, rim, 'pavers')
      for (let j = 1; j < 4; j++) {
        const v = 1.94 + (j - 0.5) * 0.361,
          h = 0.643 - 0.14 * j
        g.tread(0, 0, v, 5.163, h, 0.361, rim, 'stone')
        g.trim(0, h, v + 0.111, 5.14, 0.005, 0.024, 0x83796b)
      }
    })
  })
}

export function crossWing(g, s, p, name) {
  offices(g, s, p, name)
  const deck = shape(...p.terrace.slice(0, 4))
  g.prism('brick', deck, 0.062, 14.141, brick, 'roof', 0xb6ab9e)
  course(g, deck, 0.055, 0.811, 0.23, 0x978d82)
  course(g, deck, 13.938, 0.282, 0.316, rim)
  lantern(g, s, p.cross)
  screen(g, s, p.screen)
  gardenFace(g, s)
  outerWall(g, s)
}
