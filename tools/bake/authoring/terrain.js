import { Build, PI, TAU, cos, sin, spaced, offset, tint } from './geometry.js'
import { Kit, flat as levelGround, atlas, polyHit, shape, bounds } from './fabric.js'
import { campusOutline } from './campus-limit.js'
import { riversideLawn, paveLayer as levelRoad, pavingJoints } from './paving.js'
import { courtLevel, overCourts } from './north-levels.js'
import { westCycleCourts } from './ocean-court-plan.js'
import { driveLines } from './aquatic-plan.js'
import { eastPlots, flowerPlot } from './research-plan.js'
import { entrySteps } from './entry-steps.js'
import {
  jingMeadow,
  squareTrees,
  onSideCrossing,
  alongGate,
  sideGates,
  crossings,
  onCrossing,
  inTraffic,
} from './layout.js'
import { treeWells as apronWells } from './verges.js'
import { sixthForecourt } from './sixth-court.js'
import { powerRail, residenceBays } from './residence-bays.js'
import { cycleRows } from './parking.js'
import { canvas } from './materials.js'
import { patrolVessel } from './patrol-vessel.js'
import { tingPavilions } from './bridge-details.js'
import { mingTop } from './ming-levels.js'
import { mingDecks } from './ming-plan.js'
import { mingWalk } from './ming-walk.js'
import { yuanTop } from './yuan-plan.js'
import { bayWalk } from './ming-bay-walk.js'
import { bayWall } from './ming-bay-wall.js'
import { yuanApproach } from './yuan-approach.js'
import { northLevels } from './jing-lawn-plan.js'
import { jingWalk } from './jing-walk.js'
import { ganlanRoad } from './ganlan-road.js'
import { shuihuaStation } from './shuihua-station.js'
import { mottoWall } from './motto-wall.js'
import { upperBank, terraceReturn } from './plaza-plan.js'
import { northAt, chaohai } from './avenue-plan.js'
import { avenueWells, libraryPlaza } from './library-plaza.js'
import { heritage } from './heritage.js'
import { quayDecks, basinTop, onSill } from './quay-plan.js'
import { quayWalk } from './quay-walk.js'
import { spongePark } from './sponge-park.js'
import { collectionPoints } from './collection-points.js'
import { westTrackWalk } from './west-track.js'
import {
  parkWater,
  channel,
  fanEdge,
  westDeck,
  westFront,
  steppingDeck,
  stream as streamProfile,
  bankHeight,
  pondDistance,
} from './park-plan.js'
import { sculptures } from './art.js'
import { barriers, siteTrees, towerEntries } from './enclosure-plan.js'
const flat = overCourts(levelGround)
const paveLayer = overCourts(levelRoad)
const slopeTops = new Map([
  ...basinTop,
  ...yuanTop,
  ...mingTop,
  ...northLevels,
  ...terraceReturn.map(({ p, low }) => [p, low]),
])
const regions = atlas.water.map((p) => ({ p, ...bounds(p[0]) }))
export function wet(x, z) {
  return regions.some((r) => x >= r.xmin && x <= r.xmax && z >= r.zmin && z <= r.zmax && polyHit([x, z], r.p))
}
// The chart of soft ground shadows is calculated from the generated floor plans,
// tree radii and paving. No aerial imagery is sampled by the renderer.
export function shadeGround(lights) {
  const S = 3072,
    span = 1900,
    ox = -890,
    oz = -830
  const layer = canvas(S),
    ctx = canvas(S),
    dot = canvas(80),
    scale = S / span
  let t = dot.createRadialGradient(40, 40, 1, 40, 40, 40)
  t.addColorStop(0, '#000')
  t.addColorStop(0.47, 'rgba(0,0,0,.65)')
  t.addColorStop(1, 'rgba(0,0,0,0)')
  dot.fillStyle = t
  dot.fillRect(0, 0, 80, 80)

  function begin(g) {
    g.setTransform(scale, 0, 0, scale, -ox * scale, -oz * scale)
  }
  function draw(g, rings) {
    g.beginPath()
    for (const ring of rings) {
      g.moveTo(...ring[0])
      for (let i = 1; i < ring.length; i++) g.lineTo(...ring[i])
      g.closePath()
    }
    g.fill('evenodd')
  }
  function clear(g) {
    g.resetTransform()
    g.clearRect(0, 0, S, S)
    begin(g)
  }
  function shade(radius, opacity) {
    ctx.resetTransform()
    ctx.filter = 'blur(' + radius + 'px)'
    ctx.globalAlpha = opacity
    ctx.drawImage(layer.canvas, 0, 0)
    ctx.globalAlpha = 1
    ctx.filter = 'none'
    begin(ctx)
  }
  const lamp = canvas(64)
  t = lamp.createRadialGradient(32, 32, 0, 32, 32, 32)
  t.addColorStop(0, '#ff0000')
  t.addColorStop(0.4, 'rgba(255,0,0,.39)')
  t.addColorStop(1, 'transparent')
  lamp.fillStyle = t
  lamp.fillRect(0, 0, 64, 64)
  function update(o) {
    clear(ctx)
    ctx.fillStyle = 'white'
    ctx.fillRect(ox, oz, span, span)
    clear(layer)
    layer.fillStyle = 'black'
    for (const poly of atlas.water) draw(layer, poly)
    shade(3, 0.59)
    // The bank casts contact shade on the water, not on the raised
    // roadway above it. Preserve the later building and canopy shadows.
    for (const [, , x, z, angle, length, width] of atlas.bridges)
      draw(ctx, [shape(x, z, length + 0.18, width + 0.75, (angle * PI) / 180)])
    clear(layer)
    for (const b of atlas.buildings) if (!b.base) for (const poly of b.geo) draw(layer, poly)
    for (const { wings } of towerEntries) for (const ring of wings) draw(layer, [ring])
    shade(16, 0.3)
    shade(3, 0.51)
    clear(layer)
    layer.beginPath()
    for (const { points } of barriers) {
      layer.moveTo(...points[0])
      for (let i = 1; i < points.length; i++) layer.lineTo(...points[i])
    }
    layer.lineWidth = 0.85
    layer.strokeStyle = 'black'
    layer.stroke()
    shade(1.6, 0.36)
    if (o.forest) {
      ctx.globalAlpha = 0.66
      for (const [x, z, kind, h, width = 1] of siteTrees) {
        const r = h * width * (kind === 1 ? 0.37 : kind === 6 ? 1.1 : 0.56)
        ctx.drawImage(dot.canvas, x - r, z - r, 2 * r, 2 * r)
      }
      ctx.globalAlpha = 1
    }
    if (o.time !== 'day' && o.props) {
      for (const [x, z, r = 9, strength = 1] of lights) {
        ctx.globalAlpha = strength
        ctx.drawImage(lamp.canvas, x - r, z - r, 2 * r, 2 * r)
      }
      ctx.globalAlpha = 1
    }
  }
  return (flags) => {
    update(flags)
    return ctx.canvas
  }
}
// Stop the painted edge where it would run across a side street.
// Keep the original vertices and split at the two limits of each gap.
function edgePaint(g, id, points, y) {
  let stroke = [],
    last
  function flush() {
    if (last && last !== stroke.at(-1)) stroke.push(last)
    if (stroke.length > 1) g.strip('paint', stroke, 0.135, y, 0xd3cfc0)
    stroke = []
    last = undefined
  }
  for (let j = 1; j < points.length; j++) {
    const [x, z] = points[j - 1],
      [u, v] = points[j]
    const n = Math.ceil(Math.hypot(u - x, v - z) / 0.34)
    for (let i = 0; i < n; i++) {
      const a = x + ((u - x) * i) / n,
        b = z + ((v - z) * i) / n
      if (inTraffic(a, b, 0.39, id) || onCrossing(a, b, 0.43)) {
        if (last) flush()
        continue
      }
      last = [a, b]
      if (!stroke.length || i === 0) stroke.push(last)
    }
  }
  if (last) last = points.at(-1)
  flush()
}

export function makeTerrain(mats) {
  const a = new Build(mats),
    S = atlas.surfaces
  const grass = 0x9bac75
  a.group('滩地与草坪', () => {
    flat(a, 'lawn', S.grass, 0, grass)
    for (const [k, p] of atlas.land) {
      // Urban parcels have a landscaped ground treatment, with paving only around actual volumes.
      flat(
        a,
        k === 'parks' ? 'lawn' : 'soil',
        p,
        k === 'parks' ? 0.012 : 0.006,
        k === 'parks'
          ? 0x819859
          : k === 'industrial'
            ? 0xb1ad98
            : k === 'construction'
              ? 0xbda583
              : k === 'residential'
                ? 0x9eaa81
                : 0xbab6a8
      )
    }
    a.surface('soil', eastPlots, 0.013, 0x9d9678)
    a.surface('soil', flowerPlot, 0.015, 0x8c865b)
    // Subtle furrows on the small tilled rectangle next to the bays.
    for (let i = 0; i < 23; i++) {
      const t = i / 23,
        x = 205.77 + 35.64 * t,
        z = -414.82 + 4.57 * t
      a.surface(
        'soil',
        [
          [x, z],
          [x + 1.04, z + 0.14],
          [x - 1.6, z + 21.73 + t * 0.66],
          [x - 2.6, z + 21.56 + t * 0.66],
        ],
        0.017,
        i % 4 === 0 ? 0x8c795f : 0x857054
      )
    }
    for (const [sp, parts] of atlas.fields)
      flat(a, 'soil', parts, 0.022, sp.includes('soccer') ? 0x729453 : sp.includes('tennis') ? 0x638e80 : 0x988978)
    for (const [outer, ...holes] of atlas.water) {
      for (const path of [outer, ...holes]) {
        // The dry floor and the embankment are below the normal lawn.
        // Keep the old vertical mud face out of the two-level junction.
        const start = path.indexOf(upperBank[0])
        const end = path.indexOf(upperBank.at(-1))
        // The round pond has a sloping shore. Keep the separate
        // channel walls, meeting the slope on both sides of the inlet.
        const stream = path === parkWater
        const bank = stream
          ? channel
          : start < 0
            ? path
            : [...path.slice(Math.max(start, end)), ...path.slice(0, Math.min(start, end) + 1)]
        const closed = !stream && start < 0
        const elevation = (p, i) =>
          stream ? Math.min(streamProfile[i].low, bankHeight(pondDistance(p))) : (slopeTops.get(p) ?? 0)
        for (let i = 0; i < bank.length - (closed ? 0 : 1); i++) {
          const p = bank[i],
            q = bank[(i + 1) % bank.length]
          if (stream && westFront.includes(p) && westFront.includes(q)) continue
          if (onSill(p) && onSill(q)) continue
          const points = [
            [q[0], -1.48, q[1]],
            [p[0], -1.48, p[1]],
            [p[0], elevation(p, i), p[1]],
            [q[0], elevation(q, i + 1), q[1]],
          ]
          const color = [tint(0x524f43, 0.63), tint(0x524f43, 0.63), tint(0x979073, 1), tint(0x979073, 1)]
          a.face('bank', points, color)
        }
        if (!stream && Math.abs(path[0][0]) < 950 && Math.abs(path[0][1]) < 1020) {
          // A lake can have several stretches of exposed slope. Keep
          // the horizontal soil lip on the intervening level sections.
          const graded = (p) => slopeTops.has(p)
          const first = bank.findIndex(graded)
          if (first < 0) a.strip('soil', bank, 0.53, 0.017, 0x827858, closed)
          else {
            const points = closed ? [...bank.slice(first), ...bank.slice(0, first + 1)] : bank
            let line = [points[0]]
            for (const p of points.slice(1)) {
              if (graded(line.at(-1)) && graded(p)) {
                if (line.length > 1) a.strip('soil', line, 0.53, 0.017, 0x827858)
                line = []
              }
              line.push(p)
            }
            if (line.length > 1) a.strip('soil', line, 0.53, 0.017, 0x827858)
          }
        }
      }
    }
  })
  a.group('道路与街坊', () => {
    flat(a, 'soil', S.apron, 0.015, 0xb4b0a7)
    flat(a, 'paving', S.plaza, 0.022, 0xcac5bc)
    flat(a, 'paving', pavingJoints(atlas, siteTrees, campusOutline), 0.022, 0xc6bfb2)
    a.surface('lawn', riversideLawn, 0.026, 0x829652)
    paveLayer(a, 'paving', jingMeadow.level, 0.031, 0xd1c6b5)
    paveLayer(a, 'paving', S.lip, 0.038, 0xc3b8a6)
    // The verge of a main road stops at the mouth of each side road.
    // Draw the side road above it, including the lab's two returns.
    paveLayer(a, 'paving', S.edges, 0.044, 0xbeb9aa)
    paveLayer(a, 'asphalt', S.minor, 0.05, 0x918d87)
    flat(
      a,
      'asphalt',
      westCycleCourts.map((r) => [r]),
      0.052,
      0x777879
    )
    flat(a, 'paving', S.axis, 0.057, 0xe6d5bd)
    paveLayer(a, 'asphalt', S.asphalt, 0.064, 0x666769)
    flat(
      a,
      'asphalt',
      S.deck.filter(
        ([ring]) =>
          ring !== fanEdge &&
          ring !== westDeck &&
          ring !== steppingDeck &&
          !quayDecks.includes(ring) &&
          !mingDecks.some(([outline]) => ring === outline)
      ),
      0.073,
      0x858481
    )
  })
  ganlanRoad(a)
  const land = a.finish('临港 · 地表')
  const r = new Build(mats)
  r.group('路面标线', () => {
    flat(
      r,
      'paint',
      driveLines.map((ring) => [ring]),
      0.064,
      0xdaaf58
    )
    for (const [id, , type, w, path, local, bridge] of atlas.roads) {
      if (!['city', 'highway', 'ring', 'road'].includes(type) || w < 6.7 || path.length < 2) continue
      const far = type === 'highway' || type === 'city'
      const y = bridge ? 0.088 : 0.076
      if (far || type === 'ring' || w > 9) {
        for (const s of [-1, 1]) {
          const line = offset(path, s * (w / 2 - 0.34))
          if (local && !bridge) edgePaint(r, id, line, y)
          else r.strip('paint', line, 0.135, y, 0xd3cfc0)
        }
      }
      if (far) {
        const n = Math.max(2, Math.round(w / 3.65))
        for (let j = 1; j < n; j++)
          spaced(
            offset(path, (j / n - 0.5) * w),
            12,
            ([x, z], a) => {
              if (onSideCrossing(x, z, 2.6)) return
              r.surface('paint', shape(x, z, 0.18, 5, a), y + 0.002, 0xe6e1ce)
            },
            5
          )
      } else {
        spaced(
          path,
          7.9,
          ([x, z], a) => {
            if (
              // The final Fuxing Road dash would extend past the apron
              // and into the perpendicular public street.
              (id === 376577461 && alongGate(sideGates.three, x, z) > 14.7) ||
              (id === 376530524 && alongGate(sideGates.five, x, z) > -11) ||
              (id === -2049 && z > -69.08) ||
              (local && (wet(x, z) || inTraffic(x, z, 1.81, id) || onCrossing(x, z, 1.91))) ||
              onSideCrossing(x, z, 1.7)
            )
              return
            r.surface('paint', shape(x, z, 0.14, 3.3, a), y + 0.002, w >= 9 ? 0xe7c075 : 0xded9cc)
          },
          3
        )
      }
    }
    for (const { x, z, yaw, width, length } of crossings) {
      const n = Math.round(length / 0.88)
      r.frame(x, z, yaw, () => {
        for (let j = 0; j < n; j++)
          r.surface('paint', shape(0, ((j - (n - 1) / 2) * length) / n, width, 0.41), 0.087, 0xe7e2cb)
      })
    }
  })
  land.add(r.finish('城区路面标线'))
  return land
}
// Square wells in the west apron in DJI_0192, outside the two
// residential precincts and on the short approach at the tennis court.
function treeWells(g) {
  for (const [x, z] of apronWells) {
    g.surface('paving', shape(x, z, 1.42, 1.42), 0.088, 0xa29a8d)
    g.surface('garden', shape(x, z, 1.2, 1.2), 0.093, 0x747449)
  }
}
// The racks remain fixed when people and vehicles are hidden. Keep the
// knee-high retaining rail in the walk grid below the GLB section cut.
function cycleStands(g) {
  g.surface('paving', shape(227.69, 391.87, 70.43, 6.03), 0.074, 0xbdb7a9)
  // The trees stand between the low return fence and the first roof,
  // separate from the clear aisle between the two lines of shelters.
  g.surface('garden', shape(227.43, 386.99, 73.39, 2.8), 0.061, 0x829151)
  for (const { x, z, yaw, n, cover, width, depth, lift, outlets } of cycleRows) {
    const pale = cover === 'white'
    g.frame(
      x,
      z,
      yaw,
      () => {
        const half = width / 2
        if (cover !== 'white' && !lift)
          g.surface('paving', shape(0, 0, width + 0.34, depth + 0.18), 0.074, 0xb2ada0)
        if (cover) {
          const steel = pale ? 0x989e9a : 0x586a68
          const top = pale ? 0xe4e1d4 : cover === 'blue' ? 0x476984 : 0x49796f
          // Shallow transverse fall, one pair of eaves and open ends.
          g.trim(0, 2.26, 0, depth, 0.117, width, top, PI / 2, 0.076)
          for (const s of [-1, 1])
            g.trim(0, 2.24 - s * depth * 0.038, s * (depth / 2 - 0.04), width, 0.15, 0.084, steel)
          for (let i = 0; i <= n; i++) {
            const u = (i - n / 2) * 2.8
            g.trim(u, 0.073, -depth * 0.425, 0.083, 2.27, 0.083, steel)
            g.trim(u, 2.192, 0, depth - 0.11, 0.098, 0.081, steel, PI / 2, 0.076)
            g.trim(u, 0.074, -depth * 0.425, 0.148, 0.24, 0.151, 0x918e86)
          }
        }
        // Leave the non-roofed rows open to the sky. The two rails and
        // a narrow strip of paving stay put even at low occupancy.
        for (const h of [0.24, 0.52]) g.trim(0, h, -0.931, width, 0.039, 0.047, 0x808785)
        for (let i = 0; i <= n; i++) g.trim(i * 2.8 - half, 0.072, -0.931, 0.053, 0.501, 0.056, 0x686e6f)
        if (outlets) powerRail(g, width, outlets)
        g.gateBlock(0, -0.931, width + 0.1, 0.22)
      },
      courtLevel(x, z) + lift
    )
  }
}

// DJI_0193, looking east. A muted blue court with two inlaid starfish,
// a raised red stage at the end and small tree pits along both sides.
function haixingSquare(g) {
  g.surface('pavers', shape(120.94, 417.92, 99.38, 18.61), 0.055, 0xa6b8bc)
  for (const s of [-1, 1]) {
    g.surface('paint', shape(120.94, 417.92 + s * 9.27, 99.38, 0.23), 0.062, 0xbfa292)
    g.surface('paint', shape(120.94 + s * 49.59, 417.92, 0.21, 18.41), 0.063, 0xbfa292)
  }
  for (const [x, z, r, yaw] of [
    [121.4, 417.17, 6.46, -0.26],
    [147.51, 414.05, 2.69, 0.7],
  ]) {
    g.frame(x, z, yaw, () => {
      const pt = (angle, d) => [r * d * sin(angle), r * d * cos(angle)]
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5
        const tip = pt(a, 1)
        for (const s of [-1, 1]) {
          const elbow = pt(a + (s * PI) / 5, 0.34)
          g.surface('pavers', [[0, 0], tip, elbow], 0.066, s === 1 ? 0xb47d70 : 0xc18d7e)
          g.surface('paint', [[0, 0], pt(a, 0.98), pt(a + (s * PI) / 5, 0.062)], 0.073, 0xf2debd)
        }
      }
    })
  }
  for (const [x, z] of squareTrees) {
    g.surface('paving', shape(x, z, 2.09, 1.91), 0.067, 0x85786b)
    g.surface('garden', shape(x, z, 1.75, 1.57), 0.078, 0x788952)
  }
  g.frame(176.29, 417.92, -PI / 2, () => {
    entrySteps(g, { width: 11.88, front: 5.67, count: 5, top: 0.783, run: 0.32, rails: false, landing: 0x994439 })
    g.trim(0, 0.783, -0.04, 10.11, 6.26, 0.78, 0xaea8a2)
    g.trim(0, 1.41, 0.38, 9.85, 5.45, 0.18, 0x444748)
    g.pane(0, 1.51, 0.5, 9.65, 5.25, 0.12, 0x252b31)
    g.trim(0, 7.04, 0.01, 10.38, 0.18, 1.11, 0xded8cb)
    for (const s of [-1, 1]) g.trim(s * 5.03, 0.06, 0.17, 0.19, 6.96, 0.83, 0xccc4b5)
    g.guard([-6, 0], [6, 0])
  })
}

export function makeCommons(mats) {
  const g = new Kit(mats)
  const line = (points, w, c, y = 0.083) => {
    if (points.length < 4) {
      g.strip('paint', points, w, y, c)
      return
    }
    let stroke = []
    function flush() {
      if (stroke.length > 1) g.strip('paint', stroke, w, y, c)
      stroke = []
    }
    spaced(points, 1.4, (p) => {
      if (wet(...p)) flush()
      else stroke.push(p)
    })
    flush()
  }
  const signs = [1, -1]
  sixthForecourt(g)
  westTrackWalk(g)
  collectionPoints(g)
  shuihuaStation(g)
  libraryPlaza(g)
  mottoWall(g)
  jingWalk(g)
  mingWalk(g)
  yuanApproach(g)
  bayWall(g)
  bayWalk(g)
  tingPavilions(g)
  g.group('图文广场与花坛', () => {
    avenueWells(g)
    for (const s of signs) {
      line(offset([northAt(0, chaohai.south), ...atlas.axis.filter(([x, z]) => x < 315)], s * 14), 0.64, 0x7a7167)
    }
    spaced(
      atlas.axis,
      8.7,
      ([x, z], a) => {
        if (x > 315 || wet(x, z)) return
        g.frame(x, z, a, () => {
          for (const s of signs) g.surface('paint', shape(s * 11.26, 0, 5.96, 0.234), 0.086, 0xb6afa0)
        })
      },
      3
    )
    g.frame(5, 26, -PI / 2, () => sculptures(g))
  })
  heritage(g)
  spongePark(g)
  quayWalk(g)
  patrolVessel(g)
  g.group('明湖 · 试验水面', () => {
    // One four-cell frame on the main lake, west of the library.
    g.frame(-118.94, 68.42, 0.087, () => {
      for (const s of [-1, 0, 1]) {
        g.trim(s * 5.79, -1.291, 0, 0.41, 0.23, 11.98, 0x9eb7cc)
        g.trim(0, -1.278, s * 5.79, 11.98, 0.23, 0.41, 0x9eb7cc)
      }
    })
  })
  g.group('海星广场 · 拼花与舞台', () => haixingSquare(g))
  g.group('学生公寓 · 两排停车带', () => residenceBays(g))
  g.group('自行车棚与停车架', () => cycleStands(g))
  g.group('生活区 · 路树方池', () => treeWells(g))
  return g.finish('公共空间')
}
