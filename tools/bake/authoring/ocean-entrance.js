import { arc, PI } from './geometry.js'
import { ocean, oceanDoor, rectangle } from './research-plan.js'
import { course, cycad, condensers, glassDoors } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'

const pier = 0xd6cbb6,
  sill = 0x877f74,
  frame = 0x343e44,
  glass = 0x374b56
const sides = [-1, 1]

function curtain(g, x, y, z, w, h, cols, rows) {
  g.pane(x, y, z, w, h, 0.18, glass)
  for (let k = 0; k <= cols; k++) g.trim(x + w * (k / cols - 0.5), y, z + 0.122, 0.084, h, 0.147, frame)
  for (let j = 0; j <= rows; j++) g.trim(x, y + (j * h) / rows, z + 0.132, w, 0.087, 0.16, frame)
}

// The end elevations of the high L have a two-storey dark recess
// under narrow vertical strips. The long sides use regular window bays.
export function towerEnd(g, width) {
  curtain(g, 0, 0.33, 0.03, 8.41, 7.47, 4, 2)
  for (const s of sides) {
    g.trim(4.32 * s, 0.12, 0.18, 0.29, 7.93, 0.47, pier)
    for (const x of [7.38, 8.02]) g.trim(x * s, 0.13, 0.079, 0.081, 8.22, 0.16, sill)
  }
  g.trim(0, 7.84, 0.14, 8.94, 0.48, 0.56, pier)
  const pitch = (width - 9.28) / 6
  for (let i = -3; i <= 3; i++) {
    g.trim(pitch * i, 8.77, 0.05, 1.45, 26.78, 0.21, 0x797974)
    for (let j = 0; j < 7; j++) g.pane(pitch * i, 9.35 + 3.86 * j, 0.168, 1.19, 2.21, 0.13, glass)
    if (i > -3) g.trim(pitch * (i - 0.5), 8.8, 0.24, 0.23, 26.91, 0.66, 0xd0cdc1)
  }
  curtain(g, 0, 35.95, 0.18, width - 1.58, 3.32, 12, 1)
}

function lowerWing(g) {
  const [, [west, h], [south], [rear]] = ocean.parts
  g.prism('stone', west, 0.077, h - 0.62, 0x827c6e, 'roof', 0x8d877e)
  course(g, west, 0.071, 0.69, 0.24, sill)
  course(g, west, h - 0.55, 0.45, 0.31, frame)
  // Three tall glazed bays on the front and side of the west return.
  for (const [x, z, yaw, length] of [
    [-19.42, 27.12, 0, 23.8],
    [-31.32, 13.295, -PI / 2, 27.65],
  ])
    g.frame(x, z, yaw, () => {
      const pitch = (length - 1.44) / 3
      for (let i = -1; i <= 1; i++) {
        const u = pitch * i
        curtain(g, u, 0.74, 0.15, pitch - 1.24, 8.57, 4, 4)
        g.trim(u, 4.53, 0.259, pitch - 1.32, 0.92, 0.14, 0x41494b)
        g.trim(u, 0.74, 0.3, 0.33, 8.62, 0.24, frame)
      }
      for (let i = 0; i < 4; i++) {
        const u = (i - 1.5) * pitch
        g.trim(u, 0.72, 0.18, 1.41, 9.43, 0.6, pier)
        g.trim(u, 0.73, 0.483, 0.038, 8.85, 0.031, sill)
        for (const y of [1.4, 4.62, 7.91, 9.37]) g.trim(u, y, 0.483, 1.47, 0.034, 0.026, sill)
        g.trim(u, 9.98, 0.24, 1.51, 0.33, 0.69, frame)
      }
      g.trim(0, 10.35, 0.24, length + 0.9, 0.45, 0.89, frame)
      for (let k = 0; k <= 12; k++) g.trim(length * (k / 12 - 0.5), 10.67, 0.19, 0.13, 0.77, 0.39, frame)
      g.trim(0, 11.39, 0.22, length + 1.15, 0.19, 1.23, frame)
    })
  for (const ring of [south, rear]) g.prism('stone', ring, 0.08, 10.26, pier, 'roof', 0xaaa397)
  const [x, z, w, d, top] = ocean.skylight
  g.surface('roof', rectangle([x, z, w, d]), top, 0xaaa397)
  g.trim(x, top, z, 9.92, 0.25, 9.32, sill)
  g.pane(x, top + 0.25, z, 9.73, 0.15, 9.13, 0x698c98)
  for (let j = -4; j <= 4; j++) g.trim(x + j * 1.21, top + 0.4, z, 0.078, 0.09, 9.25, frame)
  for (let j = -3; j <= 3; j++) g.trim(x, top + 0.4, z + j * 1.51, 9.86, 0.08, 0.08, frame)
  for (let i = 0; i < 3; i++) condensers(g, -18.94, 13.56 + i * 3.56, h - 0.543, 6)
  for (const v of [8.95, 23.34]) g.trim(-19.42, h - 0.53, v, 21.9, 0.39, 0.52, 0x98948d)
  g.trim(-27.16, h - 0.53, 15.94, 0.48, 0.39, 14.81, 0x98948d)
}

function recessedDoor(g) {
  const { x, z, top, width } = oceanDoor
  g.frame(x, z, 0, () => {
    entrySteps(g, { ...oceanDoor, rails: false })
    curtain(g, 0, top, 0.04, width + 0.51, 9.55, 10, 4)
    g.trim(0, 10.1, 0.16, width + 0.74, 0.33, 0.51, frame)
    for (const s of sides) {
      g.trim(4.42 * s, top, 0.96, 1.31, 6.51, 1.83, pier)
      g.trim(4.42 * s, top, 1.88, 0.035, 6.21, 0.035, sill)
      for (let i = 0; i < 7; i++) g.trim(4.42 * s, top + 0.91 * i, 1.885, 1.34, 0.023, 0.03, sill)
      g.trim(3.77 * s, top, 1.22, 0.12, 3.68, 1.16, frame)
      g.cyl('stone', 5.75 * s, top, 2.47, 0.3, 0.48, 0x73533f, 10, 0.47)
      cycad(g, 5.75 * s, top + 0.46, 2.47, 0.72)
      g.gateBlock(5.75 * s, 2.47, 0.85, 0.89)
    }
    glassDoors(g, 7.28, top, 0.49, 3.39, 2, frame)
    g.trim(0, 3.88, 0.96, 10.14, 3.13, 1.83, pier)
    for (const y of [4.91, 5.42, 6.86]) g.trim(0, y, 1.887, 10.15, 0.037, 0.036, sill)
    for (const s of sides) g.trim(4.39 * s, 4, 1.886, 0.027, 2.98, 0.03, sill)
    g.trim(0, 4.01, 2.59, 7.73, 0.17, 2.33, frame)
    for (let i = -3; i <= 3; i++) g.trim(i * 1.18, 4.17, 2.61, 0.056, 0.031, 2.17, sill)
    sign(g, 'oceanName', 0, 5.55, 1.93, 5.94, 1.09)
  })
}

export function oceanEntrance(g) {
  lowerWing(g)
  recessedDoor(g)
  g.surface('paving', rectangle([-1.49, 33.19, 23.98, 11.22]), 0.081, 0xbab6a9)
  g.surface('asphalt', rectangle([-27.57, 37.46, 16.87, 2.74]), 0.05, 0x858481)
  g.trim(-27.57, 0.052, 36.26, 16.75, 0.008, 0.105, 0xf3f1df)
  for (const x of [-35.89, -19.25]) g.trim(x, 0.052, 37.48, 0.105, 0.008, 2.52, 0xf3f1df)
  // A low oval island separates the two returns to Yuanding Road.
  const island = [
    ...arc(2.29, 55.72, 1.93, PI / 2, (3 * PI) / 2, 14),
    ...arc(2.29, 61.27, 1.93, -PI / 2, PI / 2, 14),
  ]
  g.prism('stone', island, 0.034, 0.194, 0xd4cfc0, 'garden', 0x7b944d)
  course(g, island, 0.14, 0.16, 0.201, 0xd9d2bc)
  g.guard(...island, island[0])
}
