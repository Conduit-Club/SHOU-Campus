import { PI } from './geometry.js'
import { oct } from './details.js'
import { rectangle, sitePoint } from './research-plan.js'

// The stair enclosure projects beyond the east wing.
export const lantern = [-4.72, -42.11, 8.94, 8.73]

// In DJI_0180 the three small windows and the high lattice share
// a centreline on the chamfer of the tower. The entrance is recessed
// into that chamfer, between the two perpendicular low wings.
export const towerPlan = oct(15.93, 10.12)
const reach = 19.03 / Math.SQRT2
export const southDoor = { x: reach, z: -reach, yaw: (3 * PI) / 4 }
export const atSouth = (u, v) => sitePoint(southDoor, u, v)
const cut = (15.93 + 10.12) / Math.SQRT2 - 19.03
export const towerFoot = [
  ...towerPlan.slice(0, 2),
  atSouth(3.11, cut),
  atSouth(3.11, -4.23),
  atSouth(-3.11, -4.23),
  atSouth(-3.11, cut),
  ...towerPlan.slice(2),
]
export const southGlass = -4.05
export const southStairs = Array.from({ length: 8 }, (_, i) => {
  const front = 3.39 - i * 0.34
  return [0, (front - 4.2) / 2, 6.85 - i * 0.074, front + 4.2, 0.207 + i * 0.12]
})
export const portico = { x: 23.91, z: 2.28, yaw: PI }
export const eastReturn = { x: 3.89, z: -32.14, yaw: PI / 2 }
// Eight pale leading edges in the two close oblique views. Keep the
// top landing in the gallery and gain one tread at the lower end.
export const porticoStairs = Array.from({ length: 8 }, (_, i) => {
  const front = 2.429 - i * 0.303
  return [0, (front - 2.98) / 2, 2.816, front + 2.98, 0.213 + i * 0.12]
})
// The last step and the gallery are one slab. Sharing the outline
// keeps the floor continuous even on a diagonal across the jambs.
const [, centre, width, depth, level] = porticoStairs.at(-1)
export const galleryTop = level
export const galleryDeck = [
  [-8.23, -3.07],
  [8.23, -3.07],
  [8.23, -0.41],
  [width / 2, -0.41],
  [width / 2, centre + depth / 2],
  [-width / 2, centre + depth / 2],
  [-width / 2, -0.41],
  [-8.23, -0.41],
]
const southRect = (site, box) => rectangle(box).map(([u, v]) => sitePoint(site, u, v))
export const protectSouth = [
  southRect(southDoor, [0, southGlass + 0.09, 6.22, 0.24]),
  ...[-1, 1].map((s) => southRect(southDoor, [s * 3.64, -1.84, 1.06, 3.85])),
  ...Array.from({ length: 6 }, (_, i) => southRect(portico, [(i - 2.5) * 3.32, -0.21, 0.5, 0.5])),
  southRect(eastReturn, [0, -0.18, 0.34, 0.34]),
  southRect(eastReturn, [0, -2.53, 4.32, 0.32]),
  southRect(portico, [0, -2.99, 2.63, 0.27]),
]
// Recess the lower wall behind the five bays of the south gallery.
// The east return has a single support and a doorway in the shade.
const start = [
  [-39, -13.6],
  [-11.4, -13.6],
  [-11.4, -42.6],
  [3.89, -42.6],
  [3.89, -36.24],
]
const corner = [
  [3.89, -13.12],
  [12.85, -2.72],
  [15.61, -2.72],
  [15.61, 2.28],
]
const end = [
  [32.21, 2.28],
  [44, 2.28],
  [44, 13.4],
  [12.4, 13.4],
  [12.4, 43.13],
  [7.95, 43.13],
  [7.95, 28.15],
  [-36.37, 28.15],
  [-36.37, 12.8],
  [-39, 12.8],
]
export const podiumPlan = [...start, ...corner, ...end]
export const podiumFoot = [
  ...start,
  [1.06, -36.24],
  [1.06, -28.09],
  [3.89, -28.09],
  ...corner,
  [15.61, 5.38],
  [32.21, 5.38],
  ...end,
]
