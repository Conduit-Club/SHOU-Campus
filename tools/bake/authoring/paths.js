import { sitePoint } from './research-plan.js'
import source from '../assets/atlas.json' with { type: 'json' }
import { len } from './geometry.js'
import { northFootway } from './north-courts.js'

// Approach the open bridge end rather than running into a side parapet.
function bridgePoint(id, u, v) {
  const [, , x, z, degrees] = source.bridges.find((row) => row[0] === id)
  return sitePoint({ x, z, yaw: (degrees * Math.PI) / 180 }, u, v)
}

// Correct the survey centrelines shared by the map, paving and street
// population. In particular, do not extend roads across the new roofs or
// use centre-to-centre paths through the residence blocks.
function align([id, , , , path]) {
  switch (id) {
    case 1429654264:
      return [bridgePoint('ting', -16.73, 6.59), bridgePoint('ting', -18.84, 6.75), ...path.slice(1)]
    case 376532627:
      return [...path.slice(0, -1), bridgePoint('ting', -18.65, -6.72), bridgePoint('ting', -16.73, -6.54)]
    case 386834750:
      return [bridgePoint('ting', 16.73, 6.34), bridgePoint('ting', 18.74, 6.64), ...path.slice(1)]
    case 376546155:
      return [bridgePoint('west', 19.64, -6.53), bridgePoint('west', 21.8, -7.14), ...path.slice(2)]
    case 376546157:
      return [
        bridgePoint('yue', -18.74, -6.65),
        bridgePoint('yue', -20.95, -6.65),
        ...path.slice(1, -1),
        [413.53, -356.42],
      ]
    case 618745152:
      return [path[0], [185.19, 580.21], [174.5, 580.13], path.at(-1)]
    case 376532795:
      return [path[0], [205.52, 64.51], [185.83, 44.97], path.at(-1)]
    case 386836316:
      return [bridgePoint('ban', -20.43, 1.34), bridgePoint('ban', -18.28, 1.34)]
    case 386836321:
      return [
        ...path.slice(0, 2),
        bridgePoint('ban', -20.43, 1.34),
        bridgePoint('ban', -20.03, 7.04),
        ...path.slice(4),
      ]
    case 386836329:
      return [bridgePoint('ban', 20.08, -2.17), bridgePoint('ban', 18.97, -1.34), bridgePoint('ban', 18.25, -1.34)]
    case -2052:
      return [bridgePoint('ban', -20.03, 7.04), ...path.slice(2)]
    case -2051: {
      // Follow the two offset spans of Banyue Bridge.
      return [
        [-18.4, 1.34],
        [-1.5, 1.34],
        [1.5, -1.34],
        [18.4, -1.34],
      ].map(([u, v]) => bridgePoint('ban', u, v))
    }
    // Xuehai Road passes under the two public laboratory floors.
    case -2054:
      return [
        [-46, 190],
        [-46.97, 222],
        [-48.86, 254.91],
        [-48.89, 274.52],
        [-47, 298],
      ]
    // Use one carriageway per street. The earlier sketch of Jincheng Rd
    // overlapped three side roads and duplicated the centre markings.
    case -2055:
      return [
        [-131.75, 398.6],
        [60.06, 398.85],
        [182.4, 399.62],
        [300.89, 400.64],
        [307.29, 406.26],
      ]
    case 376530529:
      return path.slice(0, -1)
    case -2057:
      return [...path.slice(0, -1), [-238.12, -98.92], [-244.35, -93.69]]
    case 376532636:
      return [path[0], [-28.02, -255.46], [-26.93, -246.1], [-21.12, -237.54], [-12.2, -230.3], ...path.slice(5)]
    // Short return between compounds 13 and 14. The section in front of
    // B7 and B8 is a footway, not a second through street.
    case 376546853:
      return [
        [-221.24, -349.49],
        [-267.67, -349.52],
        [-290.54, -349.92],
      ]
    case 376546862:
      return [...path.slice(0, 6), [-289.26, -312.11], [-285.24, -307.76], [-280.02, -306.94], [-152.3, -306.56]]
    case -2074:
      return [
        [-249.84, -302.29],
        [-286.74, -302.43],
        [-287.92, -380.19],
        [-199.03, -380.62],
      ]
    case -2061:
      return [
        [-122.52, -186],
        [-122.44, -108],
        [-93, -105],
      ]
    case -2063:
      return [[47.22, -223.93], ...path.slice(1)]
    case 386834748:
      return [[-127.52, 398.61], [-127.41, 315.38], ...path.slice(2)]
    case 1507641502:
      return [
        [-47.88, 309.16],
        [-47.88, 326.48],
        [-45.74, 332.48],
        [-34.17, 338.01],
        [-34.01, 364.61],
        [-45.48, 371.73],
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
    case -2066:
      return null
    case -2080:
      return [[406.6, -351.1], [417.81, -338.66], ...path.slice(2)]
    case -2081:
      return [
        bridgePoint('ta', 11.32, -4.33),
        bridgePoint('ta', 13.64, -4.42),
        [469.81, 23.94],
        [487.92, 12.11],
        [508.12, 11.39],
        [513.16, 8.69],
        [525, -12],
      ]
    case 386835320:
      return [path[0], [-350.03, 290.46], [-365.59, 311.44], [-375.73, 345.45], ...path.slice(2)]
    // Follow the southern curve on the grass side of the track, then
    // keep to the shore east of the ship. The old diagonal crossed 8 lanes.
    case -2084:
      return [
        [-322.18, 442.04],
        [-313.19, 447.78],
        [-301.41, 453.74],
        [-289.25, 459.4],
        [-273.49, 462.22],
        [-255.57, 467.39],
        [-245.22, 471.89],
        [-235.16, 481.33],
        [-231.95, 492.91],
        [-233.68, 506.34],
        [-240.69, 520.64],
        [-243.48, 531.03],
        [-238.13, 539.8],
        [-227.28, 542.68],
        [-216, 532],
        [-209, 510],
      ]
    case -2085:
      return [
        [-327, 463],
        [-317.15, 486.53],
        [-302.76, 502.55],
        [-290.13, 508.47],
        [-284.59, 521.59],
        [-282.29, 540.78],
      ]
    case -2086:
      return [
        [-220.65, 465.74],
        [-255.57, 467.39],
        [-273.49, 462.22],
        [-276.13, 469.01],
        [-284.53, 487.06],
        [-291.88, 500.82],
        [-294.87, 506.34],
      ]
    case -2087:
      return [
        [60.06, 650.25],
        [60.34, 665.32],
        [61.35, 683.84],
        [62.91, 692.47],
        [73.52, 695.08],
        [87.69, 694.7],
      ]
    case -2088:
      return [
        [189.54, 585.96],
        [187.26, 598.64],
        [171.46, 613.54],
        [112.78, 670.22],
        [89.65, 693.58],
        [58, 720],
        [-26, 800],
        [-110, 863],
        [-186.44, 800.05],
        [-227.4, 762.18],
        [-250.41, 644.32],
        [-259.43, 581.86],
        [-267.95, 552.92],
        [-283.05, 538.51],
      ]
    case 1378255909:
      return [...path.slice(0, 12), [-219.38, 689.51], [-204.81, 690.32], [-200.14, 695.21], ...path.slice(12)]
    case 1378255910:
      return [...path.slice(0, 6), [-218.8, 689.46], [-225.48, 699.53], ...path.slice(7)]
    default:
      if (northFootway(id)) return path
      if (id <= -2089 && id >= -2532) return null
      return path
  }
}
// This layer-1 footbridge belongs to the park, independently of whether
// off-campus streets and their bridges are visible.
export const parkBridge = source.roads.find(([id]) => id === 1378255890)
function adjust(row) {
  const line = align(row)
  if (!line) return []
  if (line === row[4]) return [row]
  const [id, name, t, w, , , deck, level] = row
  return [[id, name, t, id === 376546853 ? 4.18 : w, line, 1, deck, level]]
}

// The repeated south courts have two or three accommodation rows. Fit
// paths into the space between adjacent rows and around each planted bed.
// Lodges have a clear central passage even before collision edges arrive.
export function campusPaths(rows, buildings, bounds, gardens) {
  const result = rows.flatMap(adjust)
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
    const lodge = group.find((b) => b.kind === 'lodge').plan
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
    const limits = [bars[0].zmin - 2.91]
    for (let i = 1; i < bars.length; i++) limits.push((bars[i - 1].zmax + bars[i].zmin) / 2)
    limits.push(bars.at(-1).zmax + 2.91)
    const west = Math.min(...bars.map((b) => b.xmin)) - 2.14
    const east = Math.max(...bars.map((b) => b.xmax)) + 2.14
    // The two eastern courts stop at the diagonal edge of Shangyuan Road.
    // The old rectangular loops ran through the retail arcades.
    const corner = group.some((b) => b.id === 69) ? 724 : group.some((b) => b.id === 76) ? 721 : Infinity
    for (const z of limits) {
      // Shallow dogleg in the break between the two north wings. The
      // entrance canopy posts on courts 4 and 5 sit in this narrow aisle.
      if (lodge.yaw === Math.PI && z === limits[1])
        walk(
          2.14,
          [west, z],
          [lodge.x - 7.4, z],
          [lodge.x - 4.21, z - 0.71],
          [lodge.x + 4.21, z - 0.71],
          [lodge.x + 7.4, z],
          [east, z]
        )
      else along(z, west, Math.min(east, corner - z))
    }
    cross(west, limits[0], limits.at(-1))
    cross(east, limits[0], Math.min(limits.at(-1), corner - east))
    if (corner < Infinity) walk(2.14, [east, corner - east], [corner - limits.at(-1), limits.at(-1)])
    for (const [i, bar] of bars.entries()) {
      for (const b of bar.blocks) {
        const { x, zmax } = bounds(b.geo.flat(2))
        if (b.kind === 'link') cross(x, limits[i], limits[i + 1], 3.37)
        if (b.kind === 'dorm' && limits[i + 1] - zmax > 2.41) cross(x, zmax + 1.59, limits[i + 1], 2.4)
      }
    }
    const gate = bars.findIndex((b) => b.blocks.some((k) => k.kind === 'lodge'))
    const forward = lodge.depth / 2 + lodge.apron
    const from = sitePoint(lodge, 0, forward)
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
      cross(bed.x, limits[gate], bed.z - bed.width / 2 - 1.96)
      cross(bed.x, bed.z + bed.width / 2 + 1.96, limits[gate + 1])
    } else {
      const inner = sitePoint(lodge, 0, -lodge.depth / 2 - 2.12)
      walk(2.77, from, inner)
      if (lodge.yaw !== Math.PI) cross(inner[0], limits[gate], limits[gate + 1])
    }
  }
  // North gatehouses, apartment forecourts and the two lawns in court 16.
  for (const id of [9, 171, 57, 174, 166]) {
    const b = buildings.find((q) => q.id === id).plan
    walk(2.76, sitePoint(b, 0, -b.depth / 2 - 1.98), sitePoint(b, 0, b.depth / 2 + b.apron))
  }
  // The western court already opens onto the east-west access road.
  // The eastern path narrows between the lodge and the B7 steps.
  along(-347.15, -218.56, -156.91)
  for (const [a, b, c, d, width] of [
    [-218.56, -156.91, -347.15, -328.21, 1.94],
    [-287.55, -227.1, -349.68, -330.36, 2.14],
  ]) {
    along(d, a, b, width)
    cross(a, c, d)
    cross(b, c, d)
  }
  for (const x of [-190.32, -264.27]) cross(x, -347.33, -329.22, 4.55)
  for (const x of [-192.15, -172.22]) cross(x, 456.54, 475.32, 2.41)
  for (const z of [456.54, 475.32]) along(z, -220.43, -170.47, 2.51)
  along(465.96, -172.22, -163.06, 2.64)
  return result
}
