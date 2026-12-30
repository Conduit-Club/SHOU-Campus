import { PI } from './geometry.js'
import { information, rectangle } from './research-plan.js'
import { sides } from './details.js'
import {
  cap,
  cornice,
  endWindows,
  labWindow,
  level,
  lowerBay,
  metal,
  plinth,
  porcelain,
} from './information-windows.js'
import { informationRoof, endLantern } from './information-roof.js'
import { informationEntries, laboratoryWing } from './information-entries.js'
import { informationCourt } from './information-court.js'

function masonry(g, ring, height) {
  g.prism('stone', ring, 0.043, plinth - 0.043, 0xd6cdbc)
  g.prism('brick', ring, plinth, height - plinth, 0x727780, 'tile', 0x7f8582)
}
function courses(g, w, central = false) {
  g.trim(0, 0.06, 0.035, w, 0.48, 0.32, 0x88867e)
  g.trim(0, 0.54, 0.077, w + 0.06, 0.153, 0.264, cap)
  g.trim(0, 4.69, 0.068, w + 0.09, 0.187, 0.271, 0xbab4a9)
  g.trim(0, plinth - 0.42, 0.164, w + 0.56, 0.361, 0.746, porcelain)
  g.trim(0, plinth - 0.059, 0.132, w + 0.82, 0.168, 0.913, cap)
  if (central) {
    g.trim(0, cornice - 0.13, 0.157, w + 0.37, 0.31, 0.76, porcelain)
    g.trim(0, cornice + 0.18, 0.16, w + 0.41, 0.131, 0.82, metal)
    g.trim(0, 41.26, 0.12, w + 0.55, 0.23, 0.85, porcelain)
    g.trim(0, 41.49, 0.21, w + 0.71, 0.164, 1, cap)
  }
}

// Twelve bays in the long front, grouped in pairs on the six grey
// storeys. The last row of windows is set back between pale piers.
function front(g, n, pitch, rear, portal = false) {
  const w = n * pitch
  courses(g, w, true)
  g.trim(0, cornice + 0.31, 0.032, w, 4.71, 0.111, 0xc3c1b8)
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5 - n / 2)
    if (!portal && !(rear && x < -11.9)) lowerBay(g, x, 2.58)
    for (let j = 0; j < 6; j++) {
      const y = plinth + j * level
      const light = j < 4 || i === 0 || i === n - 1
      g.trim(x, y + 0.14, 0.062, pitch, 1.216, 0.181, light ? 0xbebfb9 : 0x85888a)
      labWindow(g, x, y + 1.27, 3.08, 2.62, (i + 3 * j) % 7 === 1 ? 0x506270 : 0x405467, 4)
      if (j > 3) g.trim(x, y + 0.35, 0.19, 0.83, 0.57, 0.113, 0xb3b0a6)
    }
    labWindow(g, x, 37.39, 2.73, 2.89, 0x344655, 3)
    g.trim(x, 36.77, 0.27, pitch, 0.34, 0.33, cap)
    for (let j = 0; j <= 6; j++) g.trim(x + 0.44 * (j - 3), 37.08, 0.37, 0.045, 0.632, 0.047, metal)
    g.trim(x, 37.69, 0.38, 2.8, 0.089, 0.089, metal)
  }
  for (let i = 0; i <= n; i++) {
    const x = (i - n / 2) * pitch
    if (!(rear && x < -11.7)) {
      g.trim(x, 0.47, 0.144, 0.443, 8.71, 0.62, porcelain)
      g.trim(x, 8.63, 0.207, 0.682, 0.48, 0.69, cap)
    }
    const pair = i % 2 === 0
    g.trim(
      x,
      plinth + 0.106,
      0.172,
      pair ? 0.82 : 0.34,
      cornice - plinth - 0.236,
      pair ? 0.669 : 0.27,
      pair ? 0x70737a : 0xb2b4b3
    )
    if (pair)
      for (const s of sides)
        g.trim(x + 0.36 * s, plinth + 0.12, 0.475, 0.084, cornice - plinth - 0.25, 0.139, 0x989b9e)
    g.trim(x, cornice + 0.29, 0.267, 0.735, 4.92, 0.76, porcelain)
  }
}

function returnBay(g, field) {
  courses(g, 7.2, true)
  for (const side of sides) {
    lowerBay(g, side * 1.82, 1.84, field && side < 0)
    for (let j = 0; j < 6; j++) labWindow(g, side * 1.82, plinth + j * level + 0.844, 1.99, 2.92)
    labWindow(g, side * 1.82, 37.36, 1.9, 2.84)
    g.trim(side * 3.19, 0.09, 0.187, 0.724, 9.12, 0.613, porcelain)
    g.trim(side * 3.19, plinth + 0.11, 0.214, 0.724, 26.46, 0.698, cap)
    g.trim(side * 3.19, 36.46, 0.127, 0.724, 4.86, 0.48, porcelain)
  }
  g.trim(0, 0.23, 0.152, 0.538, 8.87, 0.511, porcelain)
  g.trim(0, plinth, 0.164, 0.391, 26.57, 0.492, cap)
}

function endTower(g, side) {
  // The full width of the projecting end face carries a third set
  // of windows, including the secondary door on each side.
  g.frame(42 * side, 0, 0, () => {
    masonry(g, rectangle([0, 0, 11.8, 18.2]), 42.12)
    for (const s of sides) {
      g.frame(0, 9.1 * s, s === 1 ? 0 : PI, () => {
        if (side < 0 || s > 0) {
          for (let i = -1.5; i <= 1.5; i++) lowerBay(g, i * 2.02, 1.46)
        } else {
          // The laboratory occupies the west half of this return.
          for (const x of [-4.21, -2.33]) lowerBay(g, x, 1.36)
        }
        courses(g, 11.8)
        for (const k of sides) g.trim(5.18 * k, 0.07, 0.135, 1.41, 9.13, 0.637, porcelain)
        endWindows(g, 11.8, false)
      })
    }
    g.frame(side * 5.9, 0, (side * PI) / 2, () => {
      courses(g, 18.2)
      for (let k = -2; k <= 2; k++) lowerBay(g, k * 3.02, 1.68, k === 0)
      for (const k of sides) {
        g.trim(7.96 * k, 0.07, 0.119, 1.89, 9.12, 0.571, porcelain)
        g.trim(7.57 * k, 0.435, 0.442, 0.196, 8.44, 0.153, cap)
      }
      endWindows(g, 18.2, true)
    })
    for (const y of [41.19, 41.67]) g.trim(0, y, 0, 12.33, 0.45, 18.73, y > 41.5 ? cap : 0x565d66)
    endLantern(g)
  })
  g.pane(34.35 * side, 0.071, 0, 3.5, 41.48, 13.6, 0x334554)
  for (let i = 0; i < 10; i++) {
    const y = i < 2 ? 0.273 + 4.59 * i : plinth + (i - 2) * level
    g.trim(side * 34.35, y, 0, 3.5, 0.364, 13.94, 0x6e7379)
  }
  for (let i = -1; i <= 1; i++) g.trim(side * 34.35 + i * 1.052, 0.271, 0, 0.113, 41.07, 13.82, metal)
}

export function informationTower(g) {
  masonry(g, information.parts[0][0], 41.64)
  g.frame(0, 11.4, 0, () => front(g, 12, 50.8 / 12, false))
  g.frame(4.4, -10, PI, () => front(g, 10, 4.2, true))
  g.frame(-21, -11.36, PI, () => front(g, 2, 4.4, true, true))
  for (const s of sides) {
    g.frame(29 * s, 9.4, 0, () => returnBay(g, s > 0))
    g.frame(29 * s, -9.4, PI, () => returnBay(g, false))
    endTower(g, s)
  }
  informationRoof(g)
  laboratoryWing(g)
  informationEntries(g)
  informationCourt(g)
}
