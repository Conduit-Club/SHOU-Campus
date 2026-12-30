import { diningStair } from './dining-stairs.js'
import { PI } from './geometry.js'
import { span } from './fabric.js'
import { glassDoors, glazing } from './architecture.js'
import { entrySteps, switchback } from './entry-steps.js'
import { sign } from './materials.js'
import { eastEdge, thirdHall } from './third-dining-plan.js'

const { south, west, front, shop, sill, landing, southDoor, westDoor, shopDoor } = thirdHall
const steel = 0x626962,
  coping = 0xe1ddd1,
  brick = 0x7a756e,
  granite = 0xc9c4b9

// The doors sit in a shallow glass box forward of the recessed wall.
// The long upper transom belongs to the wall, not to the door leaves.
function vestibule(g, depth, key) {
  const width = 6.47
  glazing(g, 12.22, sill, 4.15, 11, 0.038)
  glassDoors(g, width, sill, depth, 3.37, 3, steel)
  for (const side of [-1, 1]) {
    g.frame((side * width) / 2, depth / 2, (side * PI) / 2, () => glazing(g, depth, sill, 3.35, 2, 0))
    g.trim((side * width) / 2, sill, depth, 0.11, 3.42, 0.12, 0xb9b8ac)
  }
  g.pane(0, sill + 3.32, depth / 2, width, 0.071, depth, 0x788888)
  for (let i = 0; i <= 3; i++) g.trim(width * (i / 3 - 0.5), sill + 3.35, depth / 2, 0.085, 0.104, depth, 0xb5b9ae)
  for (let j = 0; j <= 2; j++) g.trim(0, sill + 3.35, (depth * j) / 2, width + 0.14, 0.115, 0.104, 0xcac9ba)
  // Continuous metal band at the transoms, including both returns.
  g.trim(0, sill + 2.51, depth + 0.227, width + 0.12, 0.094, 0.055, 0xb1b3a7)
  for (const side of [-1, 1])
    g.trim(side * (width / 2 + 0.164), sill + 2.51, depth / 2, 0.061, 0.094, depth + 0.41, 0xb1b3a7)
  for (const x of [-2.19, 0, 2.19])
    g.unit('illuminated', x, sill + 3.19, depth - 0.25, 1.06, 0.076, 0.13, 0xf6e6cf)
  if (key) sign(g, key, 0, 5.22, 0.14, 7.07, 1.02)
}

function upperStair(g) {
  const start = -6.55,
    end = 9.06,
    depth = front - south,
    z = (front + south) / 2
  // A level return behind the ramp leads to the first riser.
  g.tread((start - 8.53) / 2, 0, z, start + 8.53, sill, depth, granite)
  const last = diningStair(g, { start, end, z, depth, run: 0.34, pause: 1.76, sill, landing, sideDoor: true })
  g.frame((last + end) / 2, south, 0, () => glassDoors(g, end - last - 0.48, landing, 0.16, 3.5, 1))
  g.frame((last + end) / 2, front, 0, () => glazing(g, end - last - 0.22, landing + 1.15, 2.27, 3, 0.016))
  g.frame(-2.27, south, 0, () => glazing(g, 8.05, 1.65, 7.32, 5, 0.046))
  g.trim(end - 0.08, landing, front - 0.13, 0.43, 4.52, 0.5, coping)
}
function southEntry(g, key) {
  // The south apron spans from the shop to the long stair. Leave the
  // upper return open on the east side of the approach ramp.
  g.frame((-28.91 - 8.53) / 2, south, 0, () => {
    entrySteps(g, { width: 20.38, front: 5.84, count: 4, top: sill, ramps: [1], openSide: 1, rails: false })
  })
  g.frame(southDoor, south, 0, () => vestibule(g, 3.23, key))
  g.frame(-26.63, south, 0, () => glassDoors(g, 2.12, sill, 0.12, 4.09))
  g.trim(-18.55, 6.43, south + 0.19, 19.74, 0.28, 0.49, steel)
  glazingBand(g, -18.55, south, 19.74)
  upperStair(g)
}
function glazingBand(g, x, z, w) {
  g.frame(x, z, 0, () => glazing(g, w, 6.72, 2.23, Math.ceil(w / 1.61), 0.064))
}

function shopEntry(g) {
  g.frame(shopDoor, shop, 0, () => {
    entrySteps(g, { width: 8.5, front: 3.625, count: 4, top: sill, openSide: -1, rails: false })
    // One pair of visible leaves between two fixed sidelights.
    glassDoors(g, 5.81, sill, 0.154, 3.668, 1, steel)
    g.frame(0, 0.094, 0, () => glazing(g, 5.79, 4.291, 1.769, 6))
    for (const s of [-1, 1]) g.trim(2.153 * s, sill, 0.367, 0.079, 3.684, 0.109, steel)
    for (const side of [-1, 1]) {
      g.trim(side * 3.64, 0.1, 0.31, 1.04, 9.31, 1.61, brick)
      g.trim(side * 3.64, 0.07, 0.39, 1.16, 0.61, 1.6, granite)
      g.trim(side * 4.21, 5.68, 0.48, 0.19, 3.85, 1.09, coping)
    }
    // White overhang and three blades above the doorway. Keep the
    // recessed panel on the east pier clear of obsolete shop names.
    g.trim(0, 6.032, 0.981, 6.208, 0.393, 2.182, coping)
    for (const x of [-1.623, 0, 1.623]) g.trim(x, 6.371, 1.007, 0.181, 2.895, 1.942, coping)
    g.trim(7.082, 4.854, 1.184, 5.318, 0.573, 0.57, 0x85877c)
    for (const s of [-1, 1]) g.trim(7.082 + s * 1.966, 4.853, 1.518, 1.332, 0.304, 0.132, 0x47728a)
    g.trim(5.744, 0.068, 1.27, 2.686, 4.259, 0.693, coping)
    g.trim(5.727, 0.508, 1.628, 2.352, 3.614, 0.092, 0x777672)
    g.trim(8.382, 0.068, 1.089, 2.426, 4.673, 0.284, 0x8e7966)
    for (let j = 0; j < 17; j++) g.trim(8.382, 0.531 + 0.237 * j, 1.254, 2.332, 0.053, 0.092, 0x6c5e54)
  })
  switchback(
    g,
    { landing: -43.29, turn: -47.81, foot: -44.93, pad: 1.78, depth: 1.73, z: -359.31, top: sill, mid: 0.303 },
    granite
  )
}
function westEntry(g) {
  g.frame(west, westDoor, -PI / 2, () => {
    entrySteps(g, { width: 20.12, front: 4.27, count: 4, top: sill, rails: false })
    vestibule(g, 2.941)
    g.trim(0, 5.67, 0.16, 20.63, 0.14, 0.34, coping)
    glazingBand(g, 0, 0, 19.37)
    // Open slots across the top of the canopy are visible from above.
    for (let i = -3; i <= 3; i++) g.trim(i * 3.16, 9.63, 2.82, 0.213, 1.27, 5.65, 0xcac3b6)
    g.box('brick', 0, 8.14, 5.69, 20.87, 2.62, 0.48, brick)
    g.trim(0, 10.76, 5.69, 20.97, 0.144, 0.63, coping)
    for (const s of [-1, 1]) g.trim(s * 10.18, 8.14, 2.76, 0.41, 2.62, 5.51, brick)
  })
}

export function thirdEntries(g, key) {
  southEntry(g, key)
  westEntry(g)
  shopEntry(g)
  span(g, ...eastEdge, (l) => {
    g.frame(13.44 - l / 2, 0, 0, () => {
      entrySteps(g, { width: 11.83, front: 1.98, count: 4, top: sill, rails: false })
      glassDoors(g, 11.47, sill, 0.14, 3.83, 4)
    })
    g.frame(12.27 - l / 2, 0, 0, () => glazing(g, 15.54, 5.63, 3.68, 9))
  })
}
