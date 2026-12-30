import { PI, arc, inside, offset, meshPoint, mix2 } from './geometry.js'
import { courtBeds, courtPlanting, westOpening } from './library-west-plan.js'
import { entry, librarySite, mainStairs } from './library-plan.js'
import { atSouth, southStairs, portico, porticoStairs } from './library-south-plan.js'
import { square } from '../../../src/engine/navigation/plaza.js'
import { rectangle, sitePoint } from './research-plan.js'

// Southwest face towards the library. Measured relative to the
// concentric paving bands rather than to the top of the tower.
export const dedication = { x: 69.08, z: -29.08, yaw: -PI / 4 }
export const stoneBed = rectangle([0, 0, 10.04, 3.28]).map((p) => sitePoint(dedication, ...p))
// The wooden walk lies at the water's edge, outside the paved sectors.
// It joins the west of the smaller circle just south of Banyue Bridge.
export const linkWidth = 2.52
export const lakeLink = [
  [105.75, -88.93],
  [129.53, -111.62],
  [133.06, -112.72],
]
export const plazaFlag = { x: 114.82, z: -74.82, yaw: -PI / 4 }
export const atFlag = (u, v) => sitePoint(plazaFlag, u, v)
// The straight radial sight line hits the pole. Both footways turn
// out of the central circle onto the paved shoulders of the platform.
export const flagPaths = [-1, 1].map((s) => [
  [106.77, -67.61],
  atFlag(4.86 * s, 5.08),
  atFlag(4.86 * s, -1.91),
  atFlag(2.79 * s, -3.16),
  atFlag(0, -3.16),
])
export const plazaArc = (radius, a, b, n = 18) => arc(92, -52, radius, (a * PI) / 180, (b * PI) / 180, n)
// Rectilinear paths cut across the annulus. The broad paths towards
// the stone, flag and avenue have parallel edges even at the inner rim.
function sector(a, b, left, right) {
  const rim = (r) =>
    arc(92, -52, r, (a * PI) / 180 + Math.asin(left / r), (b * PI) / 180 - Math.asin(right / r), 16)
  return [...rim(22.84), ...rim(33.3).reverse()]
}
export const libraryBeds = [
  sector(0, 45, 1.74, 6.21),
  sector(45, 90, 6.21, 1.74),
  sector(90, 135, 1.74, 6.64),
  sector(135, 180, 6.64, 1.74),
  sector(180, 211.24, 1.74, 0.82),
  sector(238.76, 270, 0.82, 1.74),
  sector(270, 315, 1.74, 6.62),
  sector(315, 360, 6.62, 1.74),
  [[48.14, -50.35], [54.17, -50.35], ...plazaArc(37.93, 272.5, 291.11, 9), [46.05, -47.86]],
  [...plazaArc(38.12, -22.82, 9.14, 15), [87.21, -3.87]],
]
export const inlet = { x: 92, z: -52, yaw: (-3 * PI) / 4, outer: 34.36, inner: 23.35, half: 12.38 }
export const inletArc = (r, lo = -inlet.half, hi = inlet.half) => plazaArc(r, 225 + lo, 225 + hi)
export const plazaOpening = [...inletArc(inlet.inner), ...inletArc(inlet.outer).reverse()]
// Two runs of eight risers divided by a broad intermediate landing.
// The passage beneath the outer arc has its own walking level.
export const inletStair = { first: 23.36, width: 3.36, run: 0.389, count: 16, landing: 2.08 }
export const squareRim = plazaArc(square.radius, 0, 360, 144).slice(0, -1)
export const promenade = (r, end, a, b, n) => [...plazaArc(r, a, b, n), ...plazaArc(end, b, a, n)]
export const eastSlope = promenade(37.46, square.toe, 90, 145.75, 48)
export const lowerRim = [...plazaArc(37.36, 150.8, 231.19, 84), ...plazaArc(40.82, 234.99, 150.8, 84)]
export const inletFloor = promenade(23.26, 38.1, 212.62, 237.38, 28)
export const toBridge = plazaArc(39.334, 225, 159.58, 33)
// The two piers hold up the outer walk. Their footprints only block
// the lower level. Both the centre and side aisles continue under it.
export const pierAxes = [-2.71, 2.71]
export const bridgePassage = [
  square.low,
  promenade(33.16, 38.43, 213.54, 236.46, 25),
  ...pierAxes.map((u) => rectangle([u, 34.63, 0.96, 1.14]).map((p) => sitePoint(inlet, ...p))),
]
// The diagonal facing the library and the straight south return
// descend together. At each change in level clip the east end to the
// same circular wall as the promenade. Shared vertices avoid seams
// between the cut, the risers and the lower pavement.
const terraceNorth = -75.42
export const alongRim = (z, radius = 37.81) => [92 - Math.sqrt(radius ** 2 - (z + 52) ** 2), z]
export const terraceSteps = Array.from({ length: 8 }, (_, i) => {
  const q = 97.67 + 0.64 * i
  const z = -54.82 - 0.45 * i
  return [[q + terraceNorth, terraceNorth], [q + z, z], alongRim(z)]
})
const base = terraceSteps.at(-1)[2][1]
const lowerArc = Array.from({ length: 22 }, (_, i) => alongRim(base + ((i + 1) * (terraceNorth - base)) / 22))
export const terraceRim = [...terraceSteps.map((line) => line[2]), ...lowerArc]
export const terraceFloor = [...terraceSteps.at(-1), ...lowerArc]
export const terraceSlope = [terraceFloor[0][0], 58.63, terraceNorth, -78.36]
const terraceEdge = [...terraceSteps[0].slice(0, 2), ...terraceRim]
export const terraceOpening = [
  ...terraceEdge,
  [terraceSlope[1], terraceNorth],
  [terraceSlope[1], terraceSlope[3]],
  [terraceSlope[0], terraceSlope[3]],
  terraceFloor[0],
]
export const terraceBeds = [
  [
    [27.62, -70.69],
    [37.22, -70.69],
    [40.94, -66.94],
    [31.39, -66.94],
  ],
  [
    [33.43, -64.98],
    [42.86, -64.98],
    [46.52, -61.27],
    [37.14, -61.27],
  ],
  [
    [39.42, -59.32],
    [48.38, -59.32],
    [51.62, -56.07],
    [42.7, -56.07],
  ],
  [
    [40.33, -70.69],
    [56.48, -70.69],
    [54.58, -66.94],
    [44.08, -66.94],
  ],
  [
    [46.04, -64.98],
    [53.84, -64.98],
    [52.71, -61.27],
    [49.75, -61.27],
  ],
]
export const longHedge = [
  [-1.04, -71.23],
  [23.75, -71.23],
  [40.55, -54.43],
]
export const longBed = [...offset(longHedge, -0.84), ...offset(longHedge, 0.84).reverse()]
// In the dry recess the stone paving reaches under the bridge.
// Keep the cut in the lawn continuous through to the lower terrace.
const shoreCut = [...plazaArc(37.36, 150.8, 212.62, 46), ...inletArc(23.26)]
const landing = plazaArc(37.81, 237.38, 237, 1)[0]
const westCut = [...terraceEdge.filter(([, z], i) => !i || z > landing[1]), landing]
// The land meets the landward edge of the sloping timber walk.
const [linkStart, linkEnd] = offset(lakeLink.slice(0, 2), linkWidth / 2)
// Leave the first 2.07 m in the circular deck. The same line defines
// the dry-land cut, the retaining wall and the outside of the planks.
export const landward = [mix2(linkStart, linkEnd, 0.063), linkEnd]
const bend = [linkEnd, landward[0], ...plazaArc(40.79, 155.93, 150.8, 6)]
// The old surveyed point lay INSIDE the outer rail. Turn the shore
// away from the low timber walk before it rejoins the flat north bank.
export const terraceReturn = [
  [60.82, -78.36, 0, 60.82, -78.36],
  [61.32, -79.04, -0.26, 60.86, -79.04],
  [61.82, -79.61, -0.58, 60.69, -79.64],
  [62.07, -80.12, -0.74, 60.43, -79.93],
  [61.73, -80.94, -0.86, 60.02, -80.25],
  [60.71, -81.5, -0.58, 59.09, -80.78],
  [57.99, -81.68, 0, 57.99, -81.68],
].map(([x, z, low, u, v]) => ({ p: meshPoint([x, z]), low, back: meshPoint([u, v]) }))
export const upperBank = [...bend, ...shoreCut, [58.63, -75.42], terraceReturn[0].p]
export const lawnCut = [
  ...bend,
  ...shoreCut,
  ...westCut.toReversed(),
  terraceFloor[0],
  [terraceSlope[0], terraceSlope[3]],
  terraceReturn[0].back,
]
// Unlike the broad square on the east, the west side of the archive
// has a narrow winding lakeside path and a single spur to the moon gate.
export const archiveWidth = 1.4
export const archiveWalk = [
  [-79.41, -27.35],
  [-80.9, -24.58],
  [-81.5, -22.37],
  [-81.36, -20.79],
  [-80.16, -17.52],
  [-80.26, -15.77],
  [-81.64, -12.87],
  [-82.01, -11.39],
  [-81.98, -9.99],
  [-81.36, -7.42],
  [-81.28, -6.05],
  [-82.04, -3.55],
  [-82.36, -1.48],
  [-82.19, 1.38],
  [-82.52, 3.24],
  [-83.4, 5.38],
  [-83.83, 7.37],
  [-83.69, 9.03],
  [-82.14, 12.46],
  [-81.86, 13.91],
  [-81.92, 15.8],
  [-81.65, 17.86],
  [-80.15, 21.14],
  [-79.45, 23.4],
  [-79.31, 25.79],
  [-78.91, 27.1],
  [-77.88, 28.36],
  [-76.47, 29.18],
  [-73.91, 29.56],
  [-70.99, 29.52],
  [-68.79, 29.72],
  [-65.84, 30.78],
  [-63.95, 31.13],
  [-61.86, 30.81],
  [-59.04, 29.8],
  [-55.28, 29.49],
]
export function libraryApron(p) {
  return [
    [46.85, 31.58],
    [44.37, 43.09],
    [44.37, 73.04],
    [-56.36, 73.04],
    [-56.36, 21.48],
    [-56.36, 16.1],
    [-77.17, 16.1],
    [-77.17, -5.39],
    [-55.89, -5.39],
    [-55.89, -14.04],
    [-54.28, -16.38],
    [-54.28, -67.44],
    [-36.87, -67.44],
    [-32.4, -72.22],
    // Expose the bank behind the timber deck all the way to the
    // upper lawn. A closed cut here would leave a thin line of tiles.
    [terraceEdge[0][0], -72.22],
    ...westCut,
    ...shoreCut.toReversed(),
    // The open apron runs to the avenue. Only the triangular plot
    // beside the inscription is planted, not the entire diagonal.
    ...plazaArc(37.39, 150.55, 121.48),
    ...p.slice(-10, -7),
    [65.24, 24.06],
    [57.91, 33.37],
    [55.47, 30.94],
    [48.31, 29.67],
  ]
}
// The return alongside the reading wing descends below grade. Cut the
// same opening out of the plaza, its substrate and the water sheet.
export const lowerStair = { x: 22.53, width: 2.08, head: -31.31, end: -21.13 }
const { x, width, head, end } = lowerStair
export const stairOpenings = [rectangle([x, (head + end) / 2, width + 0.12, end - head + 0.12]), westOpening]
// Close the end of the fan with the same radial edge as the actual
// treads. Include half the stone border in the planter setback.
export const mainReturn = (r) =>
  sitePoint(librarySite, ...sitePoint({ x: entry.x, z: entry.z, yaw: entry.angle - mainStairs[0].half }, -0.09, r))
export const eastBed = [
  mainReturn(26.3),
  mainReturn(mainStairs[0].radius + 0.032),
  [50.55, 8.09],
  [53.96, 10.23],
  [53.96, 26.17],
  [51.16, 26.17],
  [51.16, 16.84],
  [47.53, 16.84],
  [47.48, 14.91],
  [44.04, 14.89],
]
// Two rectangular beds south of the tower. Keep the gap between them
// and the north-south walk alongside the curved reading room.
export const southBeds = [
  [20.81, 62.46, 19.49, 11.83],
  [36.84, 62.46, 5.23, 11.83],
]
// Both walls terminate at the corners of the first riser.
const [, footZ, span, footD] = porticoStairs[0]
const [face, axis] = sitePoint(librarySite, ...sitePoint(portico, 0, footZ + footD / 2))
const longBedAtGallery = (a, b) => [(2.31 + face) / 2, (a + b) / 2, face - 2.31, b - a]
export const galleryBeds = [longBedAtGallery(41.846, axis - span / 2), longBedAtGallery(axis + span / 2, 69.95)]
export const gardenBeds = [
  ...southBeds,

  [19.94, -27.45, 3.04, 31.79],
  [23.14, -38.66, 3.36, 9.37],
  [22.47, -16.34, 2.02, 9.55],

  // The return below the short north wall is a complete planter,
  // not an extra row of stalls on the way to the reading entrance.
  [-31.635, -34.744, 4.18, 39.152],
  [-33.04, -57.81, 13.13, 6.98],
]
// Stone edging turns along both walls and opens just outside
// the two splayed ends of the eight south entrance treads.
const endCap = (side, step) => {
  const [, v, w, d] = step
  return sitePoint(librarySite, ...atSouth((side * w) / 2, v + d / 2))
}
export const portalBeds = [
  [
    [face, 42.06],
    [15.41, 42.06],
    endCap(-1, southStairs.at(-1)),
    endCap(-1, southStairs[0]),
    [16.23, 45.81],
    [face, 45.11],
  ],
  [
    [21.53, 36.91],
    [21.53, 29.89],
    [32.87, 29.89],
    [32.26, 31.06],
    [23.94, 32.13],
    [24.43, 37.42],
    endCap(1, southStairs[0]),
    endCap(1, southStairs.at(-1)),
  ],
  // One continuous curb around the projecting end of the stairwell.
  [
    [41.28, 29.88],
    [47.6, 29.88],
    [47.6, 25.75],
    [51.19, 25.75],
    [51.19, 26.19],
    [51.79, 26.19],
    [51.79, 30.64],
    [48.01, 30.64],
    [48.01, 35.38],
    [41.28, 35.38],
  ],
]
export const arcLawn = [
  // Bury the inner edge under the footing, and turn along the
  // projecting end of the wing before the two palms.
  ...arc(-6.34, 37.45, 29.89, -1.486, -0.104, 34),
  [-9.44, 69.21],
  [-35.28, 69.21],
  [-35.28, 47.365],
  [-36.64, 47.365],
  [-38.81, 45.66],
  [-38.81, 39.95],
]
export const xuehaiBeds = [
  ...[32.74, 43.22, 53.7, 64.18].map((z) => [-54.27, z, 2.92, 2.36]),
  ...[48.55, 59.03].map((z) => [-36.735, z, 2.91, 2.37]),
]
export const libraryTrees = [
  [-31.67, -57.48, 0, 4.33, 0.82],
  [-34.75, -57.16, 6, 2.01],
  [-30.68, -55.91, 6, 2.31],
  ...[-51.78, -48.71, -42.6, -33.74, -27.93, -24.68, -20.91, -17.82].map((z, i) => [
    -31.98,
    z,
    6,
    i % 3 === 1 ? 1.94 : 1.47,
  ]),
  [14.494, 59.272, 0, 5.382, 0.691],
  [26.811, 59.613, 0, 3.811, 0.664],
  [-29.35, 62.47, 0, 5.47, 0.89],
  [-31.49, 57.52, 6, 2.06],
  [-30.18, 58.13, 6, 1.51],
  [-15.54, 67.43, 6, 1.27],
  [-22.17, 65.72, 6, 1.32],
  ...Array.from({ length: 12 }, (_, i) => [20.25, -42.31 + i * 2.64, 0, 3.43 + (i % 4) * 0.19, 0.83]),
  [22.11, -13.87, 0, 4.61, 0.93],
  [23.97, -13.6, 6, 1.34],
  [22.89, -16.54, 6, 1.91],
  [46.57, 12.56, 0, 4.04, 0.85],
  [48.53, 10.68, 0, 3.67, 0.88],
  [45.12, 10.52, 6, 1.51],
  [43.22, 33.02, 0, 3.46, 0.79],
  [46.86, 32.49, 6, 1.79],
  [49.39, 13.4, 6, 1.34],
  [50.98, 11.91, 6, 2.21],
  [51.83, 14.69, 6, 2.35],
  [52.73, 17.59, 6, 1.53],
  [52.76, 24.7, 6, 1.48],
  [50.45, 28.16, 6, 1.37],
  ...Array.from({ length: 19 }, (_, i) => [
    24.26,
    -31.09 + i * 0.825,
    6,
    1.12 + (i % 3) * 0.059,
    0.92,
    i % 4 ? 0xb77977 : 0x9f5e6a,
  ]),
  // Grouped shrubs framing the portal. Preserve the lawn between
  // the garden and the two curves in the lakeside path.
  [-79.12, -4.28, 6, 1.71],
  [-78.95, -2.12, 6, 1.36],
  [-78.98, -0.25, 6, 2.91],
  [-79.66, 0.72, 6, 1.81],
  [-79.77, 10.11, 6, 2.63],
  [-79.34, 11.59, 6, 3.21],
  [-78.36, 13.61, 6, 1.45],
  [-71.65, -10.34, 0, 5.23, 0.92],
  [-66.94, -10.14, 0, 6.34, 0.94],
  [-61.64, -11.25, 0, 5.58, 0.86],
  [-76.48, -7.43, 6, 2.03],
  [-72.95, -13.23, 6, 2.09],
  [-65.81, -13.51, 6, 2.54],
  [-61.28, -8.66, 6, 2.5],
  [-78.91, 19.23, 6, 2.56],
  [-77.17, 23.02, 0, 4.91, 0.91],
  [-73.71, 24.46, 6, 2.12],
  [-71.16, 23.58, 6, 1.48],
  [-66.48, 33.85, 6, 1.53],
  [-69.55, 33.14, 6, 1.44],
  [-64.28, 35.19, 0, 5.46, 0.86],
  ...courtPlanting,
  [-37.69, 42.16, 7, 4.47, 1.12],
  [-37.08, 44.76, 7, 4.83, 1.13],
  [-36.14, 46.14, 6, 1.32, 1.05],
  [-35.78, 47.63, 6, 1.51, 1.09],
  [-33.86, 52.11, 6, 1.23, 1.07],
  [-33.56, 53.78, 6, 1.82, 1.11],
  [-32.66, 55.28, 6, 2.18, 0.91],
  [-31.22, 56.88, 6, 2.47, 1.03],
  [-28.15, 59.73, 6, 1.92, 0.94],
  [-25.23, 62.39, 6, 2.38, 0.84],
  ...xuehaiBeds.map(([x, z], i) => [
    x,
    z,
    6,
    i === 1 ? 1.57 : 1.22 + (i % 3) * 0.115,
    1.12,
    i === 4 ? 0x72813e : 0x834448,
  ]),
]
const terraces = [terraceOpening, longBed]
const gardens = [
  ...portalBeds,
  arcLawn,
  eastBed,
  ...stairOpenings,
  ...courtBeds.map(([a, b, c, d]) => rectangle([(a + c) / 2, (b + d) / 2, c - a, d - b])),
  rectangle([24.26, -23.54, 1.39, 16]),
  ...galleryBeds.map(rectangle),
  ...gardenBeds.map(rectangle),
  ...xuehaiBeds.map(rectangle),
]
export function onLibraryBed(x, z) {
  if (x > -2 && x < 65 && z < -53 && z > -79 && terraces.some((ring) => inside([x, z], ring))) return true
  if (
    x > 45 &&
    x < 131 &&
    z > -91 &&
    z < -4 &&
    [stoneBed, plazaOpening, ...libraryBeds].some((ring) => inside([x, z], ring))
  )
    return true
  return x > -82 && x < 51 && z > -63 && z < 70 && gardens.some((ring) => inside([x, z], ring))
}
