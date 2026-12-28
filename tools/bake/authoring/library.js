import { Build, PI, cos, sin, offset } from './geometry.js'
import { C, sign, signMaterial } from './materials.js'
import { tower, HEIGHT, TOWER_Y } from './tower.js'
import { libraryDoors } from './library-doors.js'
import { podium } from './podium.js'
import { readingPlan, archiveColumns, readingDoor, readingStairs, archiveStairs } from './library-plan.js'
import { sides, windows, parapet, skylight, moon, rails, keyGrid, plantPot } from './details.js'

function historyHall(g) {
  signMaterial(g.mats, 'history', '校史馆', '#eee2c3', 'KaiTi, STKaiti, serif', 20)
  const b = (...p) => g.box(...p)
  // The east-west campus street continues below the clear-span third storey.
  g.frame(-20.62, 0, 0, () => {
    g.group('校史馆 · 架空层与连廊', () => {
      b('brick', 0, 0.075, 33.35, 21.12, 5.39, 14.02, C.brick)
      b('brick', 0, 0.076, 70.98, 21.12, 5.4, 14.86, C.brick)
      b('stone', 0, 0.12, 70.98, 21.33, 0.78, 15, C.stone)
      b('stone', 0, 0.12, 33.35, 21.33, 0.78, 14.03, C.stone)
      b('stone', 0, 5.26, 51, 22.29, 0.85, 61.72, C.sand)
      b('solid', 0, 5.17, 51, 21.89, 0.16, 61.83, 0x978674)
      b('glass', 0, 6.08, 49.31, 21.16, 3.83, 61.64, C.teal)
      for (let s of sides) {
        for (const z of archiveColumns) {
          b('brick', s * 9.93, 0.08, z, 1.13, 5.3, 1.31, C.brick)
          b('stone', s * 9.93, 4.73, z, 1.28, 0.56, 1.5, C.stone)
          b('stone', s * 9.93, 0.083, z, 1.23, 0.56, 1.47, C.stone)
        }
        g.frame(s * 10.58, 49.31, (s * PI) / 2, () => {
          windows(g, 0, 6.13, 0.04, 60.65, 3.49, 38, { tone: 0x405965, transom: 0.78, panes: 2, bar: 0.09 })
          for (let j = 0; j < 4; j++) b('metal', 0, 8.34 + j * 0.32, 0.172, 60.86, 0.067, 0.13, C.bars)
          for (let i = 0; i <= 8; i++) {
            const x = (i - 4) * 7.553
            b('metal', x, 6.09, 0.153, 0.18, 3.65, 0.25, C.bronze)
          }
          b('stone', 0, 9.55, 0.01, 61.17, 0.55, 0.66, C.sand)
          b('metal', 0, 9.44, 0.12, 61.09, 0.115, 0.38, C.bronze)
        })
        g.frame(s * 10.58, 33.39, (s * PI) / 2, () =>
          windows(g, 0, 1.06, 0.03, 11.17, 3.91, 7, { tone: C.teal, transom: 0.71 })
        )
        g.frame(s * 10.58, 70.93, (s * PI) / 2, () =>
          windows(g, 0, 1.44, 0.06, 11.74, 2.68, 6, { tone: C.teal, transom: 0.7 })
        )
        g.frame(0, s === 1 ? 40.41 : 63.53, s === 1 ? 0 : PI, () => {
          windows(g, 0, 0.23, 0.07, 17.51, 4.82, 12, { tone: C.teal, transom: 0.69 })
          for (let i = -2; i <= 2; i++) b('stone', i * 4.6, 0.12, 0.11, 0.49, 4.98, 0.58, C.base)
        })
        for (let i = 0; i < 5; i++) b('light', s * 5.4, 5.09, 42.51 + i * 4.35, 1.58, 0.09, 0.29, 0xffefca)
      }
      // Stair enclosure tapering into the end façade.
      for (let s of sides)
        g.frame(s * 11.02, 72.91, (s * PI) / 2, () => {
          const v = s
          const a = [
            [-7.23, 0.096],
            [7.23, 0.096],
            [7.23, 1.22],
            [0.09, 5.52],
            [-7.23, 5.52],
          ]
          const profile = v === 1 ? a : a.map(([x, y]) => [-x, y])
          g.wall('brick', profile, [], 0.02, 0.93, C.brick)
          g.beam('stone', [0.09 * v, 5.54, 0.06], [7.25 * v, 1.22, 0.06], 1.08, 0.21, C.sand)
          b('stone', v * -3.57, 5.5, 0.03, 7.43, 0.19, 1.06, C.sand)
          for (let i = -1; i <= 1; i++)
            windows(g, -3.64 * s + i * 2.42, 1.19, 0.53, 1.31, 1.77, 1, { tone: C.teal })
        })
    })
    g.group('校史馆 · 石材窗楣及瓦面', () => {
      b('stone', 0, 9.94, 44.75, 22.82, 4.41, 57.71, C.sand)
      b('metal', 0, 10.16, 44.75, 23.14, 0.113, 57.9, C.bronze)
      for (const s of sides)
        g.frame(s * 11.41, 44.76, (s * PI) / 2, () => {
          for (let j = -11; j <= 11; j++) {
            let w = Math.abs(j) > 8 ? 1.54 : 1.19
            let x = j * 2.353
            b('stone', x, 10.75, 0.039, w + 0.31, 2.63, 0.17, C.stone)
            windows(g, x, 10.91, 0.183, w, 2.25, 1, {
              tone: 0x304f5e,
              frame: C.bronze,
              transom: 0.79,
              bar: 0.065,
              border: 0.073,
              sill: true,
            })
            b('stone', x, 13.15, 0.21, w + 0.28, 0.135, 0.41, C.stone)
          }
          b('solid', 0, 13.69, 0.089, 57.59, 0.081, 0.22, C.base)
          b('stone', 0, 14.03, 0.05, 57.95, 0.46, 0.53, C.trim)
          for (let i = -16; i <= 16; i++) b('metal', i * 1.77, 14.41, 0.095, 0.115, 0.24, 0.29, C.alu)
          b('metal', 0, 14.65, 0.12, 57.98, 0.135, 0.37, C.zinc)
        })
      b('roof', 0, 14.35, 44.82, 22.35, 0.24, 57.7, 0x37373d)
      for (let i = -4; i <= 4; i++) b('metal', i * 2.35, 14.59, 44.7, 0.045, 0.037, 57.37, 0x56565a)
      b('stone', 0, 13.84, 73.12, 23.1, 0.96, 1, C.sand)
      b('metal', 0, 14.8, 73.14, 23.36, 0.17, 0.94, C.zinc)
      const pt = (x, t, o = 0) => [x, 14.08 - 3.58 * t + o, 73.56 + 8.56 * t]
      for (let i = -1; i <= 1; i++) {
        const l = i === -1 ? -11.44 : i === 0 ? -1.58 : 1.58,
          r = i === 1 ? 11.44 : i === 0 ? 1.58 : -1.58
        const t = i === 0 ? 0.42 : 1
        g.face('roof', [pt(l, 1), pt(r, 1), pt(r, t === 1 ? 0 : t), pt(l, t === 1 ? 0 : t)], C.tile, [
          l,
          0,
          r,
          0,
          r,
          8.6,
          l,
          8.6,
        ])
      }
      g.face('roof', [pt(-1.6, 0.43), pt(1.6, 0.43), pt(1.6, 0), pt(-1.6, 0)], C.tile)
      for (let s of sides) {
        const a = pt(s * 11.43, 0),
          f = pt(s * 11.43, 1)
        g.face('roof', [a, f, [s * 11.43, 10.5, 73.56]], C.stone)
        g.beam('stone', pt(s * 11.46, 0, 0.09), pt(s * 11.46, 1, 0.09), 0.3, 0.25, C.sand)
        g.beam('stone', pt(s * 1.64, 0.42, 0.09), pt(s * 1.64, 1, 0.09), 0.19, 0.23, C.stone)
      }
      b('stone', 0, 12.47, 77.19, 3.49, 0.18, 0.37, C.sand)
      b('stone', 0, 9.48, 81.8, 23.49, 1.12, 0.79, C.sand)
      b('metal', 0, 9.27, 81.64, 23.73, 0.22, 1.29, C.bronze)
      b('solid', 0, 9.34, 77.41, 23.42, 0.42, 9.16, C.stone)
      windows(g, 0, 6.07, 80.24, 20.6, 3.31, 13, { tone: C.teal, panes: 2, transom: 0.75 })
      for (let i = -2; i <= 2; i++) b('stone', i * 5.39, 5.59, 81.09, 0.64, 3.84, 0.77, C.sand)
      rails(g, [-10.7, 81.75], [10.7, 81.75], 5.9, 1.04, 0.055, C.bronze)
    })
    g.group('校史馆 · 月洞门', () => {
      for (const [u, v, w, d, top] of archiveStairs)
        b('stone', u, 0.09, v, w, top - 0.09, d, top > 0.3 ? C.pave : C.lightPave)
      for (let s of sides) {
        b('stone', s * 9.73, 0.043, 80.09, 3.51, 0.54, 4.38, C.stone)
        b('stone', s * 6.97, 0.046, 79.48, 3.68, 0.429, 3.32, C.stone)
        b('stone', s * 4.96, 0.046, 80.09, 2.07, 0.42, 3.91, C.stone)
        b('brick', s * 9.73, 0.37, 80.09, 3.36, 5.02, 4.27, C.brick)
        windows(g, s * 6.97, 0.44, 80.89, 3.67, 3.87, 3, { tone: C.teal, transom: 0.61 })
        b('stone', s * 7.54, 4.36, 81.56, 6.75, 0.22, 1.18, C.sand)
        b('stone', s * 8.79, 5.29, 81.69, 5.71, 0.45, 0.83, C.stone)
        b('brick', s * 4.96, 0.36, 81.51, 1.94, 4.09, 1.0, C.brick)
      }
      moon(g, 0, 81.81, 0.41, 2.11, 8.35, 5.49)
      libraryDoors(g, 0, 0.41, 80.76, 2.68, 1, 2.72)
      for (let s of sides) {
        // Stepped Jiangnan-style cornice above the moon gate.
        let p = [s * 3.23, 5.98, 82.16]
        for (let j = 1; j <= 12; j++) {
          const t = (j * PI) / 24
          const q = [s * (3.23 + 2.67 * sin(t)), 5.98 - 1.59 * (1 - cos(t)), 82.16]
          const outer = (a, z) => [a[0], a[1] + 0.15, z],
            inner = (a, z) => [a[0], a[1] - 0.13, z]
          const face = (list, fill = false) =>
            g.face(fill ? 'brick' : 'stone', s > 0 ? list : list.reverse(), fill ? C.coal : C.sand)
          face([inner(p, 82.47), inner(q, 82.47), outer(q, 82.47), outer(p, 82.47)])
          face([outer(p, 82.47), outer(q, 82.47), outer(q, 81.56), outer(p, 81.56)])
          face([inner(q, 82.47), inner(p, 82.47), inner(p, 81.56), inner(q, 81.56)])
          face([[p[0], 4.28, 82.13], [q[0], 4.28, 82.13], inner(q, 82.13), inner(p, 82.13)], true)
          p = q
        }
      }
      b('stone', 0, 5.86, 82.23, 6.66, 0.23, 0.59, C.sand)
      b('solid', 0, 5.11, 82.31, 2.81, 0.68, 0.163, C.bronze)
      sign(g, 'history', 0, 5.13, 82.42, 2.29, 0.62)
      for (let s of sides) plantPot(g, s * 3.19, 82.73, 0.42, 1.13)
    })
  })
}

function readingWing(g) {
  const b = (...p) => g.box(...p)
  g.group('阅览翼 · 双厅与中庭', () => {
    const outline = readingPlan
    g.prism('brick', outline, 0.091, 9.74, C.brick, 'tile', C.tile)
    g.prism('stone', offset(outline, -0.072, true), 0.088, 0.75, C.stone)
    for (let j = 0; j < outline.length; j++) {
      const l = outline[j],
        r = outline[(j + 1) % outline.length]
      g.line('stone', l, r, 9.54, 0.58, 0.48, C.stone)
      g.line('metal', l, r, 10.1, 0.1, 0.5, C.alu)
    }
    b('brick', -60.02, 9.57, 22.61, 38.11, 1.13, 23.36, C.brick)
    b('roof', -60.02, 10.66, 22.61, 37.94, 0.24, 23.32, C.tile)
    parapet(g, -60.02, 22.61, 38.17, 23.41, 10.81, 0.31, C.base)
    b('brick', -53.05, 9.62, -4.09, 31.27, 1.07, 18.53, C.coal)
    b('roof', -53.05, 10.66, -4.09, 31.15, 0.24, 18.41, C.tile)
    parapet(g, -53.05, -4.09, 31.21, 18.57, 10.81, 0.33, C.alu)
    skylight(g, -55.16, 8.32, 22.75, 8.93, 10.18, 1.66, 7, 5)
    for (let j = -3; j <= 3; j++) b('metal', -55.16 + j * 3.63, 10.51, 8.39, 0.18, 0.31, 10.49, C.alu)
    for (let j = 0; j < 6; j++) b('metal', -44.14, 10.91, 14.67 + j * 2.75, 2.84, 0.74, 1.87, C.zinc)
    g.frame(-53.4, -13.36, PI, () => {
      windows(g, 0, 5.45, 0.05, 27.97, 3.48, 17, { panes: 1, transom: 0.73, tone: C.glass })
      for (let j = 0; j < 3; j++) b('metal', 0, 8.07 + j * 0.22, 0.17, 28, 0.058, 0.14, C.bars)
      b('stone', 0, 5.18, 0.1, 28.74, 0.32, 0.53, C.sand)
      for (let i = -5; i <= 5; i++) windows(g, i * 2.54, 1.53, 0.042, 1.28, 2.02, 1, { transom: 0.75, sill: true })
      for (let s of sides) b('brick', s * 14.81, 0.11, 0.046, 1.31, 10.15, 0.29, C.brick)
    })
    g.frame(readingDoor.x, readingDoor.z, readingDoor.yaw, () => {
      windows(g, 0, 0.74, 0.096, 16.47, 6.72, 10, { transom: 0.66, bar: 0.09, panes: 1 })
      for (let s of sides) {
        b('stone', s * 8.36, 0.66, 0.17, 0.72, 7.02, 0.67, C.stone)
        b('brick', s * 10.46, 0.185, 0.17, 3.6, 10.01, 1.02, C.coal)
        keyGrid(g, s * 10.46, 7.67, 0.75, 2.36, 1.78, 3, 0.084, 0x966d4d)
      }
      libraryDoors(g, 0, 0.78, 0.297, 6.58, 3, 2.7)
      b('stone', 0, 4.09, 2.13, 17.46, 0.86, 4.59, C.sand)
      for (let i = 0; i < 12; i++) b('metal', -7.78 + i * 1.415, 3.99, 1.86, 0.077, 0.12, 3.71, C.bronze)
      const p = [
        [-8.5, 4.95, 4.13],
        [8.5, 4.95, 4.13],
        [4.33, 8.23, 0],
        [-4.33, 8.23, 0],
      ]
      g.face('skylight', p, C.blue)
      for (const s of sides) {
        const outer = [s * 8.5, 4.95, 0]
        const top = [s * 4.33, 8.23, 0]
        g.face('skylight', [[s * 8.5, 4.95, 4.13], outer, top], C.blue)
        g.beam('metal', outer, top, 0.15, 0.13, C.alu)
        for (const z of [1.38, 2.76]) g.beam('metal', [s * 8.5, 4.95, z], top, 0.082, 0.115, C.alu)
      }
      for (const t of [0.33, 0.66]) {
        const w = 8.5 - 4.17 * t,
          y = 5 + 3.28 * t,
          z = 4.13 * (1 - t)
        g.beam('metal', [-w, y, z], [w, y, z], 0.09, 0.14, C.alu)
        for (const s of sides) g.beam('metal', [s * w, y, z], [s * w, y, 0], 0.09, 0.14, C.alu)
      }
      for (let i = 0; i <= 12; i++)
        g.beam('metal', [-8.5 + (i * 17) / 12, 5, 4.13], [-4.33 + (i * 8.66) / 12, 8.28, 0], 0.09, 0.14, C.alu)
      for (const [u, v, w, d, top] of readingStairs) b('stone', u, top - 0.15, v, w, 0.15, d, C.lightPave)
    })
    g.frame(-87.12, 17.62, -PI / 2, () => {
      windows(g, 0, 5.33, 0.04, 23.79, 3.37, 14, { tone: C.teal })
      b('stone', 0, 5.02, 0.07, 24.34, 0.39, 0.54, C.sand)
      for (let j = -4; j <= 4; j++) windows(g, j * 2.78, 1.19, 0.048, 1.69, 2.77, 1, { bar: 0.069, sill: true })
    })
    g.frame(-60.02, 34.31, 0, () => {
      for (let j = -5; j <= 5; j++) {
        windows(g, j * 3.19, 1.06, 0.06, 2.3, 3.19, 2, { tone: C.teal, transom: 0.7, sill: true })
        windows(g, j * 3.19, 5.77, 0.065, 2.3, 3.39, 2, { tone: C.blue, transom: 0.71, sill: true })
      }
      for (const s of sides) b('brick', s * 18.08, 0.15, 0.1, 1.76, 10.63, 0.55, C.coal)
      b('stone', 0, 4.68, 0.082, 35.2, 0.51, 0.44, C.sand)
      b('stone', 0, 9.23, 0.082, 35.2, 0.33, 0.44, C.stone)
    })
    b('glass', -35.05, 1, 18.06, 10.56, 7.4, 16.56, C.teal)
    for (let s of sides)
      g.frame(-35.15, s === 1 ? 26.78 : 9.17, s === 1 ? 0 : PI, () =>
        windows(g, 0, 0.93, 0.04, 10.43, 7.43, 6, { transom: 0.49 })
      )
    g.frame(-40.8, 30.47, PI / 2, () => windows(g, 0, 1, 0.031, 6.57, 7.89, 4, { transom: 0.53 }))
  })
}

export function makeLibrary(materials) {
  const g = new Build(materials)
  tower(g)
  podium(g)
  historyHall(g)
  readingWing(g)
  const root = g.finish('SHOU · 图文信息中心')
  // The construction profile is normalised to the roof coping. Keep the podium and ground
  // entries at their independent elevations. Baking the transform also updates normals and glTF.
  for (const part of root.children)
    if (part.name.startsWith('主塔')) {
      for (const child of part.children) {
        const geom = child.geometry
        geom.scale(1, TOWER_Y, 1)
        const { uv, normal } = geom.attributes
        for (let i = 0; i < uv.count; i++) if (Math.abs(normal.getY(i)) < 0.35) uv.setY(i, uv.getY(i) * TOWER_Y)
      }
    }
  root.userData = {
    units: 'm',
    designHeight: HEIGHT,
    model: 'Shanghai Ocean University · Library and History Hall',
  }
  return root
}
