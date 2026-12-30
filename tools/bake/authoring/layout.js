import { roomPlan } from './court-room-plan.js'
import { courtTree } from './living-courts-plan.js'
import { gateWing, lodgePlot, ranges, graduatePads, graduateTrees } from './graduate-plan.js'
import source from '../assets/atlas.json' with { type: 'json' }
import { atMotto, screenTrees } from './motto-plan.js'
import { PI, arc, cos, sin, smooth, inside } from './geometry.js'
import { shortGallery } from './stand-east-plan.js'
import { teachingGallery } from './stand-plan.js'
import { seatPlan } from './stand-rows.js'
import { splitSeminar, seminarPads, onSeminarCourt, seminarTrees } from './seminar-garden.js'
import { lecturePads, lectureTrees, onLectureCourt } from './lecture-garden.js'
import { firstPlan, secondPlan, bridgeOutline, teachingWalks, atWaterCourt } from './first-plan.js'
import { inNorthLawn, bankTrees } from './jing-lawn-plan.js'
import { cutNorthLawn, northTree } from './jing-lawn.js'
import { alignDormitories } from './dormitory-plan.js'
import { firstDiningPlan, firstPads } from './first-dining-plan.js'
import { secondDiningPlan } from './second-dining-plan.js'
import { thirdPads, thirdPlan, serviceTrees } from './third-dining-plan.js'
import { libraryPlan } from './library-plan.js'
import {
  activityPlan,
  sideGarden,
  centreEdge,
  grovePath,
  toCampus,
  centreTrees,
  atCentre,
} from './activity-plan.js'
import { gymPlan, swimPlan, sportsApron } from './gym-plan.js'
import { westBuildings, westRoads, lifeTrees, westPads, inWestAccess, practiceOutbuildings } from './west-plan.js'
import { suCanopies, suPads, suTrees } from './suyou-plan.js'
import { onPromenade, promenadeTrees } from './avenue-plan.js'
import {
  labAxis,
  linkHalf,
  linkTop,
  soffit,
  labOutline,
  labCanopies,
  labPads,
  labTrees,
  inLabYard,
} from './public-lab-plan.js'
import { oldPracticeApron, practicePads, practiceClearance, practiceTrees } from './practice-plan.js'
import { inWeatherLawn, northTrail, stationPlan, stationPads, stationRoad, stationTrees } from './weather-plan.js'
import { joinApron, pavementReturns } from './apron-edges.js'
import { foodTrees } from './food-plan.js'
import { engineeringTrees } from './engineering-plan.js'
import { paving, clearTrunks, extendPlazas } from './paving.js'
import { mingShore } from './ming-levels.js'
import { mingTrees } from './ming-garden.js'
import { mingPaths, inBank } from './ming-plan.js'
import { inBay, bayTrees, bayApron } from './ming-bay-plan.js'
import { byYuan, yuanShore, yuanTree, yuanTrees } from './yuan-plan.js'
import { streetPlan } from './street-plan.js'
import { vergePoint, clearedVerge, tennisWells } from './verges.js'
import { westTrackTrees, westApron, trackOpening } from './west-track-plan.js'
import {
  lakeLink,
  linkWidth,
  archiveWalk,
  archiveWidth,
  libraryApron,
  libraryTrees,
  stairOpenings,
  flagPaths,
} from './plaza-plan.js'
import { pierApproach, gardenWalks, shoreline } from './jing-plan.js'
import { parkWater, weirCut, oldParkWater, parkTrees, hutAccess, inParkClearing } from './park-plan.js'
import { terraceHeight } from '../../../src/engine/navigation/terrace.js'
import {
  launchCourt,
  roundQuay,
  quayTrees,
  lingyunSquare,
  openMeadow,
  meadowTree,
  meadowTrees,
} from './quay-plan.js'
import {
  serviceSites,
  hallTrees,
  hallBays,
  hallPortal,
  quay,
  storage,
  westServices,
  parcelAprons,
  storageYard,
} from './service-plan.js'
import { fourteen, fourteenOpening, fourteenPads, fourteenTrees } from './fourteen-plan.js'
import { twinPlan, twelvePads, twelveTrees } from './twelve-plan.js'
import { trainingPlan, trainingApron, trainingTrees } from './training-plan.js'
import { waterRoad, waterCarPark } from './aquaculture-a-plan.js'
import { tenthOpenings, nearDescent } from './tenth-plan.js'
import { inLivingBay } from './residence-bays-plan.js'
import { campusPaths } from './paths.js'
import { bridgeLandings, bridgeTable, onRoadSpan } from './bridge-plan.js'
import { yards, yardPads, inYard } from './workyards.js'
import {
  classes,
  classroomWater,
  oldBasin,
  inClassroomWay,
  inCourt,
  splitClassrooms,
  classroomPads,
  classroomTrees,
} from './classroom-plan.js'
import { streetTrees } from './shangyuan-walk.js'
import { retailFootprint, toStreet } from './shangyuan-plan.js'
import { researchSites, atOcean, information, sitePoint, eastPlots, flowerPlot } from './research-plan.js'
import { civicLoop, officeOpening, officePads, officeTrees, inCivicYard } from './administration-plan.js'
import { oceanDrives, oceanAprons, southAnnex, islandPlants, southTrees } from './ocean-court-plan.js'
import { humanitiesAprons, humanitiesOpening, humanitiesTrees, rearPads } from './humanities-plan.js'
import { oceanOpening } from './ocean-descent.js'
import { biologyAprons, aquaticTrees } from './aquatic-plan.js'
import { garageOpening, informationPads, informationTrees } from './information-plan.js'
import {
  faculties,
  facultyLinks,
  facultyCourts,
  avenueGroves,
  courtTrees,
  ribbon,
  inFacultyWay,
  atDoor,
} from './faculty-plan.js'
import { marineApron, marineTrees } from './marine-plan.js'
import { fiveDrive } from './five-parking.js'
import { lakePlan, lakeDoors, lakePads, inFiveLawn, fiveTrees } from './lakefront-plan.js'
import {
  atBend,
  atTurnPad,
  bendDrive,
  bendPads,
  atSouth,
  southLoop,
  southForecourt,
  southCut,
  bySouthBend,
  sixthReturn,
} from './track-bend-plan.js'
import { atSixth, sixthParking, inSixthCourt, sixthTrees } from './sixth-court-plan.js'
import { inBays, inAisle, aisles, trackApron } from './parking.js'
import {
  clearNorthBed,
  northDrives,
  phaseFourPlans,
  northRoad,
  courtLinks,
  transportPlan,
  transport,
  thirdGate,
  secondBooths,
  frontageRow,
  nearFrontage,
  stationClearance,
  atShuihua,
  shuihua,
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
  eastSprint: { start: -65, end: 65, lanes: 10 },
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
// The concrete steps face the tangent to the north bend. Only the
// bottom step reaches the rubber. The pole line sits on the rear half.
export const eastFlag = {
  x: athletics.east[0],
  z: athletics.east[1] - athletics.straightHalf - trackEdge - 4.23,
  width: 6.38,
  depth: 3.72,
  poles: -0.97,
}
// A straight edge at the track and a curved edge at the street. The west
// survey includes the deep open gallery outside the sixth teaching block.
export const stands = [-1, 1].map((side) => {
  const west = side < 0,
    half = west ? 65 : 41
  const front = west ? 55 : 53.84,
    pitch = west ? 0.9025 : 0.763,
    rise = west ? 0.4 : 0.402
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
  const plan = { west, half, front, pitch, rise, rear, wall, curve, outline, world, yaw: (side * PI) / 2 }
  return { ...plan, seating: seatPlan(plan) }
})
export const sixthGallery = teachingGallery(stands[0])
export const eastGallery = shortGallery(stands[1])
export const dryOpenings = [
  ...stairOpenings,
  sixthGallery.opening,
  trackOpening,
  fourteenOpening,
  ...tenthOpenings,
  garageOpening,
  oceanOpening,
  humanitiesOpening,
  officeOpening,
]
const standWalk = stands[0].curve((u) => stands[0].wall(u) - 0.26).map(stands[0].world)
const sixthApron = [
  ...standWalk,
  [378.55, 256.88],
  [369.43, 248.24],
  [362.65, 239.35],
  [357.89, 228.55],
  [355.44, 219.47],
  atSixth(-0.22, 30.26),
  atSixth(1.79, 27.98),
  atSixth(5, 22.53),
  atSixth(17.01, 10.81),
  atSixth(26.35, 4.55),
  [357.47, 162.28],
  [361.6, 152.91],
  [369.17, 140.96],
  [380.27, 128.75],
]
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
    [59], // 16
  ].flat()
)
// A48–50 and A77–79 have open, level ground-floor passages between
// courtyards. Retain one continuous footprint above the two solid sides.
const throughUnits = new Set([48, 49, 50, 77, 78, 79])
function apartment(b) {
  const row = { ...b, eaves: b.h, entryNorth: !balconyEntries.has(b.id) }
  return throughUnits.has(b.number) ? { ...row, passage: 2.72 } : row
}
export const unitThresholdWidth = 4.12
function residence(b) {
  const number = residenceNumbers.indexOf(b.id) + 1
  if (number) b = { ...b, number }
  if (northUnits[b.id]) b = { ...b, northUnits: northUnits[b.id] }
  // B14's surveyed entrance wing sits east of the middle roof section.
  if (b.id === 24)
    return { ...b, f: 11, h: 41.5, entryNorth: true, entryOffset: fourteen.offset, lobbyRise: fourteen.rise }
  if (b.id === 25) return { ...b, ...twinPlan }
  if (ranges.has(b.id)) return { ...b, ...ranges.get(b.id).plan }
  if (b.id === 9) b = { ...b, geo: lodgePlot(b.id) }
  // A25 and A35 connect the southern apartment rows across a clear ground
  // passage. In both MC cross sections the deck is four blocks above grade.
  if (number === 25 || number === 35) {
    const { x, z } = bounds(b.geo[0][0])
    // Keep the gate axis fixed. The western end walls sit at 118.36
    // and 118.58. Seat the slab on both walls including their slight skew.
    return { ...b, kind: 'link', f: 1, h: 7.42, base: 3.22, geo: [[shape(x, z, 20.16, 11.9)]] }
  }
  const entrance = entrances.get(b.id)
  if (entrance === undefined && !annexes.has(b.id) && b.f === 6 && b.kind === 'dorm') return apartment(b)
  if (entrance === undefined && !annexes.has(b.id)) return b
  const { x, z, w, d } = bounds(b.geo[0][0])
  const lodge = entrance !== undefined
  const rearRoom = { 116: 90, 117: -90, 129: -90, 130: 90 }
  const yaw = ((entrance ?? rearRoom[b.id] ?? 0) * PI) / 180
  const side = Math.abs(yaw) === PI / 2
  const width = side ? d : w
  const depth = side ? w : d
  const gap = lodge ? 3.8 : 0
  const room = roomPlan(number, width, depth)
  // Two closed rooms sharing one roof. The opening must also be open before
  // the detailed collision GLB has been fetched on a phone.
  const geo = lodge
    ? [-1, 1].map((s) => {
        const u = (s * (width + gap)) / 4
        return [shape(x + u * cos(yaw), z - u * sin(yaw), (width - gap) / 2, depth, yaw)]
      })
    : room?.side
      ? [[room.outline.map(([u, v]) => [x + u, z + v])]]
      : [[shape(x, z, w, d)]]
  return {
    ...b,
    kind: lodge ? 'lodge' : 'annex',
    f: 1,
    h:
      b.id === 9 || b.id === 171
        ? gateWing.height
        : b.id === 175
          ? 6.3
          : b.id === 174 || b.id === 166
            ? 5.1
            : lodge && number
              ? 4.56
              : 4.2,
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
// The survey put the road on the outer corners of the parking bays.
// Use the same bends in the street layer and the theatre foreground.
export const lotDrive = smooth(
  [
    [-22, -12.8],
    [-24.6, -10],
    [-24.6, 5],
    [-22.5, 9.56],
    [-17, 9.91],
    [10, 9.91],
    [16.7, 8],
    [19.2, 3],
    [19.2, -10.9],
    [17.89, -12.41],
  ],
  false,
  4
)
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
// The two narrow walks on the north side and the wider approach from
// the car park line up with specific openings between the stone fins.
// Resolve the actual normal of the wing once for the facade and paving.
export const theatreDoors = [-1, 1].flatMap((s) => {
  const [, a, b] = theatreWing(s)
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const yaw = Math.atan2(-s * dz, s * dx)
  return (s > 0 ? [3, 12] : [3]).map((i) => {
    const t = (i + 0.5) / 16
    return { s, i, x: a[0] + t * dx, z: a[1] + t * dz, yaw }
  })
})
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
  five: { x: 435.32, z: 323.79, yaw: PI / 4, closed: true },
}
export function alongGate({ x, z, yaw }, a, b) {
  return (a - x) * sin(yaw) + (b - z) * cos(yaw)
}
// Align the cantilevered roof with the three bays in the school wall.
export const fourthWall = { u: 4.48, end: 15.48 }
export const fourthBooth = { u: -9.85, width: 8.78, depth: 5.07, h: 4.47 }
export const sideCrossings = {
  two: { width: 18.17, v: 24.1, length: 5.75 },
  five: { width: 8.14, v: 7.51, length: 5.28 },
}
// The second zebra beyond the round shopfront crosses Shangyuan Road,
// northeast of the small one on the forecourt. In both cases width is
// measured across the stripes and length follows each individual bar.
export const shangyuanZebra = { u: 12.12, v: 24.91, width: 13.12, length: 6.18, angle: PI / 2 }
// The two wide carriageways of Ganlan Road have separate crosswalks
// on either side of the opening in the central reserve.
export const ganlanWalks = [-26.42, 23.84].map((u) => ({
  u,
  near: 31.8 + u * (u < 0 ? 0.051 : 0.012),
  far: 65.37 + u * 0.0205,
}))
export const ganlanBars = [
  ...ganlanWalks.flatMap(({ u, near, far }) =>
    [near, far].map((v) => ({ u, v, width: 12.11, length: 5.71, angle: PI / 2 }))
  ),
  { u: 2.51, v: 73.47, width: 20.91, length: 4.77 },
]
export const ganlanOpening = [
  [-19.42, 36.03],
  [19.39, 36.03],
  [19.39, 38.39],
  [16.27, 38.73],
  [15.06, 39.71],
  [14.57, 41.27],
  [14.94, 55.98],
  [15.49, 58.19],
  [16.78, 59.41],
  [19.53, 59.82],
  [19.62, 61.49],
  [-19.4, 61.25],
  [-19.4, 58.84],
  [-16.96, 58.37],
  [-15.7, 57.43],
  [-15.27, 55.62],
  [-15.49, 39.92],
  [-16.07, 38.41],
  [-17.48, 37.29],
  [-19.42, 37.12],
]
const crosswalks = [
  ...Object.entries(sideCrossings),
  ['five', shangyuanZebra],
  ...ganlanBars.map((bar) => ['two', bar]),
].map(([id, { u = 0, width, v, length, angle = 0 }]) => {
  const yaw = sideGates[id].yaw + angle
  const [x, z] = sitePoint(sideGates[id], u, v)
  return { x, z, c: cos(yaw), s: sin(yaw), width, length }
})
export function onSideCrossing(x, z, pad = 0) {
  return crosswalks.some((p) => {
    const dx = x - p.x,
      dz = z - p.z
    return Math.abs(dx * p.c - dz * p.s) < p.width / 2 + pad && Math.abs(dz * p.c + dx * p.s) < p.length / 2 + pad
  })
}
// This space is outside the closed gate. Keep the turning apron and
// the walk to the public crossing free even after shortening the road.
export function onFifthApron(x, z, pad = 0) {
  const { x: cx, z: cz } = sideGates.five
  const u = (x - cx - z + cz) * Math.SQRT1_2
  const v = alongGate(sideGates.five, x, z)
  return v > 0 && v < 18.52 + pad && u > -6.21 - pad && u < (v < 12 ? 6.1 : 15.22) + pad
}
function inNorthEntrance(x, z, pad) {
  const gate = sideGates.two
  const v = alongGate(gate, x, z)
  if (v < -8.76 - pad || v > 76.11 + pad) return false
  const u = (x - gate.x) * cos(gate.yaw) - (z - gate.z) * sin(gate.yaw)
  if (v > 17.23) return u > -29.78 - pad && u < 27.25 + pad
  if (Math.abs(u) < 7.68 + pad) return true
  return v <= 5.97 + pad && secondBooths.some(([a, w]) => Math.abs(u - a) <= w / 2 + pad)
}
export function besideGate(x, z, pad = 0) {
  return (
    inNorthEntrance(x, z, pad) ||
    Math.hypot(x - sideGates.four.x, z - sideGates.four.z) < 10.3 + pad ||
    Math.hypot(x - sideGates.five.x, z - sideGates.five.z) < 7.2 + pad
  )
}
// Two adjoining hipped roofs parallel to the northern dormitories.
// One tall storey behind two rows of fenestration. The inside
// finished floor is 1.2 m above its apron, the eaves 7.8 m above that.
const powerWings = [shape(-80.11, -479.62, 30.2, 18), shape(-52.075, -476.96, 25.87, 12.68)]
const buildings = source.buildings.map((b) => {
  if (serviceSites.has(b.id)) return { ...b, ...serviceSites.get(b.id) }
  if (westBuildings.has(b.id)) return { ...b, ...westBuildings.get(b.id).plan }
  const campusSite = researchSites.get(b.id)
  if (campusSite) return { ...b, ...campusSite.plan }
  const faculty = faculties.get(b.id)
  if (faculty) return { ...b, ...faculty.plan }
  if (b.kind === 'stand' && stands[b.id])
    return {
      ...b,
      geo: [[stands[b.id].outline]],
      h: b.id === 0 ? 20.96 : 13.25,
      groundGeo: b.id === 0 ? sixthGallery.groundGeo : eastGallery.groundGeo,
      walkways: [...stands[b.id].seating.walkways, ...(b.id === 0 ? sixthGallery : eastGallery).walkways],
    }
  if (b.id === 3) {
    const { u, width, depth, h } = fourthBooth
    const room = shape(...sitePoint(sideGates.four, u, 0), width, depth, sideGates.four.yaw)
    return { ...b, kind: 'gatehouse', h, geo: [[room]] }
  }
  if (b.id === 5) return { ...b, f: 4, h: 20.07, canopies: suCanopies }
  if (b.id === 15) return { ...b, h: 20.38, geo: labOutline, canopies: labCanopies }
  if (b.id === 18) return { ...b, ...libraryPlan }
  if (classes.has(b.id)) return { ...b, ...classes.get(b.id).plan }
  if (b.id === 58 || b.id === 59)
    return { ...b, f: 11, h: 39.76, entryNorth: !balconyEntries.has(b.id), entries: 2 }
  if (b.id === 26) return { ...b, ...trainingPlan }
  // 2026 community photos explicitly place B16 and B17 in compound 18.
  // B15 and B18 are the two northern bars on the site plan.
  if (phaseFourPlans.has(b.id))
    return residence({
      ...b,
      name: b.id === 47 || b.id === 49 ? '第18小区' : '第17小区',
      ...phaseFourPlans.get(b.id),
    })
  if (b.id === 166) return residence({ ...b, name: '第18小区', geo: [[shape(-237.15, -243.78, 11.3, 10.75)]] })
  if (b.id === 161) return { ...b, geo: powerWings.map((ring) => [ring]), f: 1, h: 11, heights: [11, 10.467] }
  if (b.id === 162) return { ...b, ...transportPlan }
  if (b.id === 163) return { ...b, ...stationPlan }
  if (b.id === 12) return { ...b, geo: [[bridgeOutline]], h: 6.42, base: 4.84, walkways: teachingWalks }
  if (b.id === 13) return { ...b, ...secondPlan, h: Math.max(...secondPlan.heights) }
  if (b.id === 14) return { ...b, ...firstPlan, h: Math.max(...firstPlan.heights) }
  if (b.id === 22) return { ...b, ...gymPlan }
  if (b.id === 30) return { ...b, ...swimPlan }
  if (b.id === 29) return { ...b, ...lakePlan, f: 4 }
  if (b.id === 4) return { ...b, ...thirdPlan }
  if (b.id === 16) return { ...b, ...secondDiningPlan }
  if (b.id === 17) return { ...b, ...firstDiningPlan }
  if (b.kind === 'dining') return { ...b, h: 16.8 }
  if (b.kind === 'union') return { ...b, ...activityPlan }
  if (b.id === 31) return { ...b, ...theatrePlan() }
  if (b.kind === 'retail') return retailFootprint(b)
  return residence(b)
})
export const dormPlans = alignDormitories(buildings)
// B11 (compound 14) is present on the campus plan but missing in the OSM snapshot.
buildings.push(residence({ id: 171, name: '第14小区', origin: 0, geo: lodgePlot(171) }))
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
buildings.push(southAnnex)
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
  h: linkTop,
  f: 2,
  base: soffit,
  geo: [[shape(labAxis, 265, 2 * linkHalf, 19)]],
})

for (const { id, from, axis, d, base, h, floors, outline } of facultyLinks) {
  const { name } = buildings.find((b) => b.id === from)
  buildings.push({ id, kind: 'link', name, origin: 0, base, h, f: floors, geo: [[outline ?? ribbon(axis, d)]] })
}
for (const { building } of yards) buildings.push(building)
buildings.push(...westServices, ...practiceOutbuildings)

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
export const atSixthGate = (u, v) => fromJunction(u, gateSix.gate + v)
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
          width: 4.92,
          depth: [10.7, 12.26, 13.74][i],
        }))
      )
    const court = b.id !== 61
    const beds =
      b.id === 114 || b.id === 128
        ? [
            [29.1, 9.534, 17.892, 0],
            [29.1, 11.786, 32.75, 622.97 - z],
          ]
        : [[29.1, court ? 9.534 : 7.7, court ? 17.892 : 16.24, 0]]
    return beds.map(([back, width, depth, shift]) => ({
      court,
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
export function atLodge(x, z, clearance = 0, endMargin = 0) {
  return lodges.some(({ id, plan: p }) => {
    const dx = x - p.x,
      dz = z - p.z
    const u = dx * cos(p.yaw) - dz * sin(p.yaw),
      v = dx * sin(p.yaw) + dz * cos(p.yaw)
    return (
      Math.abs(u) < p.gap / 2 + clearance &&
      v > -p.depth / 2 - 2 &&
      v < p.depth / 2 + Math.max(p.apron, lodgeSetback(id) + 0.7) + endMargin
    )
  })
}

const scienceAprons = [...biologyAprons, ...informationPads]
const researchAprons = [...oceanAprons, ...humanitiesAprons, ...rearPads, ...scienceAprons]
const hallDoors = hallBays.map(hallPortal)
const trees = source.trees
  .map(courtTree)
  .filter(Boolean)
  .filter(([x, z]) => {
    // The trees at the ends of the residential cycle parks remain.
    // The old automatic rows ran straight across the racks.
    if (inLivingBay(x, z) || nearDescent(x, z)) return false
    // The roof beside Qiuzhi Road replaced three verge trees. The
    // two larger trees by the canteen remain in their street wells.
    if (x > 66.3 && x < 71.08 && z > 478.4 && z < 496.53) return false
    if (x > 168.43 && x < 176.12 && z > 374.93 && z < 391.47) return false
    if (nearFrontage(x, z) || stationClearance(x, z, 0.58)) return false
    if (Math.hypot(x - launchCourt.x, z - launchCourt.z) < launchCourt.r + 0.83) return false
    // No tree growing through the hedge that divides the two ramps.
    if (terraceHeight(x, z) === null) return false
    if (inBank(x, z) || byYuan(x, z) || inBay(x, z) || inNorthLawn(x, z)) return false
    // The paved aisle either side of the history hall is uninterrupted.
    if (x > -56.4 && x < -39.2 && z > -65 && z < 73.04) return false
    if (onRoadSpan(x, z) || inWeatherLawn(x, z) || inParkClearing(x, z) || openMeadow(x, z)) return false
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
      (inside([x, z], storageYard) ||
        storage.some(([u, v, w, d]) => Math.abs(x - u) < w / 2 + 1.65 && Math.abs(z - v) < d / 2 + 1.6))
    )
      return false
    if (x < -198 && z < -378 && z > -415 && parcelAprons.some((p) => inside([x, z], p))) return false
    // The two-storey bay looks out across open grass to Ming Lake.
    if (x > -24 && x < 11 && z > 135 && z < 155.62) return false
    // The walk along Suyou is continuous to the lab. The old survey
    // placed a few shrubs and trunks down its centre and on the return.
    if (x >= 41.9 && x <= 47.24 && z >= 136.07 && z <= 287.85) return false
    // Avoid duplicating the measured southern row of Haixing Square.
    if (x > 70 && x < 175 && z > 428.5 && z < 434.55) return false
    if (atLodge(x, z, 2.6)) return false
    if (inClassroomWay(x, z)) return false
    if (atWaterCourt(x, z)) return false
    if (x > 64 && x < 102 && x + z < 89 && x + z > 70) return false
    if (x > 470 && x < 660 && z < 160 && z > -27) {
      const u = (x - 595 - z + 61) * Math.SQRT1_2
      const v = (x - 595 + z - 61) * Math.SQRT1_2
      if (u > -58 && u < -49 && v > -24 && v < 51) return false
    }
    if (inFacultyWay(x, z) || clearedVerge(x, z)) return false
    if (x > -211 && x < -178 && z > -156 && z < -131) return false
    if ((x === -164 && z === -106.5) || (x === -190.9 && z === -85.4)) return false
    if (x > 165 && x < 171 && z > -269 && z < -264) return false
    if (z < -324) {
      if (inside([x, z], eastPlots) || inside([x, z], flowerPlot)) return false
      if (researchAprons.some((p) => inside([x, z], p))) return false
      if (x > 108 && x < 181 && z < -420 && z > -463) return false
    }
    if (
      x > 75 &&
      x < 253 &&
      z > -369 &&
      z < -244 &&
      (inFiveLawn(x, z) ||
        atDoor(x, z, lakeDoors) ||
        lakePads.some((r) => inside([x, z], r)) ||
        fiveDrive.some((p) => inside([x, z], p)) ||
        (x > 149 && x < 165 && z < -259))
    )
      return false
    const [tx, tz] = vergePoint(x, z) ?? [x, z]
    if (inSixthCourt(tx, tz) || atTurnPad(tx, tz) || bySouthBend(tx, tz)) return false
    // Trees at the side of a parallel bay are behind the kerb.
    // Keep a wider clearance beyond the ends of head-in bays.
    if (inWestAccess(tx, tz) || practiceClearance(tx, tz) || inBays(tx, tz, 1.41, 0.59) || inAisle(tx, tz))
      return false
    if (onSideCrossing(x, z, 1.3)) return false
    if (z < -460 && (besideGate(x, z, 1) || (x > -96 && x < -38 && z > -491.5 && z < -463.94))) return false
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
    // The paved approaches include the new open west court and the
    // red path to the crossing. Shift the tree beside the east door below.
    if (
      x > -60 &&
      x < 38 &&
      z > -460 &&
      z < -319 &&
      !(x === 14.4 && z === -393.4) &&
      thirdPads.some((p) => inside([x, z], p))
    )
      return false
    if (x > 25 && x < 31 && z > -364 && z < -357) return false
    if (x > -137 && x < -78 && z > -461 && z < -452) return false
    if (x > -75 && x < -60 && z > -448 && z < -426) return false
    if (x > -72 && x < -61 && z > -415 && z < -398) return false
    if (x > -196 && x < -134 && z > -421 && z < -377) return false
    // B001 has two rows of young trees tight to the drives.
    if (x > -134 && x < -65 && z > -412 && z < -377) return false
    if (Math.abs(x - 298) < 6 && z > 306 && z < 320) return false
    if (x > 97 && x < 125 && z > 145 && z < 161) return false
    // The older points include trees on the theatre steps, and two
    // overlapping rows on the former construction site. Retain only the
    // outer row between the information building and the track road.
    const east = x - theatreSite.x,
      north = theatreSite.z - z
    if (east > 27 && east < 70 && Math.abs(north) < 32) return false
    if (Math.abs(x - information.x) < 84 && Math.abs(z - information.z) < 84) {
      const u = (x - information.x - z + information.z) * Math.SQRT1_2
      const v = (x - information.x + z - information.z) * Math.SQRT1_2
      if (Math.abs(u) < 50 && v > -12 && v < 12.81) return false
      if (u > -3.2 && u < 64 && v >= -45 && v <= -12) return false
      if (scienceAprons.some((p) => inside([x, z], p))) return false
    }
    if (Math.hypot(x - 371, z + 107) < 9) return false
    const [u, v] = toStreet([x, z])
    if (Math.abs(u - 278) < 12 && Math.abs(v + 51) < 13) return false
    return true
  })
  .map((tree) => {
    const [x, z] = tree
    const verge = vergePoint(x, z)
    if (verge) return [...verge, ...tree.slice(2)]
    // Clear the path in the eastern wedge. Preserve the original
    // height and type within the planted area on either side.
    if (x === 371.8 && z === 287.1) return [...atCentre(-43.94, 26.22), ...tree.slice(2), 0.673]
    if (x === 367.1 && z === 283.5) return [...atCentre(-38.48, 32.87), ...tree.slice(2), 0.68]
    if (x === 369.2 && z === 283.7) return [...atCentre(-34.91, 30.69), ...tree.slice(2)]
    if (x === 374.8 && z === 284) return [...atCentre(-41.72, 36.12), ...tree.slice(2)]
    // The western half of the activity-centre side stair opens
    // straight onto the street. Keep the trees beside the approach.
    if (x === 325.9 && z === 316.3) return [322.17, 316.11, tree[2], tree[3], 0.79]
    if (x === 324.4 && z === 314) return [320.69, 314.57, ...tree.slice(2)]
    if (x === 329.7 && z === 314.8) return [337.63, 315.08, ...tree.slice(2)]
    // The trees between the southern dormitories and the paired
    // shelters stand on the inner lawn, north of the return railing.
    if (x > 192 && x < 263 && z > 388.7 && z < 394.9) {
      if (tree[2] === 6) return [x, 387.61, tree[2], tree[3]]
      return [x, 386.93, tree[2], tree[3], Math.min(0.79, 4.92 / tree[3])]
    }
    // Keep the trunk at the centre of the existing well, with space
    // for the windows directly above the entry to the ninth court.
    if (x === -125.8 && z === 608.7) return [x, z, tree[2], tree[3], 0.8]
    // The row below the IT windows stands on a narrow diagonal verge.
    // Keep the tree height but fit the crowns between the road and wall.
    if (x > -324 && x < -258 && Math.abs(x + z + 42) < 1.24) {
      const u = (x - information.x - z + information.z) * Math.SQRT1_2
      if (Math.abs(u) < 25.4)
        return [...sitePoint(information, u, 13.54), tree[2], tree[3], Math.min(0.73, 4.64 / tree[3])]
      return [x, z, tree[2], tree[3], Math.min(0.8, 5.62 / tree[3])]
    }
    if (x === 14.4 && z === -393.4) return [12.62, -396.48, ...tree.slice(2)]
    if (x === 288.2 && z === -380.3) return [287.92, -380.12, tree[2], 6.64, 0.54]

    if (x > 107 && x < 116 && z > -421 && z < -410) return [117.8, -395.3, tree[2], tree[3]]
    if (Math.abs(x - information.x) < 84 && Math.abs(z - information.z) < 84) {
      const u = (x - information.x - z + information.z) * Math.SQRT1_2
      const v = (x - information.x + z - information.z) * Math.SQRT1_2
      if (u >= 48 && u < 66 && Math.abs(v) < 11) {
        const side = v < 0 ? -1 : 1
        return [...sitePoint(information, u + 3.4, side * 11.94), tree[2], Math.min(tree[3], 6.4)]
      }
    }
    if (x > 59 && x < 64 && z > -484 && z < -478) return [x - 1.22, z - 5.6, tree[2], tree[3]]
    if (Math.hypot(x - theatreSite.x, z - theatreSite.z) > 82) return tree
    const dx = x - theatreLot[0],
      dz = z - theatreLot[1]
    const u = (dx - dz) * Math.SQRT1_2,
      v = (dx + dz) * Math.SQRT1_2
    // The line against the wing is a low bed interrupted by the entrance
    // walk. Mature crowns belong on the far side and in the middle strip.
    if (u > -29 && u < 21 && v > -11.2 && v < 17.8) {
      const outer = v > 6.5 || u < -22 || u > 15
      if (!outer && v < -3.5) return null
      const back = outer ? 20.1 : 0.14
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
  .filter(Boolean)
// The freestanding sign is in the southern planting island, between
// the footpath from the ring and the forecourt.
for (const [u, v, k, h] of [
  [-21.75, 55.53, 0, 5.78],
  [-22.56, 58.92, 6, 1.37],
  [-17.82, 54.57, 6, 0.91],
  [20.42, 56.86, 1, 5.3],
])
  trees.push([...sitePoint(theatreSite, u, v), k, h])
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
  const offset = i === 1 ? 1.68 : 0
  trees.push([-352.63 + 6 * i + offset, 401.95 + (i % 2), 0, 6.23 + (i % 3)])
  trees.push([-352.04 + 5.89 * i + offset, 417.43 + 1.24 * (i % 2), 0, 7.41 - (i % 3)])
}
// Short shrubs beyond the last bicycle rack, then the planted bank
// between the curved walk and the south fence.
trees.push(
  [544.03, 194.41, 6, 2.04],
  [546.36, 195.02, 6, 1.87],
  [549.03, 194.62, 6, 1.56],
  [543.61, 201.9, 6, 1.66],
  [547.98, 204.77, 6, 1.89],
  [542.63, 213.52, 6, 1.73],
  [548.52, 212.38, 6, 1.49]
)
// Small individual crowns on the south verge of the 9/10 lot.
// They are separated from the hedge and roof posts by a clear walk.
for (const [i, x] of [
  -113.74, -107.12, -100.22, -93.45, -86.46, -79.59, -72.43, -65.67, -58.83, -52.64,
].entries()) {
  trees.push([x, 556.755 + ((i % 3) - 1) * 0.067, 0, 3.76 + Math.sin(i * 2) * 0.34, 0.803])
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
for (const [x, z] of hallTrees) {
  if (!trees.some(([u, v]) => Math.hypot(x - u, z - v) < 3.86)) trees.push([x, z, 0, 6.67 + (x % 2) * 0.69])
}
// Trees frame the arched passage. Keep the two paved lines open.
for (let j = -2; j <= 2; j++) trees.push([...inCourt(0, -44.28 + j * 1.45), 3, 1.53 + 0.19 * (j % 2)])
for (const s of [-1, 1]) {
  for (let i = 0; i < 6; i++)
    trees.push([...inCourt(s * (11.51 + 8.17 * i), -45.71 + (i % 2) * 0.63), 0, 5.38 + (i % 3) * 0.46])
}
trees.push(...classroomTrees)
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
for (const [x, z, , d] of avenueGroves) {
  const n = Math.ceil(d / 6.42)
  for (let i = 0; i < n; i++) medianTrees.push([x, z + d * ((i + 0.5) / n - 0.5), 0, 6.27 + 0.46 * (i % 3)])
}
for (let j = 0; j < 9; j++) {
  const v = -2.96 - 2.63 * j
  medianTrees.push([...sitePoint(gateOne, 0, v), 3, 2.15 + 0.16 * (j % 3)])
  for (const s of [-1, 1]) medianTrees.push([...sitePoint(gateOne, 2.39 * s, v), 6, 1.14 + (j % 2) * 0.27])
}
for (const s of [-1, 1]) {
  for (let i = 0; i < 3; i++) trees.push([...sitePoint(gateOne, s * 17.49, -10.42 - i * 6.76), 0, 7.84 + 0.45 * i])
  for (let i = 0; i < 7; i++) trees.push([...sitePoint(gateOne, s * (19.44 + i * 1.46), 4.02), 3, 1.21])
}
// Two rows start where the flared entry gives way to a straight drive.
export const mainVergeTrees = [
  [-10.89, 31.94],
  [-10.98, 38.61],
  [-10.63, 45.58],
  [-10.43, 52.43],
  [7.61, 31.62],
  [7.49, 38.23],
  [7.27, 44.89],
  [7.13, 51.81],
]
for (const [i, [u, v]] of mainVergeTrees.entries())
  trees.push([...sitePoint(gateOne, u, v), 0, 6.44 + (i % 3) * 0.66])
// A deeper belt of trees borders the lawn opposite administration.
for (let i = 0; i < 6; i++) {
  const v = 9.8 + i * 5.86
  trees.push([...sitePoint(gateOne, -21.72 + Math.min(i, 3) * 1.24, v), 0, 8.75 + (i % 3)])
  trees.push([...sitePoint(gateOne, -28.55 + Math.min(i, 3) * 1.16, v - 1.66), 1, 7.52 + (i % 2) * 2.34])
}
// The tree belts flank the gate and trace the two outside bends. Keep the
// trunks behind the paving and leave a clear view through the crossing.
// Low trees and taller crowns in the narrow grove west of the gym.
// Keep the grass in the middle of the plot and the entrance walk clear.
for (const [u, v, h] of [
  [18.96, -12.78, 6.28],
  [21.19, -19.41, 7.9],
  [18.24, -27.73, 7.39],
  [26.87, -30.18, 6.67],
  [26.91, -13.81, 7.13],
  [28.51, -23.72, 1.81],
  [18.24, -32.16, 1.51],
])
  trees.push([...atSixthGate(u, v), h < 2 ? 6 : 1, h])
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
  [-213.17, 96.9, 5.04],
  [-212.7, 102.5, 6.34],
  [-208.32, 99.19, 4.21],
  [-209.6, 107.5, 5.18],
  [-206.4, 112.39, 4.91],
  [-211.49, 117.15, 5.43],
  [-206.15, 122.05, 4.9],
  [-213.01, 129.4, 4.1],
  [-205.6, 132.13, 4.73],
]) {
  trees.push([x, z, 1, h], [x + 1.89, z - 1.49, 6, h * 0.22])
}
trees.push(...stationTrees, ...mingTrees)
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
trees.push([-50.47, 228.79, 0, 8.17], [-46.21, 229.48, 4, 7.71], [-43.58, 225.39, 0, 6.31])
for (const [u, v, h] of courtEight.pits) trees.push([...courtEight.point(u, v), 0, h, 0.49])
// Bring the east pavement between the boom post and the folded steel
// rail, then around the row of cones outside the main gate.
function alignDrive(id, line) {
  if (id === 376546837) return civicLoop(line)
  // Zhixing ends before the closed gate. The street-side apron and the
  // crossing belong to the public pavement, not to this through road.
  if (id === 376530524) return [sitePoint(sideGates.five, -0.43, -3.43), ...line.slice(1)]
  if (id === 1317049175) return [line[0], ...southLoop, ...line.slice(8)]
  if (id === 1317049176) return [...sixthReturn, ...line.slice(2, 13), ...bendDrive]
  if (id === 1317049177) return [line[0], atSixth(0.3, 22.72), atSixth(-23.21, 22.73)]
  if (id === 1370600649) {
    const [x, z, yaw] = theatreLot
    return lotDrive.map(([u, v]) => sitePoint({ x, z, yaw }, u, v)).reverse()
  }
  if (id === 376414382) {
    // Follow the inbound lane, including its lowered boom. Leave the
    // signed pedestrian bypass on the pavilion side clear.
    const p = (u, v) => sitePoint(gateOne, u, v)
    return [
      line[0],
      p(4.34, 16.38),
      p(8.22, 3),
      p(8.24, -3),
      p(7.78, -19),
      p(7.16, -26),
      p(4.69, -33),
      line.at(-2),
      line.at(-1),
    ]
  }
  const p = (u, v) => sitePoint(gateOne, u, v)
  // The old west path terminated in the middle of the brick tower.
  // Take both public walks to the narrow passages beside the booms.
  if (id === 376414385)
    return [p(-11.04, 1.31), p(-10.51, 2.96), p(-9.61, 9.18), p(-12.83, 14.32), ...line.slice(2)]
  if (id === 376414386) return [...line.slice(0, -1), p(11.04, -3.38), p(11.04, 1.31)]
  if (id === 1429654266)
    // Outside the enclosure the paving is the surveyed district layer.
    // Return to its original axis before the first street tree.
    return [p(11.04, 1.31), p(10.51, 2.96), p(9.61, 9.18), p(10.67, 26.52), ...line.slice(1)]
  return line
}
// Keep the crossing and both ends of the square open. The two lines
// differ in spacing, as in the eastward flight along Haixing Square.
export const squareTrees = [
  ...[74, 82, 90, 98, 106, 114, 122, 137, 145, 153, 161].map((x) => [x, 406.86, 0, 7.3 + Math.sin(x), 0.88]),
  ...[77, 85, 93, 101, 109, 118, 138, 146, 154, 162, 170].map((x) => [x, 429.24, 0, 5.6 + Math.cos(x), 0.79]),
]
for (const [u, v, h] of screenTrees) trees.push([...atMotto(u, v), 0, h])
trees.push(
  ...squareTrees,
  ...parkTrees,
  ...quayTrees,
  ...bankTrees,
  ...meadowTrees,
  ...westTrackTrees,
  ...trainingTrees,
  ...tennisWells.map(([x, z, h]) => [x, z, 0, h])
)
// Keep the planting on the edge of the tennis courts and in the
// pocket between the outer stair and the passage, clear of both doors.
trees.push(
  [-59.05, 339.89, 1, 4.39, 0.69],
  [-59.18, 337, 1, 3.81, 0.69],
  [-59.06, 334.64, 6, 1.51],
  [-61.78, 316.81, 6, 1.57],
  [-60.19, 316.16, 6, 1.25],
  ...[316.89, 320.61, 324.33, 328.05, 331.77, 335.49].map((z, i) => [-33.13, z, 6, 1.15 + (i % 3) * 0.19])
)
trees.push([75.38, 350.73, 6, 2.74], [74.15, 349.77, 6, 1.59])
// The curved dining room opens onto a low lawn, kept below its windows.
for (const [x, z, h] of [
  [145.3, 383.17, 1.23],
  [149.41, 384.26, 1.53],
  [152.47, 384.96, 1.76],
  [155.31, 384.38, 1.34],
  [157.73, 383.27, 1.24],
  [160.64, 381.87, 1.04],
])
  trees.push([x, z, 6, h])
const surveyedRoads = westRoads(source.roads)
  // The short OSM spur is the covered car ramp. Its surface and
  // collision planes are generated together instead of at street level.
  .filter(([id]) => id !== 376546870)
  .map(northRoad)
  .filter(Boolean)
  .map(waterRoad)
  .map(stationRoad)
  .map(([id, name, type, width, line, ...rest]) => [id, name, type, width, alignDrive(id, line), ...rest])
const roads = campusPaths(surveyedRoads, buildings, bounds, gardens)
// The arcade is the direct link to the halls of residence. Keep
// the outside path along the fence as a second way round.
roads.push([
  -1912,
  '',
  'path',
  2.6,
  [
    [-47.88, 326.48],
    [-49.67, 342.7],
    [-49.67, 360.3],
    [-48.41, 361.86],
  ],
  1,
])
// The north end of Xuehai Road is a divided approach. The east and
// west paths flank a lawn, then meet in the open court before the link.
roads.push(
  [
    -1910,
    '',
    'side',
    4.51,
    [
      [-46, 189.57],
      [-52.54, 192.25],
      [-56.91, 194.83],
      [-58.61, 198.1],
      [-58.89, 226.17],
      [-58.34, 232.94],
      [-56.91, 236.53],
      [-53.34, 239.13],
      [-48.45, 239.83],
    ],
    1,
  ],
  [
    -1911,
    '',
    'side',
    4.51,
    [
      [-46, 189.57],
      [-41.91, 192.05],
      [-38.89, 194.78],
      [-38.06, 198.27],
      [-38.36, 226.42],
      [-38.99, 232.98],
      [-40.54, 236.54],
      [-43.87, 239.13],
      [-48.45, 239.83],
    ],
    1,
  ]
)
roads.push([-1880, '', 'path', 1.19, northTrail, 1])
roads.push([-1881, '', 'path', 2.47, hutAccess, 1])
roads.push([-1882, '', 'path', linkWidth, lakeLink, 1, 1])
roads.push([-1901, '', 'path', 2.02, toCampus(grovePath), 1])
roads.push([-1900, '', 'path', 2.13, southCut, 1])
roads.push([-1897, '', 'path', archiveWidth, archiveWalk, 1])
roads.push([-1899, '', 'path', 2.11, [atSixth(-28.52, -6.54), atSixth(-46.31, 0.91)], 1])
roads.push([-1898, '', 'path', 2.6, flagPaths[1], 1])
// Inside Gate 6 the campus footways run behind the tree rows. The
// eastern one leads to the gym forecourt. Across Jianxing Road two
// short links turn into the crescent below the east stand.
roads.push(
  [
    -1902,
    '',
    'path',
    2.34,
    [
      [8.85, -5.94],
      [11.96, -5.94],
      [12.67, -8.46],
      [12.95, -29.17],
      [13.61, -38.42],
      [17.24, -43.6],
      [21.75, -47.91],
    ].map(([u, v]) => atSixthGate(u, v)),
    1,
  ],
  [-1903, '', 'path', 3.65, [atSixthGate(-8.56, -38.42), atSixthGate(13.61, -38.42)], 1],
  [-1904, '', 'path', 3.31, [atSixthGate(-4.26, -26.94), atSixthGate(-12.72, -26.94)], 1],
  [-1905, '', 'path', 2.12, [atSixthGate(-9.46, -5.91), atSixthGate(-14.67, -5.91), atSixthGate(-21.98, -8.31)], 1]
)
roads.push(...oceanDrives, ...northDrives, ...pierApproach, ...gardenWalks, ...mingPaths)
for (const [i, [width, path]] of courtLinks.entries()) roads.push([-1814 - i, '', 'path', width, path, 1])
export const { crossings, onCrossing, inTraffic, nearFootwayAxis } = streetPlan(roads)
const water = classroomWater(
  source.water
    .filter(([ring]) => !oldParkWater(ring))
    .map((poly) => poly.map((ring) => mingShore(yuanShore(roundQuay(shoreline(ring))))))
)
water.push([parkWater])
const surfaces = { ...source.surfaces, ...paving(source, roads, buildings, water) }
// The raised reflecting pools have their own stone bottom. Close the
// corresponding cutouts in the old lawn so the lake cannot show through.
surfaces.grass = surfaces.grass.map(([outer, ...holes]) => {
  const keep = holes.filter((ring) => !oldBasin(ring) && !oldParkWater(ring))
  const parts = [outer, ...keep].map((ring) => mingShore(yuanShore(roundQuay(shoreline(ring, true), true), true)))
  if (holes.some(oldParkWater)) weirCut(parts)
  for (const opening of dryOpenings) {
    if (inside(opening[0], outer) && !keep.some((ring) => inside(opening[0], ring))) parts.push(opening)
  }
  return parts
})
// Replace the aprons of the temporary site offices with the occupied parcels.
// The old park apron was one solid polygon right up to the pond,
// including the lawn and the shelf between the water and red lane.
surfaces.plaza = surfaces.plaza
  .filter(([ring]) => {
    // The old pad ran across the lawn below the circular screen and
    // over the north wall's window recess. Keep only the door paths.
    if (ring[0][0] === 23.17 && ring[0][1] === 179.45) return false
    if (oldPracticeApron(ring)) return false
    if (ring[0][0] === 1.76 && ring[0][1] === 195.76) return false
    if ((ring[0][0] === -157.38 && ring[0][1] === -306.91) || (ring[0][0] === -223.46 && ring[0][1] === -360.5))
      return false
    if (ring[0][0] === 351.07 && ring[0][1] === -412.53) return false
    // The shared science/library construction apron ran over the
    // west ramp and both gardens. The new door pads replace all of it.
    if (ring[0][0] === 111.45 && ring[0][1] === -430.08) return false
    // Discard the old rectangular construction hardstand. The doorways
    // and the planting strips each meet the perimeter road separately.
    if (Math.hypot(bounds(ring).x - 39.195, bounds(ring).z + 517.405) < 0.1) return false
    if (ring[0][0] === -69.81 && ring[0][1] === -426.7) return false
    if (ring[0][0] === -53.4 && ring[0][1] === -430.76) return false
    // B002/B003 have separate pads along the north and east sides.
    // Add them as surfaces below so the intervening lawn stays open.
    if (ring[0][0] === -193.73 && ring[0][1] === -386.13) return false
    // The two tapered paths beside the life sciences court traverse
    // a lawn. The former apron filled the whole corner up to the road.
    if (ring[0][0] === -158.19 && ring[0][1] === -137.61) return false
    // The earlier slab under the labs extended across both lawns
    // in front of A. The surveyed walks already join the two courts.
    if (ring.some(([x, z]) => x === -201.49 && z === -190.67)) return false
    // The small weather building has three separate aprons.
    if (Math.hypot(bounds(ring).x + 216.6, bounds(ring).z - 155.45) < 1) return false
    // Both the winding path and the two green strips round Food B
    // were buried beneath this rectangular apron.
    if (ring[0][0] === -123.1 && ring[0][1] === -106.72) return false
    // The old pad extended beyond every wall of Engineering B,
    // including the planted court below the two-storey gallery.
    if (ring[0][0] === 27.6 && ring[0][1] === -201.79) return false
    // The blanket under Building 5 ran through the planted strips
    // around all three ranges. Use the individual lakePads instead.
    if (ring[0][0] === 215.57 && ring[0][1] === -257.86) return false
    // C, D and E formerly shared a single pad that covered the lawns,
    // including the one pierced by the stepping stones.
    if (ring[0][0] === -335.63 && ring[0][1] === 87.34) return false
    // The old apron filled the entire garden of Classroom 1, including
    // the orchard and both gaps between the southern doorways.
    if (ring.some(([x, z]) => x === 170.36 && z === 187.88)) return false
    // Two detached pads at the former straight alignment south of
    // Classroom 1 ended in the channel. Both shores are planted.
    if (ring.some(([x, z]) => (x === 131.47 && z === 250.72) || (x === 131.5 && z === 277.04))) return false
    if (ring.length === 167 && Math.hypot(ring[0][0] + 65.11, ring[0][1] - 731.21) < 0.1) return false
    // The bank beyond Yuanding Bridge is grass. The observation platform
    // and pier lie on the other side, alongside the historic avenue.
    return !ring.some(([x, z]) => x === 273.11 && z === -223.97)
  })
  // The former blanket of concrete under Food A, C and Engineering
  // included the curved lawn. Draw the yards and garden paths separately.
  .filter(([ring]) => ring[0][0] !== -119.46 || ring[0][1] !== -215.94)
  .map(joinApron)
  .flatMap(splitSeminar)
  .flatMap(splitClassrooms)
  .map((polygon) => {
    const p = polygon[0],
      b = bounds(p)
    // The square north-west corner of the old dormitory pad stuck
    // out into the lawn. Terminate its two edges under the curve.
    if (p[2]?.[0] === -223 && p[2][1] === 425.46)
      return [
        [p[0], p[1], [-223, 431.4], [-217.17, 427.33], [-214.84, 427.02], [-150.96, 426.66], ...p.slice(4)],
        trackOpening,
      ]
    if (p[0][0] === -25.67 && p[0][1] === -147.38) return marineApron(polygon)
    if (p[0][0] === 369.43 && p[0][1] === 150.18) return [...polygon, sixthGallery.opening]
    if (p[0][0] === 45.52 && p[0][1] === 30.55) return [libraryApron(p), ...stairOpenings]
    // The apron at the post office stops at the back wall and steps
    // around the small projection. Preserve the lawn to the south.
    if (p.some(([x, z]) => x === 23.06 && z === 678.04))
      return [
        [
          [55.4, 678.49],
          [39.51, 678.49],
          [39.51, 674.08],
          [27.52, 674.08],
          [27.52, 659.54],
          [55.15, 659.67],
        ],
      ]
    // The linked labs face one continuous apron across Xuehai Road.
    // Remove the thin doubled-back slot from the old footprint.
    if (p.some(([x, z]) => x === -94.26 && z === 246.54)) return [[...p.slice(0, 10), ...p.slice(19)]]
    // Replace the narrow slit behind the centre and join the plaza to
    // Zhixing Road. Use the same edge for its raised border and hedges.
    if (p.some(([x, z]) => x === 357.5 && z === 229.46)) {
      const i = p.findIndex(([x, z]) => x === 357.5 && z === 229.46)
      return [[...p.slice(0, i), ...toCampus(centreEdge), ...p.slice(i + 5)], sideGarden]
    }
    // No ring road around B001. A continuous lawn reaches the bays
    // on its south side, with the ramp and car park on the north.
    if (p[0][0] === -76.91 && p[0][1] === -406.06) return [trainingApron]
    if (p.length === 20 && Math.hypot(p[0][0] - 481.87, p[0][1] - 25.92) < 0.17) return [sportsApron]
    const start = sitePoint(gateOne, 17.95, -23.6)
    if (p.length === 21 && Math.hypot(p[3][0] - start[0], p[3][1] - start[1]) < 0.08) {
      // Two planted strips flank the inner drive. Follow both walking
      // paths as they splay around the median, then meet the full width
      // of the pedestrian crossing at Yuanding Road.
      const at = (u, v) => sitePoint(gateOne, u, v)
      const edge = (s) =>
        mainDrive.filter(([v]) => v >= -17 && v <= 39.2).map(([v, u, r]) => at(u + s * (r + 2.18), v))
      return [
        [
          p[0],
          p[1],
          at(23.99, -84.33),
          at(13.35, -82.39),
          at(9.09, -80.56),
          at(8.06, -77.6),
          at(7.96, -46.39),
          at(10.51, -34.79),
          at(13.52, -25.61),
          ...edge(1),
          ...edge(-1).reverse(),
          at(-15.85, -27.52),
          at(-13.68, -38.34),
          at(-10.68, -48.63),
          at(-10.63, -78.86),
          at(-12.72, -82.26),
          at(-33.04, -84.28),
          ...p.slice(12),
        ],
      ]
    }
    if (Math.hypot(b.x + 76.7, b.z + 481.7) < 1)
      return [
        [
          [-98.8, -488.41],
          [-86.76, -493.99],
          [-79.12, -493.99],
          [-43.03, -488.97],
          [-37.16, -483.97],
          [-37.16, -467.95],
          [-37.16, -463.96],
          [-98.8, -463.96],
        ],
      ]
    if (Math.hypot(b.x + 368.6, b.z + 238.1) < 1)
      return [shape(...sitePoint(transport, -28.8, 20.6), 64.8, 52.9, transport.yaw)]
    if (Math.hypot(b.x + 273.1, b.z + 224.4) < 1) return [shape(-273.1, -212.97, 48.6, 25.4)]
    return polygon
  })
surfaces.plaza.push(
  ...extendPlazas(surfaces.plaza, yardPads),
  [shape(-80.89, 5.38, 7.19, 5.03)],
  [shape(-78.14, 5.38, 2.94, 8.82)],
  ...aisles.map((p) => [p]),
  [shape(197.2, -459.9, 18.2, 73.9, (-2.65 * PI) / 180)],
  [waterCarPark],
  [shape(-8.86, -347.93, 30.78, 16.3, (35 * PI) / 180)],
  [shape(-308.4, -335.14, 28.9, 16.92)],
  [shape(-324.23, -331.91, 3.88, 12.91)],
  [shape(-222.75, -302.86, 52.9, 9.46)],
  [shape(-263.3, -292.45, 14.1, 14.6)],
  [shape(-237.15, -243.78, 17.51, 23.11, (52 * PI) / 180)]
)
// Join the apron at the foot of each entrance to its approach. Clip
// against the old paving once, so the shared edges have no coplanar faces.
const forecourts = [
  bayApron,
  ...lecturePads,
  ...seminarPads,
  ...classroomPads,
  ...westPads,
  ...practicePads,
  ...labPads,
  ...suPads,
  ...stationPads,
  storageYard,
  ...parcelAprons,
  ...pavementReturns,
  shape(-48.62, 214.28, 27.89, 52.52),
  // A minor drive only has a 78 cm lip. Join both ends of the two
  // crossings to the wider pavement around the ring.
  ...crossings
    .filter((c) => c.id === 376532632 || c.id === 376532630)
    .map((c) => shape(...sitePoint(c, 1.58, 0), 9.15, 9.47, c.yaw)),
  // The administration drive meets the pavement before the street trees.
  ...crossings.filter((c) => c.id === 376546837).map((c) => shape(c.x, c.z, 4.25, 9.38, c.yaw)),
  // Hard shoulders flank the two planted dividers outside the lab.
  // The far ends of both sidewalks open onto the Yuanding crossings.
  shape(-48.75, 284.07, 24.68, 19.64),
  shape(-48.84, 292.84, 35.88, 3.97),
  shape(-65.19, 306.73, 4.77, 4.83),
  shape(-33.85, 307.44, 4.77, 4.74),
  shape(-46.52, 307.92, 21.45, 6.68),
  shape(59.71, 293.49, 43.62, 4.57),
  shape(60.01, 307.79, 43.91, 4.41),
  ...bridgeLandings,
  ...researchAprons,
  // Pavement between the parking bays and the approach, with no green
  // seam at the wheel stops or at the return to the service walk.
  shape(-78.39, 389.98, 26.58, 6.4),
  shape(-114.28, 389.98, 8.45, 6.4),
  // Continue the transverse aisles to the gatehouse apron. The west
  // strip of court 16 also shares an edge with the lakeside path.
  shape(248.25, 366.47, 5.51, 0.85),
  shape(-140.14, 462.53, 4.61, 2.95),
  westApron,
  trackApron,
  lingyunSquare,
  [
    [-224.4, 432.8],
    [-222.84, 432.8],
    [-222.84, 502.52],
    [-224.56, 502.52],
  ],
  // Narrow joints at the parcel centre and the west walk of the library.
  shape(64.29, 660.94, 5.29, 1.83),
  shape(-39.94, 65.61, 1.26, 12.94),
  // Beside the upper flight, the handrail and the approach enclose
  // the corner of the stone apron.
  [
    [34.87, -170.79],
    [40.89, -169.23],
    [40.92, -168.72],
    [34.86, -168.72],
  ],
  // The three bicycle rails occupy one continuous pad. Its west
  // edge follows the public walk, leaving the curved stair clear.
  [
    [536.03, 179.81],
    [546.21, 179.08],
    [547.14, 180.33],
    [548.46, 191.93],
    [537.22, 192.77],
  ],
  // The arc of the access lane is part of the apron, not a path
  // separated from the sixth teaching block by a strip of grass.
  sixthApron,
  sixthParking,
  ...bendPads,
  southForecourt,
  [atSixth(-52.1, -2.21), atSixth(-44.66, -1.73), atSixth(-44.66, 7.48), atSixth(-52.1, 7.48)],
  // The dark service path beside the tent meets the light paving
  // along one oblique edge. Close the two old rectangular notches.
  [
    [-327.7, 457.55],
    [-322.18, 442.04],
    [-310, 447.44],
    [-311.03, 474.52],
    [-324.78, 486.93],
  ],
  [
    [-286.25, 462.51],
    [-274.58, 461.47],
    [-269.61, 464.13],
    [-272.33, 478.51],
    [-288.04, 475.21],
  ],
  // Western quayside and the landing in front of the boarding stairs.
  [
    [-274.12, 501.22],
    [-274.48, 510.49],
    [-275.04, 511.04],
    [-277.66, 511.51],
    [-278.47, 512.9],
    [-278.58, 529.33],
    [-283.51, 537.67],
    [-288.63, 528.25],
    [-295.7, 519.16],
    [-305.31, 507.17],
    [-324.78, 486.93],
    [-318.64, 477.22],
    [-283.65, 491.82],
  ],
  ...thirdPads,
  ...firstPads,
  // West entrance of the first canteen and the two returns at the tennis courts.
  [
    [65, 339.4],
    [76.2, 339.4],
    [85, 364],
    [85, 394.2],
    [65, 394.2],
  ],
  shape(129.67, 389.23, 10.85, 16.66),
  shape(124.8, 431.55, 114.3, 5.9),
  shape(76.91, 310, 19.24, 7.2),
  shape(68.7, 330.56, 6.14, 7.35),
  shape(-48.28, 323.71, 17.1, 38.87),
  shape(-37.1, 326.76, 6.14, 22.07),
  shape(-48.28, 378.16, 15.32, 41.5),
  shape(-34.08, 351.4, 5.34, 26.9),
  // South portico of the activity centre and the link between the laboratory courtyards.
  shape(297.64, 315.37, 19.45, 10.31),
  shape(327.33, 315.49, 8.14, 9.35),
  shape(-46.57, 242.5, 8.1, 13.4),
  // Close the ends of the short walks at the fieldhouse,
  // the north residence approach and the arcades on the campus axis.
  shape(116.17, 591.84, 109.38, 2.45, -0.004),
  shape(109.94, 593.75, 6.45, 5.28),
  // The parcel counter shares the paved corner with the end of the road.
  shape(60.08, 666.15, 13.85, 8.89),
  shape(55.64, 673.94, 2.24, 14.26),
  // Both ground-level views stand across the drive from the stairs.
  shape(-148.21, -336.84, 3.66, 4.03),
  shape(-217.26, -336.84, 3.78, 4.13),
  // The west-facing gates of A2 and A3 open directly onto footways.
  shape(191.19, 433.59, 10.44, 4.65),
  shape(178.28, 357.54, 7.16, 4.28),
  ...facultyCourts,
  shape(71.74, 163.65, 5.96, 7.82),
  ...officePads,
  ...lakePads,
  ...fiveDrive,
  ...twelvePads,
  ...fourteenPads,
  ...graduatePads,
]
surfaces.plaza.push(...extendPlazas(surfaces.plaza, forecourts))
export const jingMeadow = cutNorthLawn(surfaces.walk)
export const atlas = {
  ...source,
  bridges: bridgeTable,
  assumed: [...source.assumed, frontageRow],
  town,
  buildings,
  trees: clearTrunks(
    trees
      .concat(streetTrees)
      .map((row) => {
        // Roadside trees behind the bicycle stands at court 13.
        const [x, z, k, h] = row
        if (x === 102.9 && z === -403) return [...atOcean(32.62, 53.7), ...row.slice(2)]
        if (x > -149 && x < -146 && z > -359 && z < -316) return [-145.65, z, k, h, 0.83]
        return row
      })
      .filter(
        ([x, z]) =>
          !(x > -104 && x < -58 && z > -184 && z < -178) &&
          !(x === -131.9 && z === -134.3) &&
          !inside([x, z], waterCarPark) &&
          !(x > -117 && x < -20 && z > -231 && z < -187) &&
          !inYard(x, z) &&
          !inCivicYard(x, z) &&
          !inLabYard(x, z) &&
          !onPromenade(x, z) &&
          !onLectureCourt(x, z) &&
          !onSeminarCourt(x, z) &&
          !(x > -56.1 && x < -41.23 && z > -440.23 && z < -406.72) &&
          !(
            x > 103 &&
            x < 183 &&
            z > -512 &&
            z < -397 &&
            (inside([x, z], humanitiesOpening) ||
              rearPads.some((p) => inside([x, z], p)) ||
              humanitiesAprons.some((p) => inside([x, z], p)))
          ) &&
          !(x > -289 && x < -215 && z > -368 && z < -310) &&
          !(
            z < -371 &&
            z > -496 &&
            x > -12 &&
            x < 121 &&
            (inside([x, z], oceanOpening) || oceanAprons.some((p) => inside([x, z], p)))
          ) &&
          !(z < -460 && x > -38 && x < 116 && biologyAprons.some((p) => inside([x, z], p))) &&
          !(x < -209 && z > 141 && z < 322 && scienceAprons.some((p) => inside([x, z], p))) &&
          !water.some(
            ([ring, ...islands]) => inside([x, z], ring) && islands.every((hole) => !inside([x, z], hole))
          )
      ),
    roads,
    bounds
  )
    .map(meadowTree)
    .concat(lectureTrees, seminarTrees, medianTrees, courtTrees, yuanTrees, fiveTrees, marineTrees, [
      ...serviceTrees,
      ...engineeringTrees,
      ...foodTrees,
      // Narrow lawn along the shop, between the two paved courts.
      ...[-382.3, -376.9, -371.83, -366.51].map((z, i) => [-53.69 + (i % 2) * 0.57, z, 0, 5.8 + i * 0.38, 0.71]),
      // Narrow verge outside the south balconies of compound 16. Set
      // roots on the raised soil and leave the turning lane clear.
      ...Array.from({ length: 14 }, (_, i) => [
        -212.91 + 3.99 * i,
        500.34,
        6,
        1.28 + 0.087 * (i % 3),
        1.04,
        undefined,
        0.147,
      ]),
      ...[-210.86, -204.7, -198.56, -192.87, -186.78, -180.85, -174.78, -168.91, -162.78].map((x, i) => [
        x,
        501.95,
        i % 3 ? 0 : 4,
        4.51 + (i % 4) * 0.4,
        0.72,
        undefined,
        0.147,
      ]),
      ...[-1.54, 4.79, 11.14, 17.83].map((u, j) => [
        ...atShuihua(u, shuihua.median + 0.55 * (j % 2 ? 1 : -1)),
        5,
        6.63 + 0.24 * j,
        0.71,
        undefined,
        shuihua.top + 0.129,
      ]),
      ...[8.11, 9.77, 11.43, 13.09, 14.75, 16.41].map((v, j) => [
        ...atShuihua(-32.18, v),
        6,
        1.3,
        1.13,
        j < 3 ? 0xa95a48 : 0xa2933b,
        0.213,
      ]),
      ...twelveTrees,
      ...fourteenTrees,
      ...informationTrees,
      ...aquaticTrees,
      ...islandPlants,
      ...southTrees,
      ...humanitiesTrees,
      ...officeTrees,
      ...graduateTrees,
      ...labTrees,
      ...suTrees,
      ...bayTrees,
      ...promenadeTrees,
      ...clearTrunks(lifeTrees(trees), roads, bounds),
      ...clearTrunks(practiceTrees(trees), roads, bounds),
      // Inward row along Zhixing Road and the single tree in the triangular
      // island outside the locked gate. Do not plant through the promenade.
      ...[-10.62, -16.85, -23.18, -29.44].map((v, i) => [
        ...sitePoint(sideGates.five, -7.47, v),
        i % 2,
        6.48 + 0.38 * i,
        0.74,
      ]),
      [...sitePoint(sideGates.five, -10.35, 7.31), 0, 6.87, 0.78],
      // The narrow green belt on the far side of the T junction ends
      // at the side street. Keep the gables visible beyond the trunks.
      ...[-36.51, -29.49, -22.85, -16.04, -9.6, 4.01, 18.54, 32.03, 39.51].map((u, i) => [
        ...sitePoint(thirdGate, u, 34.55 + (i % 3) * 0.52),
        5,
        6.47 + (i % 4) * 0.38,
        0.92,
      ]),
      // The upright stone marker faces the street in a low grass verge.
      ...[
        [-1.48, 0.01, 1.14],
        [1.51, -0.26, 1.68],
        [2.42, 0.29, 1.82],
      ].map(([u, v, h]) => [...sitePoint(thirdGate, 9.78 + u, 18.24 + v), 6, h, 1.07]),
      // Outside the Fuxing gate trees line the two short planting beds.
      ...[-1, 1].flatMap((s) => [
        [...sitePoint(thirdGate, s * 8.43, 8.06), 0, s < 0 ? 6.44 : 7.46, 0.74],
        ...[4.39, 6.86, 9.71, 12.35].map((v, i) => [
          ...sitePoint(thirdGate, s * 6.97, v),
          6,
          1.08 + 0.08 * (i % 3),
        ]),
      ]),
      ...libraryTrees,
      ...sixthTrees,
      ...centreTrees,
      [335.26, 316.08, 0, 5.76, 0.654],
      [341.41, 316.11, 1, 6.46, 0.635],
      [...atBend(23.23, -28.42), 0, 7.45],
      ...[-76.2, -69.69, -53.35, -37.74, -31.26, -24.89].map((x, i) => [
        ...atSouth(x, x + 101.68),
        i % 2,
        7.49 + (i % 3) * 0.58,
      ]),
      [...atSouth(-38.97, 56.95), 4, 3.59],
    ])
    .map(yuanTree)
    .map((tree) => northTree(tree, jingMeadow)),
  roads,
  surfaces,
  water,
}
