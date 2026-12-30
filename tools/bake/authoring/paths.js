import { driveWidth, viaBays } from './residence-bays-plan.js'
import { graduateAxis, graduateCourts, courtAisle } from './graduate-plan.js'
import { atEngineering, engineeringRoad } from './engineering-plan.js'
import { westThroat } from './humanities-plan.js'
import { sitePoint, atBiology } from './research-plan.js'
import { northBank } from './ming-plan.js'
import { fromWest, fromFifth, toBridge, toArch } from './jing-lawn-plan.js'
import { atJing } from './jing-plan.js'
import { roadApproach } from './bridge-plan.js'
import source from '../assets/atlas.json' with { type: 'json' }
import { arc, TAU, len } from './geometry.js'
import { northFootway, officeWalk } from './north-courts.js'
import { parkPaths, jetties, ford } from './park-plan.js'
import { timberAxis } from './quay-plan.js'
import { twelve, twinAisle } from './twelve-plan.js'
import { atTraining } from './training-plan.js'
import { serviceLane } from './shangyuan-walk.js'
import { poolWay } from './workyards.js'
import { flagPaths } from './plaza-plan.js'
import { boatPath, outerLane } from './west-track-plan.js'

// Approach the open bridge end rather than running into a side parapet.
function bridgePoint(id, u, v) {
  const [, , x, z, degrees] = source.bridges.find((row) => row[0] === id)
  return sitePoint({ x, z, yaw: (degrees * Math.PI) / 180 }, u, v)
}

// Correct the survey centrelines shared by the map, paving and street
// population. In particular, do not extend roads across the new roofs or
// use centre-to-centre paths through the residence blocks.
function align([id, , , , path]) {
  if (parkPaths.has(id)) return parkPaths.get(id)
  switch (id) {
    case 1429654264:
      return [
        bridgePoint('ting', -16.73, 6.59),
        bridgePoint('ting', -18.84, 6.75),
        ...path
          .slice(1)
          .map((p) => (Math.abs(p[0] + 250.08) < 0.02 && Math.abs(p[1] + 201.46) < 0.02 ? [-247.85, -200.62] : p)),
      ]
    case 376532627:
      return [...path.slice(0, -1), bridgePoint('ting', -18.65, -6.72), bridgePoint('ting', -16.73, -6.54)]
    case 376546168:
      return [bridgePoint('ting', 16.73, -6.63), bridgePoint('ting', 19.31, -6.89), ...path.slice(1)]
    case 386834750:
      return [bridgePoint('ting', 16.73, 6.34), bridgePoint('ting', 18.74, 6.64), ...path.slice(1)]
    case 1429654269:
      return [path[0], bridgePoint('west', -22.44, 6.86), bridgePoint('west', -19.63, 6.77)]
    case 1429654268:
      return [
        bridgePoint('west', 19.64, 6.68),
        bridgePoint('west', 22.57, 6.58),
        ...path.slice(1, -1),
        bridgePoint('ta', -14.27, 7.52),
        bridgePoint('ta', -11.32, 7.22),
      ]
    // Join the riverside path to the footway one slab beyond the
    // north terminal pier. The old centreline ended at its base.
    case 376546146:
      return [...path.slice(0, -1), bridgePoint('west', 21.98, -10.26), bridgePoint('west', 21.8, -7.14)]
    case 376546155:
      return [bridgePoint('west', 19.64, -6.53), bridgePoint('west', 21.8, -7.14), ...path.slice(2)]
    // Carry all four pavements into the flared ends of the bridges.
    // A path parallel to the street used to finish alongside the parapet.
    case 376546153:
      return [
        bridgePoint('yue', 18.74, -6.65),
        bridgePoint('yue', 21.36, -6.65),
        ...path.slice(1, -1),
        bridgePoint('ta', -13.64, -7.22),
        bridgePoint('ta', -11.32, -7.22),
      ]
    case 376546166:
      return [bridgePoint('ta', 11.32, -6.45), bridgePoint('ta', 13.64, -6.45), [460.83, 53.98], path.at(-1)]
    case 1369018641:
      return [bridgePoint('ta', 11.32, 6.45), bridgePoint('ta', 13.64, 6.45), [471.1, 87.25], path.at(-1)]
    case 376546157:
      return [
        bridgePoint('yue', -18.74, -6.65),
        bridgePoint('yue', -20.95, -6.65),
        ...path.slice(1, -1),
        [413.53, -356.42],
      ]
    case 618745152:
      return [path[0], [191.21, 576.13], [187.13, 580.14], [174.5, 580.13], path.at(-1)]
    case 376530519:
      // Run between the two rows of hedges, then rejoin each of the
      // three existing street junctions at the surveyed intersection.
      return viaBays(path)
    case 376530517:
      // Keep the service lane between the diagonal residence returns
      // and the rear wall of the shared street.
      return [path[0], [361.36, 334.18], [359.92, 355.54], ...serviceLane, path.at(-1)]
    // Square both paths with the full width of the ford before
    // turning inland. The old curve left one corner of the stair
    // in the grass and the opposite shoulder protruding past it.
    case 1378255891:
      return [
        ...path.slice(0, -2),
        sitePoint(ford, -0.81, -9.88),
        sitePoint(ford, -0.18, -8.04),
        sitePoint(ford, 0, -ford.apron - 0.46),
        path.at(-1),
      ]
    case 1378255910:
      return [path[0], sitePoint(ford, 0, ford.apron + 0.46), ...path.slice(1)]
    case 1378255909:
      return [...path.slice(0, -2), sitePoint(jetties[0], 0, 55.85)]
    case 1378255900:
      return timberAxis
    case 1378255897:
    case 1378255899:
      return [...path]
    case 1378255905:
      // The pond walk and the loop round court 16 have the same source
      // way ID. They meet on the street side of the western fence.
      if (len(path[0], path.at(-1)) < 0.1)
        return [
          ...outerLane.slice(-3),
          [-224.29, 503.14],
          [-219.44, 506.24],
          [-151.32, 506.24],
          ...path.slice(5, 9),
          ...outerLane.slice(0, -2),
        ]
      return [
        ...boatPath,
        ...path.slice(3, 5),
        [-258.06, 478.22],
        [-246.84, 482.38],
        [-238.47, 490.96],
        [-235.92, 502.08],
        [-238.49, 513.11],
        [-245.17, 520.71],
        [-245.01, 533.54],
        timberAxis[0],
      ]
    // Two pavements previously bypassed Gate 2 through the fence.
    case 1429654267:
      return [...path.slice(0, 6), [-43.27, -526.96], [-36.87, -514.5], ...path.slice(-2)]
    case 386824702:
      return [...officeWalk, ...path.slice(0, -4), [-50.77, -528.72], [-42.09, -511.82], ...path.slice(-3)]
    case 376532795:
      return [path[0], [205.52, 64.51], [185.83, 44.97], path.at(-1)]
    case 386836316:
      return [bridgePoint('ban', -20.43, 1.34), bridgePoint('ban', -18.28, 1.34)]
    // Approach the open arch on the east walk past the planted bed.
    case 376532641:
      return fromWest
    case 376532642:
      return [
        ...fromFifth,
        [162.87, -264.81],
        [162.87, -273.52],
        [161.89, -275.2],
        [158.75, -278.88],
        [158.75, -292.07],
        path.at(-1),
      ]
    case 386836321:
      return [
        ...toBridge,
        bridgePoint('ban', -20.43, 1.34),
        ...toArch,
        [42.87, -164.37],
        [42.87, -168.12],
        [41.39, -170.28],
        [35.16, -171.92],
        [32.13, -176.2],
        ...path.slice(-2),
      ]
    case 386836318:
    case 386836324: {
      const u = id === 386836318 ? -4.77 : 4.77
      return [atJing(u, 17.96), atJing(u, 34.05)]
    }
    case 386836335:
      // The inside of the loop follows the kerb of the two planted arcs.
      return arc(154, -112, 18.63, 0, TAU, 56)
    case 386836329:
      return [bridgePoint('ban', 20.08, -2.17), bridgePoint('ban', 18.97, -1.34), bridgePoint('ban', 18.25, -1.34)]
    // The two paths from the north merge above the western landing.
    // A single arc returns to the small terrace at the faculty block.
    case -2052:
    case -2062:
    case -2063:
    case -2064:
      return null
    case -2051: {
      // Follow the two offset spans of Banyue Bridge.
      return [
        [-18.4, 1.34],
        [-1.5, 1.34],
        [1.5, -1.34],
        [18.4, -1.34],
      ].map(([u, v]) => bridgePoint('ban', u, v))
    }
    // The through carriageway ends at the inner lab court. Two narrow
    // branches pass either side of the long planted island to the north.
    case -2054:
      return [
        [-48.45, 239.83],
        [-48.86, 254.91],
        [-48.89, 274.52],
        [-48.61, 299.24],
      ]
    // Use one carriageway per street. The earlier sketch of Jincheng Rd
    // overlapped three side roads and duplicated the centre markings.
    case -2055:
      return [[-131.75, 398.6], [60.06, 398.85], [182.4, 399.62], [300.89, 400.64], serviceLane[1]]
    // Jimei stops at the centre of the north-south carriageway.
    // Its rounded cap should not project into the opposite parking row.
    case 376530528:
      return [[-44, -22.28], ...path.slice(1)]
    case 376530529:
      return path.slice(0, -1)
    // Two blue walks pass the central grove north of Xuanyue. They
    // meet at its south end, with no third path through the tree pits.
    case -2053:
      return null
    case 386836390:
      return flagPaths[0]
    // Footway between the north reading-room wall and the angled stalls.
    case 376546839:
      return [path[0], [-32.6, -63.35], [11.07, -63.35], ...path.slice(2)]
    case 376546851:
      return [
        [-43.56, -107.9],
        [-43.56, -123.21],
        [-47.71, -125.39],
        [-47.71, -186.55],
      ]
    case 376546856:
      return [
        [-43.56, -123.21],
        [-39.41, -125.39],
        [-39.41, -186.36],
      ]
    case -2058:
      return northBank
    // Only one shore walk. The test field and the lawn south of
    // Yuanyue are uninterrupted, as is the south side of Food Science.
    case -2057:
    case -2059:
    case -2060:
    case -2061:
    case -2083:
      return null
    case 376532636:
      // A green courtyard separates the two blind ends at Engineering.
      return [atEngineering(21.84, 23.48), ...path.slice(7)]
    // The lane in front of B12/B13 is internal to the 14th court.
    case 376546853: {
      const { x } = graduateCourts[1]
      return [
        [x + 25.27, graduateAxis + courtAisle.north],
        [x + courtAisle.west, graduateAxis + courtAisle.north],
      ]
    }
    case 376546862:
      return [...path.slice(0, 6), [-289.44, -311.07], [-286.75, -307.41], [-280.02, -306.94], [-152.3, -306.56]]
    case -2074:
      // The western drive is a single road. Stop the north walk at
      // the bend instead of retracing the entire centreline.
      return [
        [-284.13, -373.83],
        [-282.21, -378.51],
        [-279.98, -380.19],
        [-199.03, -380.62],
      ]
    case 376546844:
      return [
        path[0],
        [-197.19, -413.17],
        [-196.59, -415.41],
        [-194.86, -416.84],
        [-192.52, twelve.street],
        [-147.04, twelve.street],
        [-141.5, -416.88],
        [-135.38, -415.63],
        [-130.2, -415.05],
        path.at(-1),
      ]
    case -2075:
      return [[-157.42, twelve.street], [-157.42, -462.18], path.at(-1)]
    case -2535:
      return [
        atTraining(45.65, -5.41),
        atTraining(37.31, -5.48),
        atTraining(26.51, -5.21),
        atTraining(23.83, -5.21),
      ]
    // The south and east sides are lawn. The stair east of
    // B014 opens onto the public drive outside the court.
    case -2533:
      return [
        [-144.19, -451.36],
        [-125.06, -451.36],
        [-120.69, -449.66],
        [-96.91, -449.66],
        [-93.59, -451.36],
        [-76.79, -451.36],
      ]
    case -2534:
      return [
        [twelve.x - 18.91, twinAisle],
        [twelve.x + 18.91, twinAisle],
      ]
    case 386834748:
      return [[-127.52, 398.61], [-127.41, 315.38], ...path.slice(2)]
    case 1507641502:
      return [
        [-47.88, 309.16],
        [-47.88, 326.48],
        [-45.74, 332.48],
        [-34.17, 338.01],
        [-34.01, 361.69],
        [-48.41, 361.86],
        [-47.88, 377.71],
        [-47.88, 398.82],
      ]
    // The folded link across the pond already has an elevated mesh.
    // There is no ground path across the middle of either water body.
    case 618762093:
    case -2082:
    case -2540:
    case -2541:
    case -2542:
      return null
    // Duplicates of the south streets and the lakeside perimeter walk.
    case 376530521:
    case 376530511:
    case -2056:
    case -2065:
    case -2066:
      return null
    case -2076:
      // East of the humanities podium the lane continues straight
      // past the bays, separate from the crossing by Teaching 5.
      return [
        [-38.71, -511.3],
        [-16.58, -522.27],
        // The canal drive passes inside the parking strip. Follow
        // the bend around the laboratory instead of cutting the corner.
        ...[
          [-37.6, -26.38],
          [-31.05, -26.54],
          [-16.4, -26.54],
          [1.8, -26.58],
          [16.3, -27.07],
          [32.52, -27.77],
          [41.31, -28.09],
          [45.18, -27.62],
          [48.56, -25.13],
          [50.52, -21.71],
          [50.79, -17.13],
          [50.79, 19.11],
          [51.04, 23.77],
          [52.84, 27.11],
          [56.13, 29.49],
        ].map((p) => atBiology(...p)),
        [107.86, -505.8],
        [179.62, -505.8],
        [183.46, -504.68],
        [185.13, -501.83],
        [184.18, -486.12],
        [182.82, -419.49],
        [182.43, -395.91],
        [181.12, -379.43],
      ]
    case -2077:
      // A short spur off the rear drive. The through lane runs to
      // its west beside the science building, not under the canopy.
      return westThroat
    case -2078:
      return [
        path[0],
        ...[
          [-55.16, 30.64],
          [-46.52, 31.26],
          [37.94, 31.26],
          [42.87, 31.62],
          [48.68, 32.98],
          [54.19, 35.61],
        ].map((p) => atBiology(...p)),
        [107.86, -500.45],
      ]
    case -2079:
      // Stop in the parking aisle. The track across the cultivation
      // plots to the office building is absent from the 2025 image.
      return [
        [110.22, -417.41],
        [119.04, -417.6],
        [173.42, -417.85],
        [182.82, -419.49],
        [195.55, -422.24],
      ]
    case -2080:
      return [[406.6, -351.1], [417.81, -338.66], ...path.slice(2, -1), [629.18, 1.53]]
    case -2081:
      return [
        bridgePoint('ta', 13.64, -6.45),
        bridgePoint('ta', 13.54, -10.61),
        [469.81, 23.94],
        [487.92, 12.11],
        [508.12, 11.39],
        [513.16, 8.69],
        [522.84, -5.78],
        [530.34, -6.72],
      ]
    case 386835320:
      return [path[0], ...poolWay, ...path.slice(2)]
    // Join the existing promenade once. There is one crescent of light
    // paving round the east bank, with a circular landing at the south.
    case -2084:
      return [
        [-322.18, 442.04],
        [-313.19, 447.78],
        [-301.41, 453.74],
        [-289.25, 459.4],
        [-273.49, 462.22],
        [-265.24, 463.07],
      ]
    case -2085:
      return [
        [-324.78, 486.93],
        [-302.79, 497.72],
        [-289.87, 505.92],
        [-294.85, 518.83],
      ]
    case -2086:
      // No diagonal shortcut across the lawn west of court 16.
      return null
    case -2087:
      return [
        [60.06, 650.25],
        [60.34, 665.32],
        [61.35, 683.84],
        [62.91, 692.47],
        [73.52, 695.08],
        [85.37, 694.18],
      ]
    case -2088:
      return [
        [174.98, 586.18],
        [173.44, 600.21],
        [169.93, 610.21],
        [112.78, 669.12],
        [85.37, 694.18],
        [57.53, 718.9],
        [-26, 800],
        [-110, 863],
        [-183.42, 795.16],
        [-225.49, 752.17],
        [-250.41, 644.32],
        [-259.43, 581.86],
        [-269.79, 554.11],
        [-283.05, 538.51],
      ]
    default:
      if (northFootway(id)) return path
      if (id <= -2089 && id >= -2532) return null
      return path
  }
}
function adjust(row) {
  const line = roadApproach(row[0], align(row))
  if (!line) return []
  if (line === row[4]) return [row]
  const [id, name, t, w, , local, deck, level] = row
  if (id === 376546851 || id === 376546856) return [[id, name, t, 3.27, line, local, deck, level]]
  if (id === 1378255899 || id === 1378255897) return [[id, name, t, 3.96, line, local, deck, level]]
  if (id === 1378255900) return [[id, name, t, 2.86, line, local, deck, level]]
  if (id === -2533) return [[id, name, t, 1.36, line, local, deck, level]]
  if (id === -2058) return [[id, name, t, 1.38, line, local, deck, level]]
  if (id === 376532644) return [[id, name, t, 12.4, line, local, deck, level]]
  if (id === 376546844) return [[id, name, t, 4.47, line, local, deck, level]]
  if (id === 376530519) return [[id, name, t, driveWidth, line, local, deck, level]]
  if (id === 376530517) return [[id, name, t, 3.87, line, local, deck, level]]
  if (id === 376546853) return [[id, name, 'path', 3.41, line, local, deck, level]]
  const width = id === 618745152 ? 1.96 : w
  return [[id, name, t, width, line, local, deck, level]]
}

// The repeated south courts have two or three accommodation rows. Fit
// paths into the space between adjacent rows and around each planted bed.
// Lodges have a clear central passage even before collision edges arrive.
export function campusPaths(rows, buildings, bounds, gardens) {
  const result = rows.flatMap(adjust)
  result.push(engineeringRoad)
  result.push([
    -20740,
    '',
    'path',
    2.82,
    [
      [-249.13, -302.29],
      [-283.12, -302.43],
      [-285.49, -303.13],
      [-286.75, -307.41],
    ],
    1,
  ])
  let serial = -3000
  const walk = (w, ...points) => result.push([--serial, '', 'path', w, points, 1])
  const cross = (x, a, b, w = 2.14) => walk(w, [x, a], [x, b])
  const along = (z, a, b, w = 2.14) => walk(w, [a, z], [b, z])
  const courts = new Map()
  for (const b of buildings) {
    if (!b.number) continue
    const court = courts.get(b.name) ?? []
    court.push(b)
    courts.set(b.name, court)
  }
  for (const group of courts.values()) {
    const { id, plan: lodge } = group.find((b) => b.kind === 'lodge')
    const rows = []
    for (const b of group) {
      const info = bounds(b.geo.flat(2))
      let row = rows.find((r) => Math.abs(r.z - info.z) < 4)
      if (!row) {
        row = { z: info.z, points: [], buildings: [] }
        rows.push(row)
      }
      row.points.push(...b.geo.flat(2))
      row.buildings.push(b)
    }
    rows.sort((a, b) => a.z - b.z)
    const bars = rows.map((r) => ({ ...bounds(r.points), blocks: r.buildings }))
    const limits = [bars[0].zmin - (id === 159 ? 1.82 : id === 76 ? 2.14 : 2.91)]
    for (let i = 1; i < bars.length; i++) limits.push((bars[i - 1].zmax + bars[i].zmin) / 2)
    const gate = bars.findIndex((b) => b.blocks.some((k) => k.kind === 'lodge'))
    // Keep the cross aisle beyond the return rail and the foot of
    // the three-step approach, even in the short gaps at A28 and A38.
    limits[gate] = Math.max(limits[gate], bars[gate - 1].zmax + 2.87)
    // The gap in court 3 is tighter at the lodge than at A18. Follow
    // the skewed frontage, including the short paths to the three doors.
    const [, front, far] = bars[gate - 1].blocks[0].geo[0][0]
    const acrossNorth = (x) =>
      id === 61 ? front[1] + ((x - front[0]) * (far[1] - front[1])) / (far[0] - front[0]) + 2.84 : limits[gate]
    limits[gate + 1] = Math.min(limits[gate + 1], bars[gate + 1].zmin - 2.91)
    // Each paved aisle is between two rows. Stop before the railings at
    // either end. The north and south strips outside the rows are grass.
    for (let i = 1; i < bars.length; i++) {
      const z = limits[i]
      const a = Math.max(bars[i - 1].xmin, bars[i].xmin) + 2.1
      const b = Math.min(bars[i - 1].xmax, bars[i].xmax) - 2.1
      if (lodge.yaw === Math.PI) {
        const left = bars[0].xmin + 2.75
        const right = bars[0].xmax - 2.75
        if (i === gate) {
          along(z, left, lodge.x - 14.2, 1.91)
          along(z, lodge.x + 14.2, right, 1.91)
        } else along(z, left, right)
      } else {
        // Short southern row and clipped rear corner in courts 1/2.
        const short = (id === 69 || id === 76) && i === gate
        // Meet the last doorstep on the yard side of the angled
        // return, while leaving the service entrance on the other side.
        const dock =
          i === gate + 1 ? ([114, 128].includes(id) ? 0 : [85, 93, 98, 107].includes(id) ? 8.96 : 12.34) : 0
        const west = short ? bars[i - 1].xmin + 2 : a
        const east = short ? bars[i - 1].xmax - 2 : b
        if (i === gate && id === 61) walk(1.72, [west, acrossNorth(west)], [east, acrossNorth(east)])
        else
          along(z, west + (lodge.yaw > 0 ? dock : 0), east - (lodge.yaw < 0 ? dock : 0), id === 61 ? 1.72 : 1.94)
      }
    }
    for (const [i, bar] of bars.entries()) {
      for (const b of bar.blocks) {
        const { x, zmin, zmax } = bounds(b.geo.flat(2))
        if (b.kind === 'link') cross(x, limits[i], zmax + 3.4, 3.37)
        if (b.kind !== 'dorm') continue
        if (b.passage) {
          cross(x, limits[i], limits[i + 1], 2.24)
        } else if (b.entryNorth) {
          if (zmin - limits[i] > 1.75) cross(x, limits[i], zmin - 1.43, 2.42)
        } else if (limits[i + 1] - zmax > 1.75)
          cross(x, zmax + 1.43, i + 1 === gate ? acrossNorth(x) : limits[i + 1], 2.42)
      }
    }
    if (lodge.yaw === Math.PI) {
      for (const s of [-1, 1]) cross(lodge.x + s * (lodge.width / 2 + 3.17), limits[gate], limits[gate + 1], 3.54)
    }
    const forward = lodge.depth / 2 + lodge.apron
    // A4 has a north-facing entrance on the road between A4 and A5.
    // Its southern link ends inside the fence, as does the one in A5.
    const from = sitePoint(lodge, 0, id === 146 ? 40.33 : forward)
    const centre = sitePoint(lodge, 0, -29.1)
    const bed = gardens.find((b) => len(centre, [b.x, b.z]) < 1)
    if (bed) {
      const half = bed.depth / 2 + 1.78
      walk(2.73, from, sitePoint(lodge, 0, -29.1 + half))
      for (const s of [-1, 1]) {
        const side = s * (bed.width / 2 + 1.96)
        walk(
          2.08,
          sitePoint(lodge, 0, -29.1 + half),
          sitePoint(lodge, side, -29.1 + half),
          sitePoint(lodge, side, -29.1 - half),
          sitePoint(lodge, 0, -29.1 - half)
        )
      }
      cross(bed.x, acrossNorth(bed.x), bed.z - bed.width / 2 - 1.96)
      cross(bed.x, bed.z + bed.width / 2 + 1.96, limits[gate + 1])
    } else {
      const inner = sitePoint(lodge, 0, -lodge.depth / 2 - 2.12)
      walk(2.77, from, inner)
      if (lodge.yaw !== Math.PI) cross(inner[0], acrossNorth(inner[0]), limits[gate + 1])
    }
  }
  // North gatehouses, apartment forecourts and the two lawns in court 16.
  const northAisles = new Map(graduateCourts.map(({ x, lodge }) => [lodge, x + courtAisle.centre]))
  for (const id of [9, 171, 57, 174, 166]) {
    const b = buildings.find((q) => q.id === id).plan
    const inside = northAisles.has(id) ? [northAisles.get(id), b.z] : sitePoint(b, 0, -b.depth / 2 - 1.98)
    walk(2.76, inside, sitePoint(b, 0, b.depth / 2 + b.apron))
  }
  // The main crossing is west of the entrance. Leave the two western
  // lawns unpaved up to the iron fence. Court 14 already has a north lane.
  const { west, north, south, centre } = courtAisle
  for (const { x, north: id } of graduateCourts) {
    if (id !== 11) along(graduateAxis + north, x + west, x + 25.27, 3.41)
    along(graduateAxis + south, x + west, x + 25.27, 1.84)
    cross(x + centre, graduateAxis + north, graduateAxis + south, 5.07)
  }
  cross(-169.68, 456.54, 475.32, 2.41)
  for (const z of [456.54, 475.32]) along(z, -217.36, -169.68, 2.51)
  along(465.94, -169.68, -163.06, 2.64)
  for (const id of [58, 59]) {
    const b = buildings.find((q) => q.id === id)
    const { x, zmin, zmax, w } = bounds(b.geo.flat(2))
    for (const s of [-1, 1]) {
      const u = x + (s * w) / 4
      if (b.entryNorth) cross(u, 475.32, zmin - 1.74, 3.42)
      else cross(u, zmax + 1.74, 456.54, 3.42)
    }
  }
  return result
}
