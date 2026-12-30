import { PI } from './geometry.js'
import { sides } from './details.js'
import { course } from './architecture.js'
import { cream, sill, steel, windowBay } from './life-details.js'
import { rearCourt, fork } from './practice-court.js'
import { practiceRoof, eastRoof, smallRoof } from './practice-roofs.js'
import { portico, archEntry, sideEntry, stoop, shutter } from './practice-entries.js'

const grey = 0x82817f,
  roof = 0x535254
export function rangeBody(g, p, deck, base = grey) {
  g.prism('brick', p.ring, 0, deck, base, 'roof', roof)
  course(g, p.ring, 0.06, 0.47, 0.174, 0x9a958a)
  course(g, p.ring, 0.519, 0.061, 0.252, sill)
}
function pair(g, x, entry = false) {
  g.trim(x, entry ? 0.363 : 0.641, 0.035, 2.81, entry ? 8.31 : 8.04, 0.155, cream)
  if (!entry) windowBay(g, x, 1.14, 2.21, 3.06, 3, false)
  windowBay(g, x, 6.23, 2.12, 1.77, 3, false)
}
function highRange(g, end, inside, s) {
  g.frame(0, end, s > 0 ? 0 : PI, () => {
    for (let i = 0; i < 7; i++) {
      const x = s * (37.79 + 3.56 * i)
      const last = i === 6
      pair(g, x, last)
      if (last) g.frame(x, 0, 0, () => sideEntry(g, 1.914, stoop(g, 3.26, 1.42), 3.84))
    }
  })
  g.frame(0, inside, s < 0 ? 0 : PI, () => {
    for (let i = 0; i < 3; i++) pair(g, -s * (37.79 + 3.56 * i))
  })
  // Three windows up high, a separate door below the middle one
  // and a long blank return next to the portico.
  const centre = s > 0 ? -9.71 : -50.63
  g.frame(61.46, centre, PI / 2, () => {
    const top = stoop(g, 9.01, 1.86)
    windowBay(g, 5.33 * s, 6.28, 1.71, 1.68, 2)
    g.trim(5.33 * s, 5.31, 0.033, 2.61, 3.33, 0.128, cream)
    g.trim(0, 4.63, 0.034, 2.77, 3.98, 0.129, cream)
    windowBay(g, 0, 6.25, 2.06, 1.74, 3, false)
    sideEntry(g, 2.14, top, 4.23)
    const u = -3.66 * s
    g.trim(u, 0.67, 0.042, 2.09, 7.97, 0.132, cream)
    windowBay(g, u, 1.22, 1.56, 3.17, 2, false)
    windowBay(g, u, 6.22, 1.56, 1.77, 2, false)
    for (const a of [-1, 1]) g.trim(a * 1.11, top, 0.24, 0.12, 4.28, 0.23, sill)
  })
}
function lowRange(g, part, s) {
  rangeBody(g, part, 6.27, 0x858484)
  const z = part.z + (s * part.d) / 2
  g.frame(0, z, s > 0 ? 0 : PI, () => {
    for (let j = 0; j < 8; j++) windowBay(g, s * (9.14 + j * 3.43), 1.27, j ? 2.21 : 1.78, 3.97, 2)
  })
  g.frame(6.89, part.z, -PI / 2, () => {
    for (let i = -2; i <= 2; i++) windowBay(g, 3.46 * i, 1.47, 2.03, 3.78, 2)
  })
  g.frame(0, part.z - (s * part.d) / 2, s < 0 ? 0 : PI, () => {
    for (let j = 0; j < 6; j++) windowBay(g, -s * (16.72 + 3.32 * j), 1.23, 2.19, 3.98, 3)
    g.frame(-s * 12.24, 0, 0, () => stoop(g, 9.91, 2.79))
    g.frame(-s * 10.03, 0, 0, () => sideEntry(g, 2.85, 0.363, 4.81))
  })
}
export function practiceCentre(g, [main, ...wings], door, label) {
  rangeBody(g, main, 8.93)
  for (const s of sides) {
    const wing = wings[s > 0 ? 1 : 0]
    lowRange(g, wing, s)
    highRange(g, wing.z + (s * wing.d) / 2, wing.z - (s * wing.d) / 2, s)
  }
  g.frame(49.14, -30.43, -PI / 2, () => {
    const top = stoop(g, 6.27, 1.66)
    sideEntry(g, 4.84, top, 3.76, 2)
    for (const i of [-2, -1, 0, 1, 2]) {
      windowBay(g, 3.71 * i, 6.09, 2.31, 1.91, 3)
      if (Math.abs(i) === 2) windowBay(g, 3.71 * i, 1.16, 2.24, 3.11, 3)
    }
  })
  portico(g, door, label)
  practiceRoof(g, main, wings)
  rearCourt(g)
}

export function threeLevels(g, u, width = 2.11) {
  g.trim(u, 0.61, 0.042, width + 0.58, 6.88, 0.172, cream)
  windowBay(g, u, 1.11, width, 1.97, 3, false)
  windowBay(g, u, 5.14, width, 1.88, 3, false)
  windowBay(g, u, 9.54, width + 0.29, 1.94, 3, false)
}
export function eastRange(g, [p], door) {
  rangeBody(g, p, 12.84)
  course(g, p.ring, 8.79, 3.83, 0.218, cream)
  course(g, p.ring, 8.76, 0.19, 0.407, sill)
  for (const s of sides) {
    g.frame(p.x, p.z + (s * p.d) / 2, s < 0 ? PI : 0, () => {
      for (let j = 0; j < 12; j++) threeLevels(g, (j - 5.5) * 3.834)
    })
  }
  g.frame(door.x, door.z, PI / 2, () => {
    for (const j of [-3, -2, -1, 0, 1, 2, 3]) {
      const w = Math.abs(j) === 2 ? 1.36 : 2.02
      windowBay(g, 3.27 * j, 9.54, Math.abs(j) === 3 ? 1.97 : 2.31, 1.94, 3, false)
      if (Math.abs(j) === 3) continue
      const u = 3.01 * j
      g.trim(u, 0.63, 0.034, w + 0.46, 6.94, 0.158, cream)
      windowBay(g, u, 5.38, w, 1.9, w === 1.36 ? 2 : 3, false)
      if (Math.abs(j) === 2) windowBay(g, u, 1.26, w, 1.89, 2, false)
    }
  })
  g.frame(p.x - p.w / 2, p.z, -PI / 2, () => {
    for (let j = -3; j <= 3; j++) {
      if (j) threeLevels(g, 3.32 * j, 1.89)
      else {
        for (const y of [5.17, 9.54]) windowBay(g, 0, y, 2.24, 1.92, 3)
        sideEntry(g, 2.31, stoop(g, 3.04, 1.81))
      }
    }
  })
  archEntry(g, door)
  eastRoof(g, p)
  fork(g)
}

export function smallRange(g, [p], door) {
  rangeBody(g, p, 7.36, 0x908f8b)
  course(g, p.ring, 7.21, 0.16, 0.44, sill)
  for (const s of sides) {
    g.frame(p.x, p.z + (s * p.d) / 2, s < 0 ? PI : 0, () => {
      for (let i = -1; i <= 1; i++)
        for (const y of [1.27, 5.12]) windowBay(g, i * 3.716 - 1.34 * s, y, 1.64, 1.68, 2)
    })
  }
  g.frame(p.x - p.w / 2, 41.22, -PI / 2, () => {
    for (let i = -2; i <= 2; i++) {
      if (i) windowBay(g, 3.49 * i, 1.21, 1.74, 1.74, 2)
      windowBay(g, 3.49 * i, 5.11, 1.74, 1.7, 2)
    }
    sideEntry(g, 2.37, stoop(g, 3.41, 1.55, 1), 3.36)
  })
  g.frame(door.x, door.z, door.yaw, () => {
    for (const u of [-3.33, -0.243]) windowBay(g, u, 5.12, 1.62, 1.68)
    sideEntry(g, door.w, stoop(g, 2.15, 1.18, 1), 3.21)
    for (const u of [3.01, 6.31]) shutter(g, u, 2.99, 3.56)
    g.trim(8.53, 1.27, 0.166, 0.254, 0.42, 0.16, steel)
    g.trim(8.53, 1.346, 0.253, 0.099, 0.161, 0.061, sill)
    for (const x of [2.46, 6.53]) g.unit('illuminated', x, 3.803, 0.496, 0.68, 0.054, 0.108, 0xffe4ba)
  })
  smallRoof(g, p)
}
