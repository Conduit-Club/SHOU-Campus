import { clamp, len, meshPoint, mix2, offset, plantOnGrade, smooth } from './geometry.js'
import { sitePoint } from './research-plan.js'

// The water polygon and its reverse cut in the turf must have the
// same rounded edge, including the two square corners at the ends.
export const byQuay = ([x, z]) => x === -272.32 && z === 480.2
export const byCourt = ([x, z]) => x === -249.48 && z === 518.93
export function roundQuay(ring, turf = false) {
  const i = ring.findIndex(byQuay)
  if (i < 0) return ring
  const reversed = i > ring.findIndex(byCourt)
  const path = reversed ? ring.toReversed() : ring
  const start = path.findIndex(byQuay),
    end = path.findIndex(byCourt)
  const last = path.findIndex(([x, z]) => x === -256.04 && z === 546.76)
  if (end < 0 || last < end + 4) throw Error('Incomplete shoreline of 206')
  const points = [
    ...path.slice(0, start + 1),
    ...smooth(path.slice(start, end + 1), false, 6).slice(1, -1),
    ...path.slice(end, end + 3),
    ...basin.flat().map((p) => (turf ? p.back : p.p)),
    ...path.slice(last + 1),
  ]
  return reversed ? points.reverse() : points
}
export const quayTrees = [
  [-255.16, 474.08, 0, 4.1],
  [-250.78, 474.43, 0, 5.3],
  [-246.18, 476.08, 0, 4.68],
  [-238.51, 479.56, 0, 5.28],
  [-235.39, 484.47, 0, 4.83],
  [-233.17, 488.09, 0, 6.04],
  [-230.46, 493.45, 0, 4.77],
  [-228.69, 498.76, 0, 5.16],
  [-230.04, 502.85, 0, 5.69],
  [-229.59, 509.39, 0, 4.83],
  [-232.17, 512.45, 0, 5.73],
  [-235.44, 518.22, 0, 4.41],
  [-238.68, 522.75, 0, 4.07],
  [-241.53, 523.81, 0, 3.91],
  [-232.08, 489.7, 6, 1.24],
  [-230.16, 491.19, 6, 1.43],
  [-231.2, 494.88, 6, 1.35],
  [-229.33, 496.73, 6, 1.31],
  [-230.53, 499.96, 6, 1.49],
  [-228.66, 501.03, 6, 1.29],
  [-230.1, 506.39, 6, 1.2],
  [-231.81, 509.53, 6, 1.27],
]
export const launchCourt = { x: -245.01, z: 533.54, r: 9.06 }

// The short weir is the boundary between the lined basin at 206 and
// the swale. Use the two faces of the same sill as endpoints on both.
export const weir = { x: -222.41, z: 569.1, yaw: 0.92, side: 1.55, depth: 0.62 }
const sill = (s, v) => sitePoint(weir, s * weir.side, v * weir.depth)
export const swale = [
  [-178.62, 604.63],
  [-182.64, 600.03],
  [-190.59, 594.54],
  [-193.57, 590.81],
  [-195.54, 584.19],
  [-198.2, 581.45],
  [-202.32, 582.03],
  [-207.29, 583.66],
  [-213.18, 582.45],
  [-217.84, 578.65],
  [-220.49, 573.29],
  sill(-1, 1),
  sill(1, 1),
  [-217.78, 569.71],
  [-215.51, 574.01],
  [-211.96, 577.76],
  [-207.15, 578.96],
  [-200.39, 576.21],
  [-194.83, 573.78],
  [-190.54, 574.38],
  [-187.81, 578.62],
  [-187.33, 586.34],
  [-185.42, 592.14],
  [-180.61, 596.84],
  [-173.39, 603.72],
]
export const onSill = (p) => Math.hypot(p[0] - weir.x, p[1] - weir.z) < 1.72
const timberEnd = [-229.78, 585.45]
const apron = [
  [-248.83, 523.42],
  [-252.4, 525.43],
  [-255.02, 528.91],
  [-255.94, 533.59],
  [-255.16, 537.27],
  [-253.14, 540.5],
  [-250.31, 542.92],
  [-245.99, 544.48],
  [-239.67, 545.87],
  [-233.09, 547.25],
  [-230.57, 548.9],
  [-228.78, 552.46],
  [-225.87, 561.86],
  sill(1, -1),
]
const cove = [
  sill(-1, -1),
  [-226.32, 571.68],
  [-226.21, 578.93],
  [-227.11, 581.87],
  [-230.42, 583.46],
  [-235.41, 583],
  [-239.74, 580.86],
  [-243.25, 578.17],
  [-245, 574.46],
  [-245.92, 571.32],
  [-245.39, 565.07],
  [-243.5, 558.59],
  [-244.26, 551.3],
  [-246.25, 548.54],
  [-251.03, 546.63],
  [-254.53, 546.33],
  [-256.04, 546.76],
]
// Stop the lower bank before the circular paving and the wing walls.
// The two bridge landings stay flush with the surrounding ground.
function basinBanks(path) {
  const verge = offset(path, -1.68)
  return path.map((p, i) => {
    const e = clamp(Math.min(len(path[0], p), len(path.at(-1), p)) / 3.61, 0, 1)
    const r = Math.hypot(p[0] - launchCourt.x, p[1] - launchCourt.z)
    // Taper the verge before the flare at the southern bridgehead.
    const abutment = clamp((len(p, timberEnd) - 1.98) / 2.4, 0, 1)
    const t = e * abutment * clamp((r - launchCourt.r - 0.1) / 1.68, 0.1, 1)
    return { p, back: meshPoint(mix2(p, verge[i], t)), low: -0.68 * t }
  })
}
export const basin = [apron, cove].map((points) => basinBanks(smooth(points, false, 5).map(meshPoint)))
export const basinTop = new Map(basin.flat().map(({ p, low }) => [p, low]))
// Low narrow planted tongue at the bow, separate from the fairway.
export const bowIsland = smooth(
  [
    [-260.86, 533.46],
    [-259.38, 533.7],
    [-259.18, 536.38],
    [-260.87, 539.65],
    [-263.38, 542.48],
    [-264.81, 543.04],
    [-265.66, 542.38],
    [-263.95, 540.41],
    [-262.13, 537.48],
    [-262.03, 535.07],
  ],
  true,
  4
)

// Local rail levels inferred from the December section. Lower the
// middle run between the two high abutments. The viewing bay and
// all sections across its mouth have one common level.
const ease = (t) => {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}
export const jettyLevel = -0.334
export const timberAxis = smooth(
  [
    [-239.83, 540.45],
    [-235.81, 545.82],
    [-232.93, 553.86],
    [-230.71, 562.93],
    [-229.68, 570.48],
    [-229.38, 573.56],
    [-229.16, 579.27],
    timberEnd,
  ],
  false,
  4
)
const west = offset(timberAxis, 1.43).map(meshPoint)
const east = offset(timberAxis, -1.43).map(meshPoint)
export const timberRun = timberAxis.map((p, i) => {
  const blend = ease((p[1] - 547.6) / 11.33) * ease((582.93 - p[1]) / 9.05)
  const top = 0.083 + (jettyLevel - 0.083) * blend
  return { left: west[i], right: east[i], top }
})
export const opening = [16, 20]
export const lookoutRim = smooth(
  [
    west[opening[0]],
    [-233.35, 570.21],
    [-235.51, 568.72],
    [-237.55, 568.48],
    [-239.26, 569.35],
    [-240.23, 571.08],
    [-240.18, 572.96],
    [-239.25, 574.49],
    [-237.52, 575.28],
    [-235.48, 575.16],
    [-233.31, 574.06],
    west[opening[1]],
  ],
  false,
  4
).map(meshPoint)
export const lookout = [...lookoutRim, ...west.slice(opening[0] + 1, opening[1]).reverse()]
export const timberDeck = [...west, ...east.toReversed()]

// The shorter stone crossing on the path towards the residences
// carries eight crossed timber panels on each parapet (DJI_0865).
export const footbridge = { x: -190, z: 590.8, yaw: Math.atan2(1.02, 9.68), half: 7.38, side: 2.02 }
export const atBridge = (u, v) => sitePoint(footbridge, u, v)
const { half, side } = footbridge
export const stoneDeck = [
  atBridge(-half, side),
  atBridge(half, side),
  atBridge(half, -side),
  atBridge(-half, -side),
]
export const quayDecks = [timberDeck, lookout, stoneDeck]

// Contour sections from the grass layer under the tree crowns. The
// grade changes are relative estimates. The bank curls east along
// the south edge of the residences, leaving the centre of the lawn open.
function turfPatch(sections) {
  const rows = sections.map(([x, z, u, v, h]) =>
    [
      [0, 0],
      [0.14, 0.15],
      [0.34, 0.79],
      [0.51, 1],
      [0.69, 0.76],
      [0.87, 0.14],
      [1, 0],
    ].map(([t, f]) => {
      const [a, b] = meshPoint([x + t * (u - x), z + t * (v - z)])
      return [a, h * f, b]
    })
  )
  const triangles = []
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j]
    for (let i = 1; i < a.length; i++) {
      triangles.push([a[i - 1], b[i - 1], b[i]], [b[i], a[i], a[i - 1]])
    }
  }
  return triangles.filter((tri) => tri.some((p) => p[1]))
}
export const meadow = [
  ...turfPatch([
    [-211.03, 566.32, -200.73, 566.34, 0],
    [-218.11, 559.95, -198.42, 561.48, 0.32],
    [-220.31, 554.15, -198.66, 554.76, 0.63],
    [-221.34, 548.39, -199.32, 549.34, 0.913],
    [-221.62, 541.37, -199.9, 544.52, 0.68],
    [-224.07, 535.19, -199.72, 540.64, 0.54],
    [-230.25, 529.95, -198.73, 537.83, 0.48],
    [-233.86, 523.31, -196.21, 536.23, 0.434],
    [-229.23, 513.33, -193.79, 536.19, 0.399],
    [-219.51, 512.17, -190.01, 537.01, 0.42],
    [-207.32, 515.63, -185.43, 537.53, 0.446],
    [-194.27, 516.46, -180.32, 538.06, 0.533],
    [-183.9, 516.97, -174.26, 539.71, 0.59],
    [-173.31, 518.21, -167.17, 541.92, 0.61],
    [-164.6, 519.61, -161.25, 541.1, 0.48],
    [-155.91, 523.7, -155.41, 536.1, 0],
  ]),
  ...turfPatch([
    [-188.45, 558.86, -171.67, 561.96, 0],
    [-187.87, 563.1, -165.94, 566.76, 0.31],
    [-187.16, 568.46, -162.84, 571.18, 0.55],
    [-185.53, 573.69, -163.31, 575.37, 0.42],
    [-183.21, 578.12, -168.79, 580.22, 0.21],
    [-181.31, 581.74, -174.1, 582.45, 0],
  ]),
]
export function meadowTree(tree) {
  const [x, z] = tree
  if (x < -235 || x > -155 || z < 512 || z > 583) return tree
  return plantOnGrade(tree, meadow)
}

// The 2025 overhead shows distinct groups along the crest, not an
// even spread of trees across the open grass south of the parking.
export function openMeadow(x, z) {
  return (x > -202 && x < -154 && z > 516.71 && z < 562.4) || (x > -222 && x <= -202 && z > 530 && z < 557.15)
}
// Tree wells and a bench strip at the west kerb of Lingyun Road
// opposite compound 9, with an unobstructed return into the bridge path.
export const lingyunSquare = [
  [-148.81, 555.21],
  [-148.81, 576.88],
  [-149.31, 578.15],
  [-150.3, 579.25],
  [-152.54, 581.04],
  [-151.72, 583.21],
  [-148.47, 583.84],
  [-138.03, 583.96],
  [-138.15, 555.21],
]
export const lingyunSeats = [560.09, 562.51, 570.56, 572.97].map((z) => [-148.15, z, Math.PI / 2])
export const meadowTrees = [
  [-139.53, 578.03, 0, 6.94, 0.79],

  ...[
    [-220.51, 531.9],
    [-217.86, 536.28],
    [-213.79, 535.95],
    [-219.95, 541.43],
    [-215.91, 540.84],
    [-211.02, 540.46],
    [-207.93, 543.64],
    [-218.94, 546.49],
    [-214.21, 546.74],
    [-210.32, 548.45],
    [-205.84, 549.71],
    [-217.74, 550.88],
    [-214.13, 553.17],
    [-210.1, 554.83],
    [-205.73, 554.85],
    [-216.43, 556.36],
    [-213.16, 560.03],
    [-182.21, 562.38],
    [-186.06, 561.53],
    [-184.53, 567.13],
    [-179.87, 573.5],
    [-174.9, 572.16],
    [-172.49, 566.53],
  ].map(([x, z], i) => [x, z, i % 4 === 1 ? 4 : 0, 5.61 + ((i * 7) % 13) * 0.248, 0.81 + (i % 3) * 0.064]),
  // Small specimens along the north shoulder of the white path.
  ...[
    [-208.54, 587.51],
    [-203.92, 587.63],
    [-175.6, 584.31],
    [-170.87, 583.37],
    [-166.23, 582.42],
    [-161.6, 581.5],
  ].map(([x, z], i) => [x, z, 0, 4.86 + (i % 3) * 0.365, 0.76]),
]
