import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { sides } from './details.js'
import { signMaterial } from './materials.js'
import { course, parapet, condensers, roundWindow } from './architecture.js'
import { arcRange, schoolWindow } from './lake-wings.js'
import { cornerTower, eastEnd } from './lake-tower.js'
import { fiveNorthCourt } from './five-parking.js'
import { schoolCourts } from './lake-courts.js'
import { lakePortals } from './lake-entries.js'
import {
  lakeRanges,
  galleryFive,
  archFive,
  rearLink,
  rearStair,
  rearEnd,
  rearRoom,
  rearBay,
  rearScreen,
  returns,
  screens,
} from './lakefront-plan.js'

const trim = 0xe6dfd0,
  sill = 0xbdb5ac,
  grey = 0x887f7a,
  frame = 0x454e52
function flatWing(g, part) {
  const { ring, h, base = 0.02 } = part
  g.prism('brick', ring, base, h - 0.63 - base, grey, 'roof', 0xafa99f)
  parapet(g, ring, h - 0.63, sill)
  course(g, ring, base, 0.28, 0.41, trim)
}
function louvres(g, x, w, top) {
  g.pane(x, 5.24, 0.18, w, top - 5.24, 0.12, frame)
  for (let y = 5.38; y < top; y += 0.327) g.trim(x, y, 0.38, w + 0.164, 0.075, 0.24, 0x9ba19d)
  for (const s of sides) g.trim(x + s * (w / 2 + 0.08), 5.16, 0.29, 0.095, top - 5, 0.28, sill)
}

// The stair projections are taller than the centre. The two narrow
// horizontal screens continue into the brickwork at each end.
function stairBays(g) {
  for (const part of returns) {
    flatWing(g, part)
    course(g, part.ring, 0.1, 4.41, 0.193, sill)
    course(g, part.ring, 4.42, 0.28, 0.61, trim)
    g.frame(part.x, part.z + part.d / 2, 0, () => {
      for (const h of [1.62, 5.67, 9.79]) schoolWindow(g, 0, h, 1.83, 2.32, 7)
      for (const s of sides) g.trim(s * 1.35, 4.71, 0.148, 0.48, 9.46, 0.52, grey)
      g.trim(0, 13.74, 0.1, 2.35, 0.32, 0.51, trim)
      g.trim(0, 14.47, 0.275, 2.24, 1.22, 0.52, sill)
      for (const u of [-0.72, -0.24, 0.24, 0.72]) g.trim(u, 14.69, 0.57, 0.36, 0.82, 0.17, trim)
      g.trim(0, 14.42, 0.33, 2.54, 0.207, 0.74, trim)
    })
  }
  for (const part of screens) {
    flatWing(g, part)
    const s = Math.sign(part.x - galleryFive.x)
    g.frame(part.x - 1.44 * s, part.z + part.d / 2, 0, () => {
      schoolWindow(g, 0, 1.63, 1.81, 2.37, 5)
      louvres(g, 0, 2.54, 12.97)
    })
    g.frame(part.x, part.z - part.d / 2, PI, () => {
      for (const u of [-0.73, 1.08]) for (const y of [1.64, 5.69, 9.89]) schoolWindow(g, u, y, 1.05, 2.35)
    })
  }
}

function rearCourt(g) {
  flatWing(g, rearRoom)
  flatWing(g, rearStair)
  flatWing(g, rearLink)
  flatWing(g, rearBay)
  flatWing(g, rearScreen)
  g.frame(rearEnd.x, rearEnd.z, rearEnd.yaw, () => {
    for (const u of [-4.42, 4.39]) condensers(g, u, -2.98, rearRoom.h - 0.63, 5, 0, 1.41)
    condensers(g, 0.79, 6.36, rearBay.h - 0.63, 1)
    g.frame(0, 8.32, 0, () => {
      g.pane(0.41, 1.73, 0.045, 0.88, 6.56, 0.094, frame)
      for (const y of [2.46, 4.71, 5.52, 7.68]) g.trim(0.41, y, 0.112, 0.88, 0.094, 0.11, sill)
      for (const u of [3.21, 4.37]) {
        g.trim(u, 0.61, 0.075, 0.069, 8.54, 0.16, frame)
        for (let j = 0; j < 18; j++) g.trim(u, 1.16 + j * 0.43, 0.142, 0.51, 0.068, 0.21, sill)
      }
    })
    g.frame(9.07, 0, PI / 2, () => {
      for (const y of [1.52, 5.79, 10.47]) schoolWindow(g, 1.91, y, 3.11, 2.33, 9, 3)
      for (const y of [1.52, 5.79]) schoolWindow(g, -3.64, y, 2.14, 2.31)
    })
    // At the third floor the end bay has an open drying terrace.
    // Only the lintel projects over the lower roof.
    g.frame(5.34, 1.4, 0, () => schoolWindow(g, 0, 10.44, 3.64, 2.42, 1, 4))
    g.trim(5.36, 13.73, 4.63, 7.66, 0.59, 0.41, grey)
    g.trim(5.36, 14.32, 4.63, 7.84, 0.1, 0.54, trim)
    g.trim(8.89, 13.74, 3.02, 0.39, 0.61, 3.35, grey)
    g.trim(8.89, 14.33, 3.02, 0.52, 0.09, 3.43, trim)
    g.trim(8.89, 10.16, 4.63, 0.41, 3.61, 0.41, grey)
    g.frame(-0.16, 4.79, 0, () => schoolWindow(g, 0, 10.51, 1.38, 2.09))
  })
  g.frame(
    rearStair.x - (rearStair.w / 2) * Math.cos(rearStair.yaw),
    rearStair.z + (rearStair.w / 2) * Math.sin(rearStair.yaw),
    rearStair.yaw - PI / 2,
    () => {
      for (const y of [1.62, 5.45, 9.37]) schoolWindow(g, 0.73, y, 1.47, 2.24, 2)
      louvres(g, -1.32, 1.62, 11.45)
    }
  )
  const { x, z, yaw, w, d } = rearLink
  g.frame(x, z, yaw, () => {
    g.frame(w / 2, 0, PI / 2, () => {
      for (const y of [1.67, 5.72])
        for (let j = -3; j <= 3; j++) schoolWindow(g, j * 3.95, y, 2.91, 2.42, j + 5, 3)
      g.trim(0, 8.25, 0.15, d - 0.07, 0.5, 0.7, trim)
      for (let j = -3; j <= 3; j++) g.trim(j * 3.95 + 1.88, 0.09, 0.127, 0.24, 8.31, 0.37, sill)
    })
    g.frame(-w / 2, 0, -PI / 2, () => {
      for (const j of [-1, 1]) schoolWindow(g, 3.42 + j * 2.61, 5.78, 4.55, 2.33, 3, 4)
      g.trim(3.42, 8.24, 0.134, 10.9, 0.45, 0.62, trim)
      g.frame(11.78, 0, 0, () => roundWindow(g, 2.83, 1.23))
      louvres(g, 11.78, 4.26, 8.29)
      louvres(g, -11.82, 5.78, 8.51)
    })
  })
}

function passages(g) {
  const { x, z, d, base } = galleryFive
  flatWing(g, galleryFive)
  stairBays(g)
  g.prism('stone', archFive.ring, base, archFive.h - base, trim)
  g.frame(x, z, 0, () => {
    // A narrow passage goes right through the building. Do not
    // carry a plaza-wide slab out across the roadside planting.
    // Stop the cross seams at the asphalt so the northernmost course
    // of paving stays out of the last car bay.
    const start = -298.85 - z,
      end = 23.67,
      middle = (start + end) / 2
    g.surface('paving', shape(0, middle, 11.38, end - start), 0.087, 0xbfb7ad)
    for (const s of sides) g.trim(s * 4.93, 0.087, middle, 0.19, 0.015, end - start, 0x82766b)
    for (let j = -3; j <= 7; j++) g.trim(0, 0.087, j * 3.26, 9.86, 0.01, 0.052, 0x928e85)
    g.frame(0, -d / 2, PI, () => {
      for (const s of sides) {
        const u = 5.02 * s
        g.trim(u, 0.084, 0.09, 0.68, base, 0.76, sill)
        g.trim(u, 0.083, 0.089, 0.92, 0.46, 0.94, grey)
        g.trim(u, base - 0.53, 0.11, 1.05, 0.56, 1, trim)
        g.gateBlock(u, 0.09, 0.76, 0.77)
        for (const y of [5.67, 9.83]) for (const j of [6.93, 8.49]) schoolWindow(g, s * j, y, 0.97, 2.57)
      }
      g.trim(0, base - 0.25, 0.61, 11.27, 0.34, 2.05, trim)
      g.trim(0, 5.13, 0.027, 10.33, 3.38, 0.15, sill)
      for (let j = -2; j <= 2; j++) schoolWindow(g, j * 1.96, 9.83, 1.46, 2.32, j + 3)
      for (const s of sides) schoolWindow(g, 2.49 * s, 5.69, 4.22, 2.27, 4, 4)
      for (const u of [-4.89, 0, 4.89]) g.trim(u, 4.63, 0.25, 0.327, 3.77, 0.58, trim)
    })
    for (const v of [-4.81, 0.38, 5.88])
      for (const s of sides) g.unit('illuminated', s * 3.24, base - 0.074, v, 1.39, 0.074, 0.25, 0xffedcb)
    for (const s of sides) condensers(g, 10.98 * s, 0, galleryFive.h - 0.63, 4, PI / 2, 1.67)
  })
  lakePortals(g)
}
export function northArc(g) {
  signMaterial(g.mats, 'lakeFive', '第五教学楼', '#554b3d', 'Microsoft YaHei,sans-serif', 18)
  g.group('第五教学楼 · 镜湖弧形翼楼', () => {
    for (const part of lakeRanges) arcRange(g, part)
  })
  g.group('第五教学楼 · 北院停车带', () => fiveNorthCourt(g))
  g.group('第五教学楼 · 后院门厅', () => rearCourt(g))
  g.group('第五教学楼 · 穿楼廊道', () => passages(g))
  g.group('第五教学楼 · 入口与花坛', () => schoolCourts(g))
  g.group('信息学院 · 低层附楼', () => eastEnd(g))
  g.group('信息学院 · 东端方塔', () => cornerTower(g))
}
