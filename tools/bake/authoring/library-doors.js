import { C } from './materials.js'
import { sides, windows } from './details.js'
import { PI } from './geometry.js'
import { southDoor, southStairs } from './library-plan.js'

const metal = 0x474c50
// The library is a standalone Build. Keep each pair of door leaves
// and its transom in the same plane as the surrounding curtain wall.
export function libraryDoors(g, x, y, z, width, count = 1, h = 2.66) {
  const pitch = width / count
  g.frame(x, z, 0, () => {
    g.box('metal', 0, y, 0, width + 0.19, h + 0.069, 0.17, metal)
    for (let i = 0; i < count; i++) {
      const centre = pitch * (i + 0.5 - count / 2)
      for (const s of sides) {
        const u = centre + (s * pitch) / 4
        const handle = centre + s * 0.115
        g.box('glass', u, y + 0.117, 0.112, pitch / 2 - 0.076, h - 0.188, 0.092, s > 0 ? 0x3c505f : 0x475e68)
        g.box('metal', u, y + 0.024, 0.166, pitch / 2 - 0.048, 0.103, 0.058, 0x88857e)
        for (const v of [1.11, 1.225]) g.box('solid', u, y + v, 0.173, pitch / 2 - 0.091, 0.035, 0.019, 0x879ca1)
        g.box('metal', handle, y + 0.705, 0.285, 0.044, 1.11, 0.049, 0xbcbeb7)
        for (const a of [0.826, 1.689]) g.box('metal', handle, y + a, 0.175, 0.043, 0.051, 0.214, 0xa6a7a3)
        g.box('metal', centre + (s * pitch) / 2, y, 0.087, 0.081, h, 0.17, metal)
      }
      g.box('metal', centre, y + 0.098, 0.092, 0.069, h - 0.11, 0.164, metal)
    }
    g.box('metal', 0, y + h - 0.044, 0.097, width + 0.24, 0.16, 0.22, metal)
  })
}

// The vestibule in DJI_0171 projects onto the top landing. Recess
// the middle doors far enough to step between the two glazed returns.
export function mainVestibule(g) {
  libraryDoors(g, 0, 1.05, 25.19, 2.51)
  for (const s of sides) {
    libraryDoors(g, s * 5.55, 1.05, 25.16, 2.29)
    g.frame(s * 3.15, 25.82, (s * PI) / 2, () =>
      windows(g, 0, 1.05, 0, 1.59, 3.44, 2, { transom: 0.75, warm: 0, tone: 0x52646b, bar: 0.06 })
    )
    windows(g, s * 2.23, 1.05, 26.55, 1.83, 2.56, 2, { transom: 0, bar: 0.063, tone: 0x445967, warm: 0 })
    for (const a of [1.181, 1.288]) g.box('solid', s * 2.23, 1.05 + a, 26.617, 1.82, 0.027, 0.03, 0x8b9ca2)
    g.box('metal', s * 1.31, 1.05, 26.62, 0.096, 2.67, 0.176, metal)
  }
  windows(g, 0, 3.65, 26.57, 6.39, 0.95, 3, { transom: 0, warm: 0, bar: 0.068, tone: 0x556872 })
  g.box('metal', 0, 4.564, 25.84, 6.67, 0.13, 1.92, 0x585b5b)
  g.box('metal', 0, 3.557, 26.57, 6.48, 0.17, 0.31, metal)
}

export function southEntrance(g) {
  const { x, z, yaw } = southDoor
  g.frame(x, z, yaw, () => {
    windows(g, 0, 0.64, 0.118, 10.94, 8.27, 7, { tone: C.teal, transom: 0.54, bar: 0.081 })
    for (const s of sides) {
      // Two light piers and dark side bays either side of the canopy.
      g.box('brick', s * 7.85, 0.11, 0.042, 4.68, 9.87, 0.29, C.coal)
      g.box('stone', s * 5.67, 0.09, 0.192, 0.49, 9.43, 0.57, C.stone)
      g.box('stone', s * 7.91, 0.09, 0.22, 4.18, 0.62, 0.24, C.stone)
      g.box('stone', s * 5.27, 0.09, 0.3, 0.14, 4.13, 0.36, C.sand)
      g.frame(s * 5.84, 1.42, 0, () => {
        g.beam('metal', [0, 3.18, -1.12], [0, 4.245, 1.18], 0.091, 0.13, metal)
      })
    }
    g.box('stone', 0, 8.94, 0.18, 11.78, 0.61, 0.63, C.sand)
    g.box('stone', 0, 4.41, 0.25, 11.47, 0.315, 0.51, C.stone)
    g.box('metal', 0, 4.216, 1.68, 12.31, 0.184, 3.54, 0x7b8181)
    g.box('metal', 0, 4.396, 3.41, 12.46, 0.18, 0.23, 0xabb3b2)
    for (let j = -4; j <= 4; j++) g.box('metal', j * 1.383, 4.154, 1.82, 0.087, 0.118, 3.25, 0x626969)
    libraryDoors(g, 0, 0.633, 0.314, 6.76, 3, 2.72)
    g.box('metal', 0, 3.37, 0.28, 10.87, 0.13, 0.27, metal)
    for (const [u, v, w, d, top] of southStairs) {
      g.box('stone', u, 0.052, v, w, top - 0.052, d, 0xb7b2a8)
      g.box('solid', u, top - 0.046, v + d / 2 + 0.006, w, 0.046, 0.013, 0xe1dbcf)
    }
  })
}
