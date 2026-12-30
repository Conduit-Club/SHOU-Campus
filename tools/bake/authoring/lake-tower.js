import { shape } from './fabric.js'
import { edges, roundWindow, course, parapet, condensers, openRoof } from './architecture.js'
import { sides } from './details.js'
import { schoolWindow, atticBay } from './lake-wings.js'
import { stairTower, eastTerrace, eastPlant, labLink, blueReturn, workshop } from './lakefront-plan.js'

const ash = 0x908886,
  stone = 0xe6dfd0,
  cap = 0xc9c0b0,
  glass = 0x344955,
  frame = 0x505453
// Two tall slits, one oculus and the dark ribbon below the hip. Keep
// the base in stone and the air well open at the crown.
export function cornerTower(g) {
  const { x, z, yaw, w, d, h, ring } = stairTower
  const ceiling = 23.16
  g.prism('stone', ring, 0.017, 5.09, cap)
  g.prism('brick', ring, 5.107, 11.92, ash)
  g.prism('stone', ring, 17.027, ceiling - 17.027, stone, 'roof', 0x8b8882)
  for (const y of [0.14, 4.92, 16.91, 20.47]) course(g, ring, y, 0.29, 0.77, stone)
  for (let j = 1; j <= 5; j++) course(g, ring, 0.293 + j * 0.82, 0.041, 0.192, 0xad9f8e)
  edges(g, ring, (length, i) => {
    for (const s of sides) {
      g.trim(s * (length / 2 - 0.203), 0.1, 0.091, 0.412, 20.64, 0.47, stone)
      if (i < 2) {
        g.pane(s * 1.76, 5.21, 0.139, 1.35, 10.86, 0.11, glass)
        for (const y of [5.34, 9.12, 13.18]) {
          g.trim(s * 1.76, y, 0.226, 1.35, 1.047, 0.18, stone)
          g.trim(s * 1.76, y + 1, 0.224, 0.065, 2.88, 0.1, frame)
          g.trim(s * 1.76, y + 3.1, 0.247, 1.35, 0.066, 0.12, frame)
        }
      } else for (const y of [6.51, 10.29]) schoolWindow(g, s * 1.77, y, 1.29, 2.51, 11)
    }
    if (i === 0) schoolWindow(g, 0, 2.57, 2.09, 1.42, 7)
    if (i === 1) for (const s of sides) schoolWindow(g, s * 1.81, 2.38, 1.21, 1.83)
    if (i < 2) {
      g.trim(0, 16.01, 0.19, 5.11, 0.64, 0.61, cap)
      roundWindow(g, 17.73, 1.18)
    } else schoolWindow(g, 0, 18.21, 1.53, 1.72, 11)
    g.pane(0, 20.82, 0.112, length - 0.73, 2.21, 0.11, glass)
    for (let j = -2; j <= 2; j++)
      g.trim((j * (length - 0.73)) / 6, 20.78, 0.19, j % 2 ? 0.168 : 0.057, 2.36, 0.137, j % 2 ? stone : frame)
  })
  g.frame(x, z, yaw, () => {
    const outer = shape(0, 0, w + 1.44, d + 1.44)
    const inner = shape(0, 0, 2.27, 2.27)
    g.box('stone', 0, ceiling - 0.27, 0, w + 1.43, 0.37, d + 1.43, stone)
    openRoof(g, outer, inner, ceiling, ceiling + 0.58, h - 0.14)
    for (const x of [-0.41, 0.41]) g.trim(x, ceiling + 0.24, 0, 0.108, 0.13, 2.22, cap)
  })
}

function terrace(g) {
  const { ring, h, x, z, yaw } = eastTerrace
  g.prism('brick', ring, 0.025, 14.235, ash)
  g.prism('stone', ring, 14.26, h - 14.89, stone, 'roof', 0xaba69d)
  course(g, ring, 0.051, 1.77, 0.29, cap)
  course(g, ring, 14.01, 0.293, 0.61, stone)
  parapet(g, ring, h - 0.63, stone)
  edges(g, ring, (length, i) => {
    if (i !== 0 && i !== 2) return
    for (let j = 0; j < 2; j++) {
      const u = (i === 0 ? 1 : -1) * (-length / 2 + 2.25 + j * 4.07)
      g.frame(u, 0, 0, () => {
        for (const y of [2.14, 6.04, 10.13]) schoolWindow(g, 0, y, 2.02, 2.23, 4 + j)
        atticBay(g, 4.05, 17.82, j + 9)
      })
    }
  })
  g.frame(x, z, yaw, () => {
    g.trim(-1.66, h - 0.51, -1.37, 9.11, 0.13, 0.14, 0x8d5647)
    for (const u of [-5.87, 2.68]) g.trim(u, h - 0.58, -1.37, 0.18, 0.57, 0.17, 0x8d5647)
    condensers(g, 1.26, 0.44, h - 0.63, 1)
  })
}

function laboratory(g) {
  const { x, z, w, d, ring, yaw, h } = eastPlant
  const eave = 10.16
  g.prism('brick', ring, 0.047, eave - 0.047, ash, 'roof', 0x8a8483)
  course(g, ring, 0.012, 0.58, 0.35, cap)
  edges(g, ring, (length, i) => {
    if (i !== 1 && i !== 2) return
    for (const y of [2.01, 6.08]) {
      for (let j = -2; j <= 2; j++) schoolWindow(g, (j * length) / 5.33, y, length / 6.05, 2.51, 24 + j, 3)
      g.trim(0, y - 0.42, 0.18, length - 0.48, 0.24, 0.55, cap)
    }
  })
  g.frame(x, z, yaw, () => {
    openRoof(g, shape(0, 0, w + 0.84, d + 0.84), shape(1.03, 0, 6.32, 13.36), eave, eave + 0.58, h - 0.13)
    condensers(g, 1.02, 5.25, eave, 3)
    for (const v of [-5.19, -2.94, 3.73]) g.trim(1.03, h - 0.46, v, 6.27, 0.34, 0.21, stone)
  })
  for (const part of [labLink, workshop, blueReturn]) {
    const { ring, h, w, x, z, yaw, d } = part
    const blue = part === blueReturn
    g.prism('brick', ring, 0.019, h - 0.643, ash, 'roof', 0xaaa59c)
    course(g, ring, 0.016, 0.5, 0.32, cap)
    parapet(g, ring, h - 0.624, blue ? cap : stone)
    if (blue) {
      g.frame(x, z, yaw, () => {
        g.box('roof', 0, h - 0.11, 0, w - 0.19, 0.117, d - 0.21, 0x6099ba)
        for (let j = -19; j <= 19; j++) g.trim(j * 0.281, h + 0.007, 0, 0.035, 0.033, d - 0.23, 0x8cb4ca)
      })
    } else if (part === workshop) {
      edges(g, ring, (l, i) => {
        if (i === 2) {
          for (let j = -3; j <= 3; j++)
            for (let k = 0; k < 5; k++) g.pane(j * 1.54, 1.61 + 1.59 * k, 0.096, 0.27, 0.54, 0.16, frame)
        } else if (i === 3 || i === 1) {
          for (const y of [1.49, 5.79]) for (const u of [-6, -2, 2, 6]) schoolWindow(g, u, y, 2.36, 2.44)
        }
      })
    }
  }
}
export function eastEnd(g) {
  laboratory(g)
  terrace(g)
}
