import source from '../assets/atlas.json' with { type: 'json' }
import { PI, arc, cos, sin, smooth } from './geometry.js'
import { firstPlan, secondPlan, bridgeOutline, atWaterCourt } from './first-plan.js'
import { libraryPlan } from './library-plan.js'
import { gymPlan, swimPlan, sportsApron } from './gym-plan.js'
import { westBuildings, westRoads, inWestAccess, inWeatherLawn, northTrail } from './west-plan.js'
import { paving, clearTrunks, extendPlazas } from './paving.js'
import { serviceSites, hallBays, hallPortal, quay, storage } from './service-plan.js'
import { campusPaths } from './paths.js'
import { yards, yardPads, inYard } from './workyards.js'
import { classes, classroomWater, oldBasin, inClassroomWay, inCourt } from './classroom-plan.js'
import { retailFootprint, toStreet } from './shangyuan-plan.js'
import { researchSites, information, sitePoint, academicDrive, civicCourt } from './research-plan.js'
import { faculties, facultyLinks, ribbon, inFacultyWay, atDoor } from './faculty-plan.js'
import { lakePlan, lakeEntries } from './lakefront-plan.js'
import { inBays, inAisle, aisles } from './parking.js'
import {
  clearNorthBed,
  northDrives,
  phaseFourPlans,
  northRoad,
  courtLinks,
  transportPlan,
  transport,
  thirdGate,
} from './north-courts.js'

// Coordinate corrections live here so the baker, map, picking volumes, shadows and
// street furniture all use the same plan. The imported survey remains unchanged.
export const shape = (x, z, w, d, a = 0) =>
  [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ].map(([s, t]) => [
    x + ((s * w) / 2) * cos(a) + ((t * d) / 2) * sin(a),
    z - ((s * w) / 2) * sin(a) + ((t * d) / 2) * cos(a),
  ])
export function bounds(poly) {
  let xmin = Infinity,
    xmax = -Infinity,
    zmin = Infinity,
    zmax = -Infinity
  for (const [x, z] of poly) {
    xmin = Math.min(x, xmin)
    zmin = Math.min(z, zmin)
    xmax = Math.max(x, xmax)
    zmax = Math.max(z, zmax)
  }
  return { xmin, xmax, zmin, zmax, x: (xmin + xmax) / 2, z: (zmin + zmax) / 2, w: xmax - xmin, d: zmax - zmin }
}

export const athletics = {
  east: [459.6, 194.5],
  west: [-273.7, 367.4],
  radius: 36.5,
  straightHalf: 42.2,
  lane: 1.22,
  lanes: 8,
  runoff: 1.15,
  // The straight on the pool side extends past both tangency points.
  sprint: { start: -68, end: 70 },
  eastSprint: { start: -65, end: 65 },
}
export const trackEdge = athletics.radius + athletics.lane * athletics.lanes + athletics.runoff
// Register the outdoor pool against the west pitch. The two centres
// are about 67 m apart on the overhead image and the MC water section.
export const westPool = {
  x: athletics.west[0] - 67.4,
  z: athletics.west[1] - 0.49,
  w: 33.2,
  d: 59.2,
  basin: 22,
  length: 50,
}
// North apex, on the longitudinal axis. The apron starts 2.30 m beyond
// the outer run-off. The steps and the poles sit farther back on it.
export const westFlag = {
  x: athletics.west[0],
  z: athletics.west[1] - athletics.straightHalf - trackEdge - 6.6,
  width: 13.3,
  depth: 8.6,
}
// A straight edge at the track and a curved edge at the street. The west
// survey includes the deep open gallery outside the sixth teaching block.
export const stands = [-1, 1].map((side) => {
  const west = side < 0,
    half = west ? 65 : 41
  const front = west ? 55 : 53.84,
    pitch = west ? 0.94 : 0.86,
    rise = west ? 0.391 : 0.418
  const rear = (u) => (west ? 97.03 : 72.46) - (west ? 29.45 : 10.76) * (u / half) ** 2
  const wall = (u) => (west ? rear(u) - 9.02 + 5.46 * (u / half) ** 2 : rear(u))
  const samples = west ? 32 : 20
  const curve = (f) =>
    Array.from({ length: samples + 1 }, (_, i) => {
      const u = half * ((2 * i) / samples - 1)
      return [u, f(u)]
    })
  const world = ([u, v]) => [athletics.east[0] + side * v, athletics.east[1] - side * u]
  const outline = [[-half, front], ...curve(rear), [half, front]].map(world)
  return { west, half, front, pitch, rise, rear, wall, curve, outline, yaw: (side * PI) / 2 }
})
export function trackClearance(x, z, [cx, cz]) {
  const u = x - cx,
    v = z - cz
  const oval = Math.hypot(u, Math.max(0, Math.abs(v) - athletics.straightHalf)) - trackEdge
  const east = cx === athletics.east[0] && cz === athletics.east[1]
  const { start, end } = east ? athletics.eastSprint : athletics.sprint
  const dx = Math.max(-(east ? stands[0].front : trackEdge) - u, u + athletics.radius - athletics.runoff)
  const dz = Math.max(start - v, v - end)
  const sprint = Math.hypot(Math.max(0, dx), Math.max(0, dz)) + Math.min(0, Math.max(dx, dz))
  return Math.min(oval, sprint)
}
export function onPlayingField(x, z, margin = 0) {
  if (trackClearance(x, z, athletics.west) <= margin || trackClearance(x, z, athletics.east) <= margin) return true
  return [
    [athletics.east[0] + 50, athletics.east[1], 8, 82],
    [-180.5, 365.5, 71, 95],
    [11.6, 353.9, 76.8, 76],
    [westPool.x, westPool.z, westPool.w, westPool.d],
    [492, -16, 34, 47],
  ].some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + margin && Math.abs(z - cz) < d / 2 + margin)
}

// The cardinal directions are the public entrances on the June 2026 plan.
// Broad central lodges have an open passage. The smaller flat roofs opposite
// them are ancillary rooms, distinct from the six-storey accommodation rows.
const entrances = new Map([
  [69, -90],
  [76, -90],
  [61, -90],
  [146, 180],
  [159, 180],
  [114, 90],
  [98, 90],
  [85, 90],
  [128, -90],
  [107, -90],
  [93, -90],
  [9, 90],
  [171, 90],
  [57, 90],
  [174, 180],
  [166, 52],
])
const annexes = new Set([60, 68, 75, 86, 94, 99, 106, 115, 116, 117, 127, 129, 130, 175])
// Distance from each gatehouse to the existing footway or curb, in metres.
const apron = {
  69: 2.1,
  76: 2.1,
  61: 0.83,
  146: 26.1,
  159: 22.32,
  114: 7.1,
  98: 7.2,
  85: 7.1,
  128: 4.05,
  107: 4.05,
  93: 4.05,
  9: 4.82,
  171: 7.03,
  57: 17.65,
  174: 7.73,
  166: 10.6,
}
// A1–A100 on the June plan, grouped by community. Array positions follow
// the campus numbers, values are the stable IDs of the survey polygons.
const residenceNumbers = [
  [71, 70, 68, 69, 72, 73, 74],
  [80, 81, 75, 76, 77, 78, 79],
  [62, 63, 64, 60, 61, 65, 66, 67],
  [142, 143, 140, 149, 150, 146, 144, 145, 147, 148],
  [151, 156, 141, 157, 158, 159, 152, 153, 154, 155],
  [118, 119, 120, 117, 116, 124, 125, 126, 114, 115, 123, 122, 121],
  [103, 104, 105, 98, 99, 100, 101, 102],
  [82, 84, 83, 85, 86, 87, 88, 89],
  [137, 138, 139, 129, 130, 134, 135, 136, 127, 128, 131, 132, 133],
  [111, 112, 113, 106, 107, 108, 109, 110],
  [90, 91, 92, 94, 93, 95, 96, 97],
].flat()
// Some northern survey polygons contain two adjoining residential units.
// List their labels from west to east. The single-storey gatehouses are
// numbered too. Uncertain associations have no label.
const northUnits = {
  25: [3, 2],
  7: [5, 4],
  9: [6],
  10: [8, 7],
  8: [10, 9],
  171: [11],
  11: [13, 12],
  24: [14],
  46: [15],
  47: [16],
  49: [17],
  48: [18],
  174: [19],
  166: [20],
}

// The stair windows face north on BOTH rows. Read the openings at grade,
// not the orientation of the roof. These are survey IDs in west-east order
// on each court's north row, where the doors interrupt the balcony rail.
const balconyEntries = new Set(
  [
    [74, 73, 72, 79, 78, 77, 67, 66, 65], // courts 1–3
    [148, 147, 145, 144, 155, 154, 153, 152], // 4–5
    [121, 122, 123, 102, 101, 100, 89, 88, 87], // 6–8
    [133, 132, 131, 110, 109, 108, 97, 96, 95], // 9–11
    [10, 11, 59], // 13, 14, 16
  ].flat()
)
// A48–50 and A77–79 have open, level ground-floor passages between
// courtyards. Retain one continuous footprint above the two solid sides.
const throughUnits = new Set([48, 49, 50, 77, 78, 79])
function apartment(b) {
  // The save omits one level on B12/B13. The existing-building label
  // on the 2023 plan and the balcony stack in DJI_0048 both give 12.
  const f = b.id === 11 ? 12 : b.f
  const eaves = b.kind === 'grad' ? f * 3.24 : b.h
  const row = {
    ...b,
    f,
    eaves,
    h: eaves + (b.kind === 'grad' ? 4.12 : 2.55),
    entryNorth: !balconyEntries.has(b.id),
  }
  if (!throughUnits.has(b.number)) return row
  const { x, z, w, d } = bounds(b.geo.flat(2))
  const passage = 2.72
  const groundGeo = [-1, 1].map((s) => [shape(x + (s * (w + passage)) / 4, z, (w - passage) / 2, d)])
  return { ...row, passage, groundGeo }
}
function residence(b) {
  const number = residenceNumbers.indexOf(b.id) + 1
  if (number) b = { ...b, number }
  if (northUnits[b.id]) b = { ...b, northUnits: northUnits[b.id] }
  // B14's surveyed entrance wing sits east of the middle roof section.
  if (b.id === 24) return { ...b, f: 11, h: 41.5, entryNorth: true, entryOffset: 9.5 }
  if (b.id === 25) return { ...b, f: 12, h: 12 * 3.24 + 4.12, entryNorth: true }
  // A25 and A35 connect the southern apartment rows across a clear ground
  // passage. In both MC cross sections the deck is four blocks above grade.
  if (number === 25 || number === 35) {
    const { x, z } = bounds(b.geo[0][0])
    return { ...b, kind: 'link', f: 1, h: 7.42, base: 3.22, geo: [[shape(x, z, 19.64, 11.9)]] }
  }
  const entrance = entrances.get(b.id)
  if (entrance === undefined && !annexes.has(b.id) && b.f === 6 && (b.kind === 'dorm' || b.kind === 'grad'))
    return apartment(b)
  if (entrance === undefined && !annexes.has(b.id)) return b
  const { x, z, w, d } = bounds(b.geo[0][0])
  const lodge = entrance !== undefined
  const rearRoom = { 116: 90, 117: -90, 129: -90, 130: 90 }
  const yaw = ((entrance ?? rearRoom[b.id] ?? 0) * PI) / 180
  const side = Math.abs(yaw) === PI / 2
  const width = side ? d : w
  const depth = side ? w : d
  const gap = lodge ? 3.8 : 0
  // Two closed rooms sharing one roof. The opening must also be open before
  // the detailed collision GLB has been fetched on a phone.
  const geo = lodge
    ? [-1, 1].map((s) => {
        const u = (s * (width + gap)) / 4
        return [shape(x + u * cos(yaw), z - u * sin(yaw), (width - gap) / 2, depth, yaw)]
      })
    : [[shape(x, z, w, d)]]
  return {
    ...b,
    kind: lodge ? 'lodge' : 'annex',
    f: 1,
    h: b.id === 175 ? 6.3 : b.id === 174 || b.id === 166 ? 5.1 : lodge && number ? 4.56 : 4.2,
    geo,
    plan: { x, z, width, depth, yaw, gap, apron: apron[b.id] },
  }
}
export const theatreSite = {
  x: 339.3,
  z: -130.6,
  yaw: PI / 2,
  steps: { count: 9, radius: 37, run: 0.57, rise: 0.14, halfAngle: 0.56 },
}
// Local coordinates use the long axis of the parking bays on the SE
// flank. The narrow strip between rows is planted, not another driveway.
export const theatreLot = [theatreSite.x + 44 * Math.SQRT1_2, theatreSite.z + 64 * Math.SQRT1_2, PI / 4]
export const theatreDrive = smooth([
  [-22, 35.75],
  [-33, 24.75],
  [-49.7, 8.05],
  [-52.6, 1.4],
  [-50, -5.4],
  [-21.7, -34.2],
  [-11, -38.75],
  [0, -40],
  [11, -38.75],
  [21.7, -34.2],
  [50, -5.4],
  [52.6, 1.4],
  [49.7, 8.05],
  [33, 24.75],
  [22, 35.75],
])
// Local +V faces the eastern plaza. The hall has two straight flanks
// between its curved ends. The side roofs each surround a triangular court.
export const theatreHall = (r = 15.35) => [
  ...arc(0, 11.1, r, -PI / 2, PI / 2, 32),
  ...arc(0, -10.3, r, PI / 2, 1.5 * PI, 32),
]
export const theatreWing = (s) => [
  [s * 13.2, 26.6],
  [s * 16.7, 28.9],
  [s * 45.45, 0.52],
  [s * 17.1, -29.3],
  [s * 12.8, -29.3],
  [s * 12.8, -23.1],
  [s * 16.55, -20.8],
  [s * 16.55, 21.3],
  [s * 13.2, 22.7],
]
export const theatreCourt = (s) => [
  [s * 23.15, -6.25],
  [s * 23.95, -6.96],
  [s * 24.87, -6.92],
  [s * 31.53, -0.23],
  [s * 31.53, 0.9],
  [s * 24.87, 7.69],
  [s * 23.95, 7.66],
  [s * 23.15, 6.82],
]
// Use the glass wall at ground level, rather than the wider canopy on
// the survey footprint. The eastern steps stay walkable during streaming.
function theatrePlan() {
  const { x, z, yaw } = theatreSite
  const world = ([u, v]) => [x + u * cos(yaw) + v * sin(yaw), z - u * sin(yaw) + v * cos(yaw)]
  const parts = [
    [theatreHall()],
    [theatreWing(-1), theatreCourt(-1)],
    [theatreWing(1), theatreCourt(1)],
    [shape(0, -26.9, 32.3, 8.86)],
    [[[0, 1], ...arc(0, 1, 31, -0.61, 0.61, 45)]],
  ]
  const heights = [22.18, 13.02, 13.02, 12.33, 12.93]
  return {
    site: theatreSite,
    geo: parts.map((rings) => rings.map((r) => r.map(world))),
    heights,
    h: Math.max(...heights),
  }
}
// The student centre has a curved south lobby set back between two wings,
// and a taller auditorium parallel to the canal.
export const lobby = arc(298.5, 291.8, 15.38, 0.41, -1.11, 12)
export const auditorium = shape(286.1, 257.8, 41.6, 24.7, PI / 4)

// At Hucheng Ring Road, the two short pavilion roofs mark the gate
// line. The old road centrelines split well before this point.
export const gateOne = { x: 408.58, z: -367.95, yaw: (3 * PI) / 4, pavilion: 17.83, w: 10.16, d: 5.86 }
// Stations [distance from the gate, lateral offset, half width] follow
// the splay on either side and join the existing approach at each end.
export const mainDrive = [
  [-52, -1.26, 4.32],
  [-43, -1.48, 7.43],
  [-33, -1.1, 10.72],
  [-26, -0.57, 12.49],
  [-17, -0.38, 13.04],
  [-3, 0, 15.67],
  [3, 0, 16.26],
  [8.4, -0.34, 14.02],
  [16.38, -1.03, 10.96],
  [24.6, -1.56, 7.03],
  [28.97, -1.68, 5.82],
  [39.2, -1.89, 5.42],
  [55.4, -2.16, 3.59],
]
export const driveOutline = (extra = 0) => {
  const edge = (s) => mainDrive.map(([v, u, r]) => [u + s * (r + extra), v])
  return [...edge(-1), ...edge(1).reverse()]
}
// The normal of each gate points out of campus. Gate 4 has a single
// rectangular guard room on the sports hall side of the drive.
export const sideGates = {
  two: { x: -42.68, z: -519.39, yaw: (-152.8 * PI) / 180 },
  three: thirdGate,
  four: { x: 179.62, z: 586.03, yaw: PI / 2 },
  five: { x: 435.32, z: 323.79, yaw: PI / 4 },
}
export const fourthBooth = { u: -9.85, width: 8.78, depth: 5.07, h: 4.47 }
export const sideCrossings = {
  two: { width: 18.17, v: 24.1, length: 5.75 },
  five: { width: 8.14, v: 7.51, length: 5.28 },
}
const crosswalks = Object.entries(sideCrossings).map(([id, { width, v, length }]) => {
  const { yaw } = sideGates[id]
  const [x, z] = sitePoint(sideGates[id], 0, v)
  return { x, z, c: cos(yaw), s: sin(yaw), width, length }
})
export function onSideCrossing(x, z, pad = 0) {
  return crosswalks.some((p) => {
    const dx = x - p.x,
      dz = z - p.z
    return Math.abs(dx * p.c - dz * p.s) < p.width / 2 + pad && Math.abs(dz * p.c + dx * p.s) < p.length / 2 + pad
  })
}
export function besideGate(x, z, pad = 0) {
  return (
    Math.hypot(x - sideGates.two.x, z - sideGates.two.z) < 10.6 + pad ||
    Math.hypot(x - sideGates.four.x, z - sideGates.four.z) < 10.3 + pad ||
    Math.hypot(x - sideGates.five.x, z - sideGates.five.z) < 7.2 + pad
  )
}
// Two adjoining hipped roofs parallel to the northern dormitories.
const powerWings = [shape(-78.61, -479.91, 30.12, 18.58), shape(-52.08, -477.24, 22.94, 13.24)]
const buildings = source.buildings.map((b) => {
  if (serviceSites.has(b.id)) return { ...b, ...serviceSites.get(b.id) }
  if (westBuildings.has(b.id)) return { ...b, ...westBuildings.get(b.id).plan }
  const campusSite = researchSites.get(b.id)
  if (campusSite) return { ...b, ...campusSite.plan }
  const faculty = faculties.get(b.id)
  if (faculty) return { ...b, ...faculty.plan }
  if (b.kind === 'stand' && stands[b.id])
    return { ...b, geo: [[stands[b.id].outline]], h: b.id === 0 ? 20.96 : 13.25 }
  if (b.id === 3) {
    const { u, width, depth, h } = fourthBooth
    const room = shape(...sitePoint(sideGates.four, u, 0), width, depth, sideGates.four.yaw)
    return { ...b, kind: 'gatehouse', h, geo: [[room]] }
  }
  if (b.id === 5) return { ...b, f: 4, h: 20.07 }
  if (b.id === 15) return { ...b, h: 20.38 }
  if (b.id === 18) return { ...b, ...libraryPlan }
  if (classes.has(b.id)) return { ...b, ...classes.get(b.id).plan }
  if (b.id === 58 || b.id === 59)
    return { ...b, f: 11, h: 39.76, entryNorth: !balconyEntries.has(b.id), entries: 2 }
  if (b.id === 26) return { ...b, f: 6, h: 25.12 }
  // 2026 community photos explicitly place B16 and B17 in compound 18.
  // B15 and B18 are the two northern bars on the site plan.
  if (phaseFourPlans.has(b.id))
    return residence({
      ...b,
      name: b.id === 47 || b.id === 49 ? '第18小区' : '第17小区',
      ...phaseFourPlans.get(b.id),
    })
  if (b.id === 166) return residence({ ...b, name: '第18小区', geo: [[shape(-237.15, -243.78, 11.3, 10.75)]] })
  if (b.id === 161) return { ...b, geo: powerWings.map((ring) => [ring]), h: 9.54, heights: [9.54, 8.07] }
  if (b.id === 162) return { ...b, ...transportPlan }
  if (b.id === 163) return { ...b, f: 1, h: 6.28, geo: [[shape(-225.85, 161.15, 12.3, 20.84)]] }
  if (b.id === 12) return { ...b, geo: [[bridgeOutline]], h: 6.42, base: 4.84 }
  if (b.id === 13) return { ...b, ...secondPlan, h: Math.max(...secondPlan.heights) }
  if (b.id === 14) return { ...b, ...firstPlan, h: Math.max(...firstPlan.heights) }
  if (b.id === 22) return { ...b, ...gymPlan }
  if (b.id === 30) return { ...b, ...swimPlan }
  if (b.id === 29) return { ...b, ...lakePlan }
  if (b.kind === 'dining') return { ...b, h: 16.8 }
  if (b.kind === 'union') {
    const [east, ...rest] = b.geo[0][0]
    const body = [east, [305.62, 306.99], ...lobby, [283.58, 298.67], [283.58, 307.31], ...rest]
    return { ...b, geo: [[body], [auditorium]], h: 19.35, heights: [13.96, 19.35] }
  }
  if (b.id === 31) return { ...b, ...theatrePlan() }
  if (b.kind === 'retail') return retailFootprint(b)
  return residence(b)
})
// B11 (compound 14) is present on the campus plan but missing in the OSM snapshot.
buildings.push(residence({ id: 171, name: '第14小区', origin: 0, geo: [[shape(-242.1, -339.2, 22.2, 13.8)]] }))
buildings.push(residence({ id: 174, name: '第17小区', origin: 0, geo: [[shape(-263.3, -292.45, 11.8, 10.4)]] }))
buildings.push(residence({ id: 175, name: '第17小区', origin: 0, geo: [[shape(-308.4, -335.14, 25.64, 12.28)]] }))
// The one-storey hipped roof north of the outdoor pool appears in both
// DJI_0842 and the survey of the MC world. Its use is not labelled.
export const poolHouse = { x: westPool.x, z: westPool.z - westPool.d / 2 - 7.72, w: 32, d: 9.8 }
// The low roof south of the outdoor pool and the striped canopy at
// the landing are separate structures. The former opens to the south.
export const trackAnnex = { x: -331.8, z: 435.58, w: 13.06, d: 20.66, h: 5.65, opening: 8.72 }
{
  const { x, z, w, d, h, opening } = trackAnnex
  const side = (w - opening) / 2
  buildings.push({
    id: 182,
    name: '西体育场西南侧用房',
    kind: 'fieldstore',
    f: 1,
    origin: 0,
    h,
    geo: [[shape(x, z, w, d)]],
    groundGeo: [
      [shape(x, z - 3, w, d - 6)],
      ...[-1, 1].map((s) => [shape(x + (s * (w - side)) / 2, z + d / 2 - 3, side, 6)]),
    ],
  })
}
buildings.push({
  id: 172,
  kind: 'poolhouse',
  name: '西体育场泳池配套用房',
  origin: 0,
  h: 5.9,
  f: 1,
  geo: [[shape(poolHouse.x, poolHouse.z, poolHouse.w, poolHouse.d)]],
})
// Two floors bridge Xuehai Road above the vehicle clearance. Keep this
// polygon independent of the two ground-level lab footprints.
buildings.push({
  id: 173,
  kind: 'link',
  name: '公共实验室',
  origin: 0,
  h: 13.79,
  f: 2,
  base: 5.06,
  geo: [[shape(-49, 265, 17, 18.98)]],
})

for (const { id, from, axis, d, base, h, floors } of facultyLinks) {
  const { name } = buildings.find((b) => b.id === from)
  buildings.push({ id, kind: 'link', name, origin: 0, base, h, f: floors, geo: [[ribbon(axis, d)]] })
}
for (const { building } of yards) buildings.push(building)

// Gate 6 uses a common road frame. U points NE along Shangyuan Road,
// V points out of the campus. The origin is the crossing of the road axes.
export const junction = [593.79, 200.73]
export const toJunction = (x, z) => {
  const dx = x - junction[0],
    dz = z - junction[1]
  return [(dx - dz) * Math.SQRT1_2, (dx + dz) * Math.SQRT1_2]
}
export const fromJunction = (u, v) => [junction[0] + (u + v) * Math.SQRT1_2, junction[1] + (v - u) * Math.SQRT1_2]
export const gateSix = {
  yaw: PI / 4,
  gate: -51.3,
  crossing: -27,
  width: 6,
  curb: 5.1,
  walk: 4.8,
}
// The low L-shaped bus station is visible straight from Gate 6. Only
// adjust that single existing context mass, leaving its footprint intact.
const town = source.town.map((row) => (row[0] === 270513782 ? [row[0], 9.28, 'terminal', ...row.slice(3)] : row))
export const stationBays = [
  [56.7, 44.51],
  [71.3, 48.37],
  [71.3, 52.23],
]
// Project the straight approaches into two tangent kerb returns. Unlike the
// old traffic island these are the outside edges of the two footways.
export function gateCorner(s, inset = 0) {
  const radius = 17
  return arc(gateSix.curb + radius, -24, radius - inset, -PI / 2, 0, 22).map(([u, v]) => [s * u, v])
}
export const junctionRoad = [
  [-35, -7],
  ...gateCorner(-1).reverse(),
  [-gateSix.curb, gateSix.gate - 5],
  [-4.25, -63],
  [4.25, -63],
  [gateSix.curb, gateSix.gate - 5],
  ...gateCorner(1),
  [35, -7],
  [35, 7],
  [23, 7],
  [19, 10],
  [20, 15.4],
  [27, 22],
  [22, 25],
  [15, 19],
  [10, 18.5],
  [5.5, 21.5],
  [4, 27.5],
  [3.6, 32],
  [3.4, 42],
  [-1.5, 42],
  [-9.8, 32],
  [-9.8, 21],
  [-14.8, 15],
  [-21, 10],
  [-27, 7],
  [-35, 7],
]
export function inGateDrive(x, z, buffer = 0) {
  const [u, v] = toJunction(x, z)
  // Keep the vehicle generator's original central and driveway exclusions.
  // The wider crossings are applied to the resulting instances separately.
  return Math.hypot(u, v) < 14.25 + buffer || (Math.abs(u) < 10.15 + buffer && v >= -65 - buffer && v < buffer)
}
export function onGateApproach(x, z, buffer = 0) {
  return Math.hypot(x - junction[0], z - junction[1]) < 30.5 + buffer || inGateDrive(x, z, buffer)
}

const lodges = buildings.filter((b) => b.kind === 'lodge')
// A067 faces Qiuzhi Road. The walk-level panorama puts the lamp on
// the left of the approach and the two tree pits just inside the kerb.
export const courtEight = {
  lodge: lodges.find((b) => b.number === 67),
  pits: [
    [-3.76, 4.91, 9.74],
    [3.85, 4.82, 10.06],
  ],
  lamp: [-2.23, 4.86],
  point(u, v) {
    const p = this.lodge.plan
    return sitePoint(p, u, p.depth / 2 + v)
  },
}
// Clipped central lawns and paved side paths in compounds 3 and 6–11
// are visible in the MC survey. Compound 16 has a pair of narrow beds.
export const gardens = buildings
  .filter((b) => [61, 114, 98, 85, 128, 107, 93, 57].includes(b.id))
  .flatMap((b) => {
    const { x, z, yaw } = b.plan
    if (b.id === 57)
      return [-1, 1].flatMap((s) =>
        [-210.28, -196.21, -180.56].map((u, i) => ({
          x: u,
          z: z + s * 5.45,
          yaw,
          width: 5.43,
          depth: [10.7, 12.26, 13.74][i],
        }))
      )
    const beds =
      b.id === 114 || b.id === 128
        ? [
            [29.1, 7.7, 16.24, 0],
            [29.1, 11.12, 32.75, 622.97 - z],
          ]
        : [[29.1, 7.7, 16.24, 0]]
    return beds.map(([back, width, depth, shift]) => ({
      x: x - back * sin(yaw),
      z: z - back * cos(yaw) + shift,
      yaw,
      width,
      depth,
    }))
  })
// Fit both the name board and unit plaque inside a portrait walking view.
// Across from A4 the opposite fence is only 8.44 m from the lodge.
export const lodgeSetback = (id) => (id === 69 ? 7.79 : 11.8)
export function atLodge(x, z, clearance = 0) {
  return lodges.some(({ id, plan: p }) => {
    const dx = x - p.x,
      dz = z - p.z
    const u = dx * cos(p.yaw) - dz * sin(p.yaw),
      v = dx * sin(p.yaw) + dz * cos(p.yaw)
    return (
      Math.abs(u) < p.gap / 2 + clearance &&
      v > -p.depth / 2 - 2 &&
      v < p.depth / 2 + Math.max(p.apron, lodgeSetback(id) + 0.7)
    )
  })
}

const hallDoors = hallBays.map(hallPortal)
const trees = source.trees
  .filter(([x, z]) => {
    if (inWeatherLawn(x, z)) return false
    if (x > 64.5 && x < 166 && z > 594.8 && z < 669.64 && x + z < 780.18) return false
    if (
      x > 52 &&
      x < 175 &&
      z > 579 &&
      z < 660 &&
      hallDoors.some((p) => Math.abs(p.x - x) < 5.1 && Math.abs(p.z - z) < 9.68)
    )
      return false
    if (Math.abs(x - quay.x) < 24 && Math.abs(z - quay.z) < 24) {
      const dx = x - quay.x,
        dz = z - quay.z
      if (
        Math.abs(dx * cos(quay.yaw) - dz * sin(quay.yaw)) < 19 &&
        Math.abs(dx * sin(quay.yaw) + dz * cos(quay.yaw)) < 15.2
      )
        return false
    }
    if (
      z < -420 &&
      storage.some(([u, v, w, d]) => Math.abs(x - u) < w / 2 + 1.65 && Math.abs(z - v) < d / 2 + 1.6)
    )
      return false
    if (atLodge(x, z, 2.6)) return false
    if (inClassroomWay(x, z)) return false
    if (atWaterCourt(x, z)) return false
    if (x > 470 && x < 660 && z < 160 && z > -27) {
      const u = (x - 595 - z + 61) * Math.SQRT1_2
      const v = (x - 595 + z - 61) * Math.SQRT1_2
      if (u > -58 && u < -49 && v > -24 && v < 51) return false
    }
    if (inFacultyWay(x, z)) return false
    if (inWestAccess(x, z)) return false
    if (
      x > 75 &&
      x < 243 &&
      z > -355 &&
      z < -244 &&
      (atDoor(x, z, lakeEntries) || (x > 149 && x < 165 && z < -259))
    )
      return false
    if (inBays(x, z, 1.41) || inAisle(x, z)) return false
    if (onSideCrossing(x, z, 1.3)) return false
    if (z < -460 && (besideGate(x, z, 1) || (x > -96 && x < -38 && z > -491.5 && z < -468.3))) return false
    if (!clearNorthBed(x, z)) return false
    if (x < -338 && z < -190) {
      const gateU = (x - thirdGate.x + z - thirdGate.z) * Math.SQRT1_2
      const gateV = (z - thirdGate.z - x + thirdGate.x) * Math.SQRT1_2
      if (Math.abs(gateU) < 14.51 && Math.abs(gateV) < 9.92) return false
      const u = (x - transport.x + z - transport.z) * Math.SQRT1_2
      const v = (z - transport.z - x + transport.x) * Math.SQRT1_2
      if (u > -61 && u < 3 && v > -7.6 && v < 47.7) return false
    }
    if (gardens.some((p) => Math.abs(x - p.x) < p.depth / 2 + 5 && Math.abs(z - p.z) < p.width / 2 + 3.35))
      return false
    if (Math.abs(x - 362) < 2 && Math.abs(z - 168) < 2) return false
    if (Math.abs(x - poolHouse.x) < poolHouse.w / 2 + 1 && Math.abs(z - poolHouse.z) < poolHouse.d / 2 + 1)
      return false
    if (x > -360 && x < -322 && z > 397 && z < 453) return false
    if (x > 67 && x < 92 && Math.abs(z - 86.5) < 4.9) return false
    if (Math.abs(x + z - 564) < 7.5 && x > 505 && x < 525) return false
    if (Math.abs(x + z - 689) < 6.2 && x > 554 && x < 582) return false
    if (Math.abs(x + 6.3) < 6 && z > -374.5 && z < -360) return false
    if (Math.abs(x - 298) < 6 && z > 306 && z < 320) return false
    if (x > 97 && x < 125 && z > 145 && z < 161) return false
    if (Math.abs(z + 130.6) < 19 && x > 367 && x < 395) return false
    if (Math.hypot(x - 371, z + 107) < 9) return false
    const [u, v] = toStreet([x, z])
    if (Math.abs(u - 278) < 12 && Math.abs(v + 51) < 13) return false
    return true
  })
  .map((tree) => {
    const [x, z] = tree
    // The trees between the southern dormitories and the paired
    // shelters stand on the inner lawn, north of the return railing.
    if (x > 192 && x < 263 && z > 388.7 && z < 394.9) return [x, tree[2] === 6 ? 387.61 : 386.54, tree[2], tree[3]]
    if (x > -209 && x < -180 && z < -152 && z > -156) return [x, -144.6, tree[2], Math.min(tree[3], 5.9)]
    if (x > 107 && x < 116 && z > -421 && z < -410) return [117.8, -395.3, tree[2], tree[3]]
    if (Math.abs(x - information.x) < 84 && Math.abs(z - information.z) < 84) {
      const u = (x - information.x - z + information.z) * Math.SQRT1_2
      const v = (x - information.x + z - information.z) * Math.SQRT1_2
      if (u >= 48 && u < 66 && Math.abs(v) < 11) {
        const side = v < 0 ? -1 : 1
        return [...sitePoint(information, u + 3.4, side * 11.94), tree[2], Math.min(tree[3], 6.4)]
      }
      if (Math.abs(u) < 50 && v > -12 && v < 12.25) {
        const verge = v < 0 && u < 32 ? -13.73 : 12.98
        return [...sitePoint(information, u, verge), tree[2], Math.min(tree[3], verge > 0 ? 5.5 : 6.6)]
      }
      if (u > 26.4 && u < 52.53 && v >= -46 && v <= -12)
        return [...sitePoint(information, 25.3, v), tree[2], tree[3]]
    }
    if (x > 59 && x < 64 && z > -484 && z < -478) return [x - 1.22, z - 5.6, tree[2], tree[3]]
    if (Math.hypot(x - theatreSite.x, z - theatreSite.z) > 82) return tree
    const dx = x - theatreLot[0],
      dz = z - theatreLot[1]
    const u = (dx - dz) * Math.SQRT1_2,
      v = (dx + dz) * Math.SQRT1_2
    // Relocate the survey's pre-construction trees to the two perimeter
    // verges. Preserve record order so other groves keep their seeded forms.
    if (u > -29 && u < 21 && v > -11.2 && v < 17.8) {
      const back = v > 6.5 || u < -22 || u > 15 ? 20.1 : v < -3.5 ? -17.9 : 0.14
      return [
        x + (back - v) * Math.SQRT1_2,
        z + (back - v) * Math.SQRT1_2,
        tree[2],
        Math.min(tree[3], back === 0.14 ? 4.2 : 6),
      ]
    }
    const a = theatreSite.z - z,
      b = x - theatreSite.x
    if (theatreDrive.some(([u, v]) => Math.hypot(u - a, v - b) < 4.2))
      return [x + b * 0.11, z - a * 0.11, tree[2], tree[3]]
    return tree
  })
// Tree crowns between the pale pitched roof and the pool. Leave the
// path beside the sprint fence and the timber apron unobstructed.
for (const [x, z, h] of [
  [-366.4, 348.1, 5.6],
  [-369.9, 367.4, 6.3],
  [-365.4, 382.2, 6.85],
  [-365.7, 397.81, 5.84],
  [-368.73, 407.34, 7.4],
  [-378.6, 400.42, 4.67],
  [-383.48, 413.42, 6.1],
  [-364.49, 424.84, 6.9],
  [-371.72, 427.17, 5.86],
])
  trees.push([x, z, 0, h])
for (let i = 0; i < 5; i++) {
  trees.push([-352.63 + 6 * i, 401.95 + (i % 2), 0, 6.23 + (i % 3)])
  trees.push([-352.04 + 5.89 * i, 417.43 + 1.24 * (i % 2), 0, 7.41 - (i % 3)])
}
for (const { x, z, yaw, depth } of gardens) {
  trees.push([x, z, 0, depth > 15 ? 5.7 : 4.7])
  for (const s of [-1, 1]) {
    const v = s * depth * 0.31
    trees.push([x + v * sin(yaw), z + v * cos(yaw), 6, 1.35])
  }
}
// Staggered tree belts on the two lawns and the verge behind B19.
for (const [x, z, n, step, height] of [
  [-344, -279, 5, 7.1, 6.2],
  [-340, -264, 3, 7.5, 7.1],
  [-315, -243, 6, 7.9, 6.35],
  [-290, -239, 4, 8.6, 5.3],
  [-276, -274.4, 3, 7.5, 5.8],
  [-282, -299.1, 2, 6.8, 4.6],
  [-340, -333.8, 3, 6.9, 6.4],
  [-228, -261.1, 3, 6.8, 5.6],
]) {
  for (let i = 0; i < n; i++) {
    const u = x + i * step,
      v = z + (i % 2) * 1.62
    if (clearNorthBed(u, v) && !trees.some(([a, b]) => Math.hypot(u - a, v - b) < 3.1))
      trees.push([u, v, i % 3 === 1 ? 4 : 0, height + (i % 3) * 0.34])
  }
}
// North facade of the fieldhouse. Leave the shutter paths and the
// service door open, including the gaps in the low hedge.
for (const x of [71, 78.84, 90.45, 98.8, 107.2, 115.3, 122.6, 128.18, 140.16, 148.04, 154.12, 163.31]) {
  const z = 592.82 + 0.004 * (x - 67)
  if (!trees.some(([u, v]) => Math.hypot(x - u, z - v) < 3.86)) trees.push([x, z, 0, 6.67 + (x % 2) * 0.69])
}
// Trees frame the arched passage. Keep the two paved lines open.
for (let j = -2; j <= 2; j++) trees.push([...inCourt(0, -44.28 + j * 1.45), 3, 1.53 + 0.19 * (j % 2)])
for (const s of [-1, 1]) {
  for (let i = 0; i < 6; i++)
    trees.push([...inCourt(s * (11.51 + 8.17 * i), -42.08 + (i % 2) * 0.83), 0, 5.38 + (i % 3) * 0.46])
  for (let i = 0; i < 5; i++)
    trees.push([...inCourt(s * (37.35 + 3.72 * i), i % 2 ? 1.44 : -1.34), 6, 1.72 + (i % 3) * 0.2])
}
// Two groups frame the opening on the lake end of Suyou. Keep the
// foreground clear between them and the path along the east lawn.
for (const s of [-1, 1]) {
  for (const [x, off, h] of [
    [21.78, 3.54, 2.61],
    [22.71, 5.14, 2.26],
    [21.06, 6.62, 2.95],
    [23.67, 4.26, 1.68],
    [23.08, 2.84, 1.44],
  ])
    trees.push([x, 165.44 + s * off, 3, h])
}
// Short shrubs on the raised median leave a clear view of the inscription.
const medianTrees = []
for (let j = 0; j < 9; j++) {
  const v = -2.96 - 2.63 * j
  medianTrees.push([...sitePoint(gateOne, 0, v), 3, 2.15 + 0.16 * (j % 3)])
  for (const s of [-1, 1]) medianTrees.push([...sitePoint(gateOne, 2.39 * s, v), 6, 1.14 + (j % 2) * 0.27])
}
for (const s of [-1, 1]) {
  for (let i = 0; i < 3; i++) trees.push([...sitePoint(gateOne, s * 17.49, -10.42 - i * 6.76), 0, 7.84 + 0.45 * i])
  for (let i = 0; i < 7; i++) trees.push([...sitePoint(gateOne, s * (19.44 + i * 1.46), 4.02), 3, 1.21])
}
// A deeper belt of trees borders the lawn opposite administration.
for (let i = 0; i < 6; i++) {
  const v = 9.8 + i * 5.86
  trees.push([...sitePoint(gateOne, -21.72 + Math.min(i, 3) * 1.24, v), 0, 8.75 + (i % 3)])
  trees.push([...sitePoint(gateOne, -28.55 + Math.min(i, 3) * 1.16, v - 1.66), 1, 7.52 + (i % 2) * 2.34])
}
// The tree belts flank the gate and trace the two outside bends. Keep the
// trunks behind the paving and leave a clear view through the crossing.
for (const s of [-1, 1]) {
  const row = [
    [18.7, -55, 7.2],
    [18.9, -48, 6.6],
    [15, -41.6, 7.2],
    [13.8, -34.6, 8.1],
    [14.9, -27.1, 7.7],
    [18, -19, 6.6],
    [24.2, -15.5, 7.4],
    [31.6, -15.5, 7.1],
    [25.8, -25.7, 8.8],
    [32.5, -22, 7.2],
  ]
  for (const [u, v, h] of row) trees.push([...fromJunction(s * u, v), 0, h])
  for (let i = 0; i < 11; i++) trees.push([...fromJunction(s * 11.44, -43.3 + i * 1.87), 6, 1.23])
}
// Keep the instrument lawn open. The trees visible from the lake
// cluster beyond its eastern boundary and beside the little roof.
for (const [x, z, h] of [
  [-215.5, 96.9, 5.04],
  [-212.7, 102.5, 6.34],
  [-208.32, 99.19, 4.21],
  [-209.6, 107.5, 5.18],
  [-206.4, 112.39, 4.91],
  [-211.49, 117.15, 5.43],
  [-206.15, 122.05, 4.9],
  [-213.01, 129.4, 4.1],
  [-205.6, 132.13, 4.73],
  [-216.4, 147.16, 5.41],
  [-212.69, 151.45, 6.4],
  [-216.03, 156.69, 5.16],
  [-210.93, 159.71, 6.8],
  [-215.17, 165.46, 6.01],
  [-206.05, 164.63, 5.47],
  [-211.69, 170.76, 4.6],
  [-238.5, 149.43, 5.21],
  [-243.1, 156.04, 5.8],
  [-242.29, 162.24, 6.13],
]) {
  trees.push([x, z, 1, h], [x + 1.89, z - 1.49, 6, h * 0.22])
}
// Tree belts behind the gate and in the triangular space between the
// pedestrian crossing and the bus driveway.
for (const side of [-1, 1]) {
  for (let i = 0; i < 4; i++) {
    const v = -41 + 6.82 * i
    trees.push([...fromJunction(side * (20.89 + (i === 3 ? 6.32 : 0)), v), i % 2, 6.9 + i * 0.59])
  }
}
for (const [u, v] of [
  [30.94, 15.3],
  [38.52, 16.66],
  [46.26, 16.89],
  [48.2, 21.92],
  [41.17, 23.04],
  [34.28, 19.63],
  [11.54, 25.05],
  [12.71, 32.05],
  [9.78, 39.76],
]) {
  trees.push([...fromJunction(u, v), 1, 6.8 + (u % 2)])
}
for (const [u, v, h] of courtEight.pits) trees.push([...courtEight.point(u, v), 0, h, 0.49])
// Bring the east pavement between the boom post and the folded steel
// rail, then around the row of cones outside the main gate.
function gateWalk(id, line) {
  const p = (u, v) => sitePoint(gateOne, u, v)
  if (id === 376414386) return [...line.slice(0, -1), p(11.04, -3.38), p(11.04, 1.31)]
  if (id === 1429654266) return [p(11.04, 1.31), p(10.51, 2.96), p(9.61, 9.18), ...line.slice(1)]
  return line
}
const surveyedRoads = westRoads(source.roads)
  .map(northRoad)
  .filter(Boolean)
  .map(([id, name, type, width, line, ...rest]) => [
    id,
    name,
    type,
    width,
    id === -2077 || id === -2079 ? line.map(academicDrive) : gateWalk(id, line),
    ...rest,
  ])
const roads = campusPaths(surveyedRoads, buildings, bounds, gardens)
roads.push([-1880, '', 'path', 1.46, northTrail, 1])
roads.push(...northDrives)
for (const [i, [width, path]] of courtLinks.entries()) roads.push([-1814 - i, '', 'path', width, path, 1])
const water = classroomWater(source.water)
const surfaces = { ...source.surfaces, ...paving(source, roads, buildings, water) }
// The raised reflecting pools have their own stone bottom. Close the
// corresponding cutouts in the old lawn so the lake cannot show through.
surfaces.grass = surfaces.grass.map(([outer, ...holes]) => [outer, ...holes.filter((r) => !oldBasin(r))])
// Replace the aprons of the temporary site offices with the occupied parcels.
surfaces.plaza = surfaces.plaza.map((polygon) => {
  const b = bounds(polygon[0])
  // Retain the inner promenade but taper the apron as it meets the
  // approach road. The old rectangular ends ran across the lawns.
  const p = polygon[0]
  // Both graduate courtyards have a rectangular lawn at their west
  // end. The old recess nearly reached the B006 lodge at court 13
  // and left little grass at B011. Keep the entrance axis paved.
  if (p.length === 12 && Math.hypot(b.x + 187.78, b.z + 338.47) < 0.1)
    return [p.map(([u, v]) => (Math.abs(u + 193.54) < 0.01 ? [-201.7, v] : [u, v]))]
  if (p.length === 12 && Math.hypot(b.x + 256.97, b.z + 338.65) < 0.1)
    return [p.map(([u, v]) => (Math.abs(u + 274.54) < 0.01 ? [-269.84, v] : [u, v]))]
  if (p.length === 20 && Math.hypot(p[0][0] - 481.87, p[0][1] - 25.92) < 0.17) return [sportsApron]
  const start = sitePoint(gateOne, 17.95, -23.6)
  if (p.length === 21 && Math.hypot(p[3][0] - start[0], p[3][1] - start[1]) < 0.08) {
    const edge = (s) =>
      mainDrive
        .filter(([v]) => v >= -17 && v <= 39.2)
        .map(([v, u, r]) => sitePoint(gateOne, u + s * (r + 2.18), v))
    return [
      [...p.slice(0, 4), ...edge(1), ...edge(-1).reverse(), sitePoint(gateOne, -17.95, -23.6), ...p.slice(11)],
    ]
  }
  if (Math.hypot(b.x + 76.7, b.z + 481.7) < 1)
    return [
      [
        [-98.8, -487.8],
        [-80.8, -496.84],
        [-48.85, -489.91],
        [-35.5, -467.95],
        [-35.5, -463.96],
        [-98.8, -463.96],
      ],
    ]
  if (Math.hypot(b.x + 368.6, b.z + 238.1) < 1)
    return [shape(...sitePoint(transport, -28.8, 20.6), 64.8, 52.9, transport.yaw)]
  if (Math.hypot(b.x + 273.1, b.z + 224.4) < 1) return [shape(-273.1, -212.97, 48.6, 25.4)]
  if (Math.hypot(b.x + 216.6, b.z - 155.45) < 1) return [shape(-225.85, 161.15, 16.8, 24.82)]
  if (Math.hypot(b.x + 335.65, b.z - 224.85) < 1) {
    const outer = polygon[0].slice(2, -2)
    return [[...outer, sitePoint(information, 56, -11.5), sitePoint(information, -3.2, -11.5)]]
  }
  return polygon
})
surfaces.plaza.push(
  ...extendPlazas(surfaces.plaza, yardPads),
  ...aisles.map((p) => [p]),
  // The shared approach to Building 5 is paved across to the nearby
  // parking bays. The north-south path runs within that wider apron.
  [shape(157.65, -326.69, 14.04, 55.6, -0.017)],
  [shape(information.x, information.z, 103.3, 25.41, information.yaw)],
  [shape(-299.7, 120.48, 20.44, 36.8)],
  [shape(197.2, -459.9, 18.2, 73.9, (-2.65 * PI) / 180)],
  [shape(...sitePoint(civicCourt, 26.74, -31.66), 51.35, 32.9, civicCourt.yaw)],
  [shape(...sitePoint(civicCourt, 7.69, -13.62), 8.7, 28.9, civicCourt.yaw)],
  [shape(-144.5, -239.64, 32.97, 26.84, (25 * PI) / 180)],
  [shape(334.8, 193.72, 35.61, 15.52, PI / 4)],
  [shape(411.35, 109.42, 29.4, 7.8, PI / 4)],
  [shape(-8.86, -347.93, 30.78, 16.3, (35 * PI) / 180)],
  [shape(145.6, -415, 62, 15.61)],
  [shape(-308.4, -335.14, 28.9, 16.92)],
  [shape(-222.75, -302.86, 52.9, 9.46)],
  [shape(-263.3, -292.45, 14.1, 14.6)],
  [shape(-237.15, -243.78, 17.51, 23.11, (52 * PI) / 180)]
)
export const atlas = {
  ...source,
  town,
  buildings,
  trees: clearTrunks(
    trees.filter(([x, z]) => !inYard(x, z)),
    roads,
    bounds
  ).concat(medianTrees),
  roads,
  surfaces,
  water,
}
