import { atMotto, lookout, lookoutStairs, stairLength, stairPoint, flight, returns } from './motto-plan.js'
import { atlas } from './fabric.js'
import { secondBooths, thirdBooths, thirdGate } from './north-courts.js'
import { campusOutline, perimeter } from './campus-limit.js'
import {
  ballCourts,
  courts,
  eastEntries,
  fieldPaths,
  facilities,
  poolWater,
  sportsFences,
  towerEntries,
} from './enclosure-plan.js'
import {
  squareRim,
  lakeLink,
  inletFloor,
  lowerRim,
  terraceOpening,
  terraceBeds,
  longBed,
  libraryBeds,
  galleryBeds,
  gardenBeds,
  arcLawn,
  eastBed,
  stoneBed,
} from './plaza-plan.js'
import { rectangle } from './research-plan.js'
import { PI } from './geometry.js'
import {
  athletics,
  trackEdge,
  westFlag,
  eastFlag,
  gateSix,
  gateOne,
  sideGates,
  ganlanOpening,
  driveOutline,
  junctionRoad,
  fromJunction,
  theatreDrive,
  theatreSite,
} from './layout.js'
export function baseMap(size, span, x, z, withCity) {
  const map = document.createElement('canvas')
  map.width = map.height = size
  const g = map.getContext('2d')
  g.fillStyle = '#dbe2d5'
  g.fillRect(0, 0, size, size)
  const k = size / span
  g.setTransform(k, 0, 0, k, size / 2 - x * k, size / 2 - z * k)
  function path(pts) {
    g.moveTo(...pts[0])
    for (let j = 1; j < pts.length; j++) g.lineTo(...pts[j])
  }
  function poly(ps, c) {
    g.fillStyle = c
    for (const rings of ps) {
      g.beginPath()
      for (const p of rings) {
        path(p)
        g.closePath()
      }
      g.fill('evenodd')
    }
  }
  poly([[campusOutline]], '#f1f3dc')
  for (const [, , t, w, p, local] of atlas.roads) {
    if (t === 'path' && (!local || withCity)) continue
    g.lineWidth = Math.max(w * 1.19, 1.32 / k)
    g.strokeStyle = local ? '#ffffff' : '#f9fbf7'
    g.beginPath()
    path(p)
    g.stroke()
  }
  poly([[junctionRoad.map(([u, v]) => fromJunction(u, v))]], '#ffffff')
  g.save()
  g.translate(gateOne.x, gateOne.z)
  g.rotate(-gateOne.yaw)
  poly([[driveOutline()]], '#ffffff')
  g.fillStyle = '#aed097'
  g.fillRect(-4.74, -27.97, 9.48, 28.52)
  g.fillStyle = '#8e9e9b'
  for (const s of [-1, 1]) g.fillRect(s * gateOne.pavilion - gateOne.w / 2, -gateOne.d / 2, gateOne.w, gateOne.d)
  g.restore()
  g.save()
  g.translate(sideGates.two.x, sideGates.two.z)
  g.rotate(-sideGates.two.yaw)
  poly([[ganlanOpening]], '#ffffff')
  g.fillStyle = '#8e9e9b'
  for (const [u, w] of secondBooths) g.fillRect(u - w / 2, -2.86, w, 5.72)
  g.fillStyle = '#a1b4be'
  g.fillRect(-5.37, -6.47, 10.74, 12.94)
  g.restore()
  g.save()
  g.translate(thirdGate.x, thirdGate.z)
  g.rotate(-thirdGate.yaw)
  g.fillStyle = '#8e9e9b'
  for (const [u, w] of thirdBooths) g.fillRect(u - w / 2, -2.3, w, 4.6)
  g.restore()
  g.save()
  g.translate(...fromJunction(0, gateSix.gate))
  g.rotate(-gateSix.yaw)
  g.fillStyle = '#8e9e9b'
  for (const s of [-1, 1]) g.fillRect(s * 10.4 - 5.18, -2.46, 10.36, 4.92)
  g.fillStyle = '#a1b4be'
  g.fillRect(-5.24, -2.3, 10.48, 4.6)
  g.restore()
  g.save()
  g.translate(theatreSite.x, theatreSite.z)
  g.rotate(-theatreSite.yaw)
  g.strokeStyle = '#ffffff'
  g.lineWidth = 6.2
  g.beginPath()
  path(theatreDrive)
  g.stroke()
  g.restore()
  poly(atlas.water, '#83c6cd')
  poly([[squareRim]], '#e3e1d4')
  poly([[terraceOpening]], '#cdc4b4')
  poly([[inletFloor]], '#c6bda9')
  poly([[lowerRim]], '#af8869')
  g.strokeStyle = '#af8869'
  g.lineWidth = 2.52
  g.beginPath()
  path(lakeLink)
  g.stroke()
  poly(
    [
      ...libraryBeds,
      ...terraceBeds,
      longBed,
      ...galleryBeds.map(rectangle),
      ...gardenBeds.map(rectangle),
      arcLawn,
      eastBed,
    ].map((p) => [p]),
    '#a1bf85'
  )
  poly([[stoneBed]], '#aa8d73')
  const aboveLake = (points) => points.map(([u, v]) => atMotto(u, v))
  poly([[aboveLake(lookout)]], '#b6b6a7')
  for (const stair of lookoutStairs) {
    const half = flight.width / 2
    const steps = [
      [-half, 0],
      [half, 0],
      [half, stairLength],
      [-half, stairLength],
    ].map(([x, z]) => stairPoint(stair, x, z))
    poly([[aboveLake(steps)]], '#c7c4b6')
  }
  g.lineWidth = 1.25
  g.strokeStyle = '#807769'
  for (const wing of returns) {
    g.beginPath()
    path(aboveLake(wing))
    g.stroke()
  }
  g.strokeStyle = '#f9f8e7'
  for (const [, , x, z, a, L, w] of atlas.bridges) {
    g.lineWidth = w
    const c = Math.cos((a * PI) / 180) * L * 0.5,
      s = Math.sin((a * PI) / 180) * L * 0.5
    g.beginPath()
    g.moveTo(x - c, z + s)
    g.lineTo(x + c, z - s)
    g.stroke()
  }
  g.strokeStyle = '#ffffff'
  g.lineWidth = 3.3
  g.beginPath()
  for (const { from, to } of [...eastEntries, ...fieldPaths]) path([from, to])
  for (const { x, pavement, landing } of towerEntries)
    path([
      [x, pavement],
      [x, landing],
    ])
  g.stroke()
  for (const [, , , ps] of atlas.town) poly(ps, '#bcc5bd')
  for (const b of atlas.buildings) poly(b.geo, b.id === 18 ? '#245e6a' : '#8e9e9b')
  for (const { wings } of towerEntries)
    poly(
      wings.map((ring) => [ring]),
      '#8e9e9b'
    )
  const { sprint, west } = athletics
  g.fillStyle = '#c28070'
  g.fillRect(
    west[0] - trackEdge,
    west[1] + sprint.start,
    trackEdge - athletics.radius + athletics.runoff,
    sprint.end - sprint.start
  )
  poly([[poolWater]], '#83c6cd')
  g.fillStyle = '#b4a493'
  for (const { x, z, width, depth } of [westFlag, eastFlag]) g.fillRect(x - width / 2, z - depth / 2, width, depth)
  for (const [x, z] of [athletics.east, athletics.west]) {
    for (const radius of [trackEdge, athletics.radius]) {
      const half = athletics.straightHalf + radius
      g.fillStyle = radius === trackEdge ? '#c28070' : '#b5cd8d'
      g.beginPath()
      g.roundRect(x - radius, z - half, radius * 2, half * 2, radius)
      g.fill()
    }
  }
  g.fillStyle = '#a6bf85'
  for (const { x, z, w, d, kind } of ballCourts) if (kind !== 'pool') g.fillRect(x - w / 2, z - d / 2, w, d)
  function outlines(lines, color, width) {
    g.strokeStyle = color
    g.lineWidth = width
    g.beginPath()
    for (const { points } of lines) path(points)
    g.stroke()
  }
  outlines(perimeter, '#548675', 2.08)
  outlines(
    perimeter.filter((edge) => edge.kind === 'closed'),
    '#9f4a38',
    3.2
  )
  if (!withCity) {
    outlines(courts, '#748d82', 1.19)
    outlines(sportsFences, '#477c73', 1.35)
    outlines(facilities, '#859580', 1.15)
  }
  return map
}
