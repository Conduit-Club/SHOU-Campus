import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { hip, sides } from './details.js'
import { signMaterial, sign } from './materials.js'
import { course, edges, parapet } from './architecture.js'
import { facultyWing, doorway, terracePlant } from './faculties.js'
import { lakeRanges, lakeEntries, galleryFive, rearLink, endRooms, stairTower, returns } from './lakefront-plan.js'

const trim = 0xe6dfd0,
  sill = 0xbdb5ac,
  grey = 0x7e7977,
  frame = 0x4b5155,
  glass = 0x344955
function lowerWing(g, { ring, h, base }, floors, enclosed = false) {
  const bottom = base || 0.08
  const roof = h - 0.63
  const step = (roof - bottom) / floors
  g.prism('brick', ring, bottom, roof - bottom, grey, 'roof', 0xafa99f)
  parapet(g, ring, roof, sill)
  course(g, ring, bottom, 0.46, 0.58, trim)
  course(g, ring, roof - 0.33, 0.33, 0.75, trim)
  edges(g, ring, (l, i) => {
    if (l < 3 || (enclosed && i % 2)) return
    const n = Math.max(1, Math.floor(l / 3.28))
    const pitch = (l - 0.86) / n
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * pitch
      const w = pitch * (base ? 0.92 : 0.63)
      g.trim(u - pitch / 2, bottom + 0.34, 0.09, 0.38, roof - bottom - 0.6, 0.51, sill)
      for (let k = 0; k < floors; k++) {
        const y = bottom + step * k + 0.92
        g.trim(u, y - 0.16, 0.09, w + 0.22, step - 1.19, 0.24, trim)
        g.unit((k * 7 + j) % 16 === 6 ? 'hot' : 'pane', u, y, 0.23, w, step - 1.46, 0.11, glass)
        g.trim(u, y, 0.28, 0.073, step - 1.46, 0.072, frame)
        g.trim(u, y + step - 2, 0.28, w, 0.079, 0.073, frame)
        g.trim(u, y - 0.22, 0.29, w + 0.27, 0.18, 0.32, sill)
      }
    }
  })
}

function cornerTower(g) {
  const { x, z, yaw, w, d, h, ring } = stairTower
  const cornice = h - 1.89
  g.prism('brick', ring, 0.08, 15.6, grey)
  g.prism('stone', ring, 15.68, cornice - 15.68, trim)
  for (const y of [0.17, 15.4, 19.68, 23.36, cornice - 0.4]) course(g, ring, y, 0.44, 0.87, trim)
  edges(g, ring, (l) => {
    for (const s of sides) {
      g.trim(s * (l / 2 - 0.31), 0.21, 0.07, 0.62, 19.72, 0.62, sill)
      g.pane(s * 2.52, 20.43, 0.12, 0.65, 2.32, 0.18, frame)
    }
    for (let j = -2; j <= 2; j++) {
      g.pane(j * 1.56, 24.11, 0.1, 1.06, 2.72, 0.18, glass)
      g.trim(j * 1.56, 24.03, 0.23, 1.37, 0.15, 0.63, sill)
    }
    g.pane(0, 1.19, 0.11, 4.5, 17.76, 0.14, glass)
    for (let j = -1; j <= 1; j++) g.trim(j * 1.52, 1.19, 0.21, 0.098, 17.76, 0.18, sill)
    for (let j = 1; j <= 4; j++) g.trim(0, j * 3.89, 0.22, 4.87, 0.55, 0.32, sill)
  })
  g.frame(x, z, yaw, () => {
    hip(g, 0, 0, w + 1.57, d + 1.57, cornice, 1.73, 4.21, 4.14, 0x45464b)
    g.trim(0, h - 0.16, 0, 1.46, 0.16, 1.46, frame)
  })
}

// The tower and the two staircase returns carry separate roofs. The
// paved walk continues through the central opening, under three storeys.
function passages(g) {
  const { x, z, d, base } = galleryFive
  lowerWing(g, galleryFive, 3, true)
  lowerWing(g, rearLink, 2)
  for (const room of returns) lowerWing(g, room, 4)
  g.frame(x, z, 0, () => {
    g.surface('paving', shape(0, 6.3, 24.55, 39.43), 0.087, 0xbfb7ad)
    for (const s of sides) {
      g.trim(s * 4.93, 0.089, 6.3, 0.19, 0.016, 39.45, 0x82766b)
      g.frame(0, (s * d) / 2, s < 0 ? PI : 0, () => {
        for (const j of [-3, -2, 2, 3]) {
          const u = j * 3.8
          g.trim(u, 0.08, 0.19, 0.68, base, 0.71, sill)
          g.trim(u, 0.1, 0.19, 0.91, 0.45, 0.89, grey)
          g.trim(u, base - 0.51, 0.19, 1.04, 0.54, 0.95, trim)
        }
        g.trim(0, base - 0.25, 0.61, 15.17, 0.34, 2.05, trim)
        g.trim(0, base - 0.34, 1.63, 9.84, 0.94, 0.22, 0x554f49)
        sign(g, 'lakeFive', 0, base - 0.2, 1.756, 3.37, 0.66)
        for (const i of [-1, 1]) g.unit('illuminated', i * 3.24, base - 0.31, 0.85, 1.39, 0.054, 0.29, 0xffedcb)
      })
    }
    for (let j = -3; j <= 7; j++) g.trim(0, 0.09, j * 3.26, 9.87, 0.012, 0.064, 0x928e85)
  })
  g.frame(rearLink.x, rearLink.z, rearLink.yaw, () => {
    g.surface('paving', shape(0, 0, 14.34, 25.71), 0.091, 0xb5afa7)
    for (const s of sides)
      for (const t of sides) {
        g.trim(s * 5.71, 0.08, t * 8.8, 0.69, 4.55, 0.71, sill)
        g.trim(s * 5.71, 0.09, t * 8.8, 1.02, 0.48, 0.96, grey)
      }
  })
}
export function northArc(g) {
  signMaterial(g.mats, 'lakeFive', '第五教学楼', '#ffefcd', 'Microsoft YaHei,sans-serif', 18)
  g.group('第五教学楼 · 镜湖弧形翼楼', () => {
    for (const range of lakeRanges) {
      facultyWing(g, 29, [range.ring], [range])
      // Narrow vertical piers between the chord windows.
      for (const [x, z] of range.ring) g.cyl('brick', x, 0.46, z, 0.275, 15.17, grey, 8)
    }
    for (const room of endRooms) lowerWing(g, room, Math.round(room.h / 4))
    const { x, z, yaw } = endRooms[0]
    terracePlant(g, x, z, yaw + PI / 2, 4)
    for (const [id, entry] of lakeEntries) {
      const title = id === 'it' ? '信息学院' : '爱恩学院'
      signMaterial(g.mats, 'lake' + id, title, '#f8ecd3', 'Microsoft YaHei,sans-serif', 18)
      doorway(g, 'lake' + id, entry, 2.51)
    }
  })
  g.group('第五教学楼 · 穿楼廊道', () => passages(g))
  g.group('信息学院 · 东端方塔', () => cornerTower(g))
}
