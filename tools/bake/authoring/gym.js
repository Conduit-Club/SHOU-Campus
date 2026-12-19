import { PI, arc, lerp } from './geometry.js'
import { shape, subdivision } from './fabric.js'
import { sign, signMaterial } from './materials.js'
import { parapet, shopfront, condensers } from './architecture.js'

const sides = [-1, 1],
  zinc = 0xc7cbcb,
  seam = 0x8a9498,
  graphite = 0x3c4145

// Ribs follow the cross-section in local XY. Use the same unit box as
// straight mullions, tilted before applying the building's yaw.
function rib(g, [x, y, z], [u, v], width, thickness, color) {
  const dx = u - x,
    dy = v - y
  g.unit(
    'zincRib',
    (x + u) / 2,
    (y + v - thickness) / 2,
    z,
    Math.hypot(dx, dy),
    thickness,
    width,
    color,
    0,
    Math.atan2(dy, dx)
  )
}

function doors(g, name, width) {
  const n = Math.round(width / 3.21)
  for (let i = 0; i < n; i++)
    g.frame(width * ((i + 0.5) / n - 0.5), 0, 0, () => {
      shopfront(g, width / n - 0.12, 0.29, 0.15, 2.9, i, true)
    })
  g.tread(0, 0.085, 1, width + 1.9, 0.19, 3.42, 0xaea8a0)
  g.trim(0, 3.21, 1.37, width + 1.72, 0.26, 3.11, 0x727b7d)
  g.trim(0, 3.13, 2.87, width + 1.76, 0.83, 0.16, 0x354d56)
  sign(g, name, 0, 3.21, 2.97, 3.1, 0.64)
  for (const s of sides) {
    g.trim(s * (width / 2 + 0.37), 0.11, 1, 0.37, 3.21, 0.81, zinc)
    g.unit('illuminated', (s * width) / 4, 3.15, 1.58, 1.16, 0.084, 0.25, 0xe6dcb8)
  }
}

// Cross-section through the zinc rainscreen. The return at the base and
// the much larger turn at roof level share a continuous standing seam.
function hall(g, x, z, w, d, main) {
  const a = w / 2,
    b = d / 2
  const profile = [
    [a - 4.6, 4.29],
    [a - 3.87, 4.37],
    [a - 3.26, 4.76],
    [a - 2.89, 5.33],
    [a - 2.68, 6.17],
    [a - 2.36, 7.48],
    [a - 1.98, 8.97],
    [a - 1.54, 10.66],
    [a - 1.1, 12.36],
    [a - 0.65, 14.06],
    [a - 0.25, 15.64],
    [a - 0.08, 16.5],
    [a - 0.14, 17.32],
    [a - 0.46, 18.15],
    [a - 1.04, 18.86],
    [a - 1.77, 19.36],
    [a - 2.66, 19.72],
    [a - 3.49, 19.81],
  ]
  const inside = profile.map(([u, v]) => [u - 0.44, v - 0.17])
  g.frame(x, z, 0, () => {
    g.box('stone', 0, 0.05, 0, w - 8.92, 4.69, d - 0.89, graphite)
    const ring = [
      ...inside,
      ...inside
        .slice()
        .reverse()
        .map(([u, v]) => [-u, v]),
    ]
    g.wall('stone', ring, [], 0, d - 1.08, 0xc2c2bd)
    g.box('roof', 0, 19.52, 0, w - 6.56, 0.31, d, 0x393a3c)
    for (let k = -2; k <= 2; k++) g.trim(((w - 6.9) * k) / 5, 19.81, 0, 0.17, 0.09, d, 0x313438)
    for (const s of sides) {
      const point = (i, t) => [profile[i][0] * s, profile[i][1], t * d]
      const n = Math.round(d / 1.87)
      for (let j = 0; j < n; j++) {
        const t0 = j / n - 0.5,
          t1 = (j + 1) / n - 0.5
        for (let i = 0; i < profile.length - 1; i++) {
          const glazed = (j >= 3 && j < 8 && i >= 5 && i < 16) || (j >= 8 && j < n - 4 && i >= 5 && i < 8)
          const panel = [point(i, t0), point(i, t1), point(i + 1, t1), point(i + 1, t0)]
          if (s > 0) panel.reverse()
          g.face(
            glazed ? 'windowGlass' : 'metal',
            panel,
            glazed ? [0x73949b, 0x68868a, 0x839b9f][(i + j) % 3] : (i + j) % 5 ? zinc : 0xbec4c4
          )
        }
      }
      for (let i = 0; i < profile.length - 1; i++) {
        for (let j = 0; j <= n; j++) {
          const edge = j === 0 || j === n
          const u = j / n - 0.5
          rib(g, point(i, u), point(i + 1, u), edge ? 0.32 : 0.042, edge ? 0.22 : 0.057, edge ? graphite : seam)
        }
      }
      for (const i of [2, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16])
        g.beam('metal', point(i, -0.5), point(i, 0.5), 0.079, 0.074, seam)
      // Recess beneath the projecting upper floor.
      g.frame((a - 4.48) * s, 0, (s * PI) / 2, () => {
        const cols = Math.round(d / 6.42)
        for (let j = 0; j <= cols; j++) {
          const u = (j / cols - 0.5) * (d - 1.61)
          g.trim(u, 0.11, 0.29, 0.74, 4.47, 0.91, 0x464b4e)
          if (j < cols)
            g.pane(u + (d - 1.61) / (2 * cols), 0.63, 0.04, (d - 1.61) / cols - 0.9, 2.84, 0.19, 0x384853)
        }
        if (s < 0 && main) doors(g, 'sportsCentre', 11.23)
      })
      // The sill at each end rises smoothly over the dark podium.
      g.frame(0, s * (b - 0.54), s < 0 ? PI : 0, () => {
        const panelWidth = w - 9.5
        const sill = (t) => 5 + 4.19 * (0.5 + 0.5 * Math.sin((t - 0.5) * PI))
        const n = Math.round(panelWidth / 1.84)
        for (let j = 0; j < n; j++) {
          const t = j / n,
            r = (j + 1) / n
          const l = (t - 0.5) * panelWidth,
            u = (r - 0.5) * panelWidth
          const p = [l, sill(t), 0.094],
            q = [u, sill(r), 0.094]
          g.face('metal', [[l, 4.22, 0.094], [u, 4.22, 0.094], q, p], graphite)
          rib(g, p, q, 0.24, 0.31, 0x596165)
          const center = (l + u) * 0.5
          if (j % 5 !== 3) {
            const y = sill(r) + 0.37
            g.pane(center, y, 0.059, 0.84, 11.92 - y, 0.17, 0x3c5157)
            g.pane(center, 12.95, 0.059, 0.84, 4.58, 0.17, 0x3a494f)
            g.trim(center, 15.87, 0.16, 0.87, 0.094, 0.086, seam)
          }
          g.trim(l, 4.82, 0.055, 0.047, 13.58, 0.066, 0xa7a8a4)
        }
        g.trim(0, 18.04, 0.06, w - 5.77, 0.16, 0.24, seam)
        g.trim(0, 19.39, 0.4, w - 6.58, 0.41, 0.58, graphite)
      })
    }
  })
}

function gallery(g) {
  // Glazed spine joining the staggered halls. Its north end continues
  // above the path as an enclosed footbridge to the pool.
  g.frame(-1.64, 0, 0, () => {
    g.box('stone', 0, 0.07, 10.92, 10.16, 5.28, 77.1, 0x797c7b)
    g.box('glass', 0, 6.13, -37.71, 7.42, 4.66, 21.02, 0x7f99a3)
    for (const y of [5.67, 10.74]) g.trim(0, y, -37.71, 7.74, 0.51, 20.99, zinc)
    for (let j = 0; j <= 12; j++)
      for (const s of sides) g.trim(s * 3.78, 6.09, -47.95 + j * 1.7, 0.15, 4.78, 0.087, seam)
    const cover = arc(0, 13.38, 5.16, -PI / 2, PI / 2, 16).map(([u, h]) => [u, 13.38 + (h - 13.38) * 0.66])
    g.wall('glass', [[5.16, 5.4], [-5.16, 5.4], ...cover], [], 10.92, 77.14, 0x819da2)
    for (let i = 1; i < cover.length; i++)
      g.beam('metal', [...cover[i], -27.79], [...cover[i], 49.52], 0.136, 0.13, 0xc7c9c5)
    for (let j = 0; j <= 25; j++) {
      const z = lerp(-27.8, 49.56, j / 25)
      for (let i = 1; i < cover.length; i++) rib(g, [...cover[i - 1], z], cover[i], 0.113, 0.15, zinc)
      for (const s of sides) g.trim(5.21 * s, 5.31, z, 0.14, 8.08, 0.133, seam)
    }
    for (let k = -3; k <= 3; k++) g.trim(k * 1.49, 0.18, 49.51, 0.13, 13.51, 0.18, seam)
    for (let j = 0; j <= 7; j++) g.trim(0, 4.81 + j * 1.36, 49.51, 10.36, 0.12, 0.19, seam)
    g.frame(0, 49.52, 0, () => doors(g, 'sportsCentre', 7.75))
  })
}

function pool(g) {
  // Long uninterrupted blue roof and a rounded, fluted wall on the
  // stadium side; clerestory windows are staggered on the rear wall.
  const w = 70.44,
    d = 34.65,
    h = 18.68
  g.frame(0.48, -65.36, 0, () => {
    g.box('stone', 0, 0.07, -1.42, w, h - 0.39, d - 2.94, 0xbabcbf)
    g.box('roof', 0, h - 0.31, -1.6, w + 0.02, 0.31, d - 3.1, 0x7094a8)
    const curve = arc(d / 2 - 3.15, h - 3.15, 3.15, 0, PI / 2, 11)
    g.box('metal', 0, 0.06, d / 2 - 1.56, w - 0.15, h - 3.21, 3.1, 0xafb6b8)
    g.trim(0, h - 3.17, d / 2 - 2.63, w, 2.95, 0.99, 0x8c999f)
    for (let j = 0; j < curve.length - 1; j++) {
      const bend = (x, i) => [x, curve[i][1], curve[i][0]]
      g.face('metal', [bend(-w / 2, j), bend(-w / 2, j + 1), bend(w / 2, j + 1), bend(w / 2, j)], 0xb6c2c8)
      for (const s of sides) {
        const t = (w * s) / 2
        const pts = [[t, h - 3.15, d / 2 - 3.15], bend(t, j + 1), bend(t, j)]
        if (s > 0) pts.reverse()
        g.face('metal', pts, zinc)
      }
      for (let i = 0; i <= 16; i++) {
        const x = w * (i / 16 - 0.5)
        g.beam('metal', bend(x, j), bend(x, j + 1), 0.14, 0.12, seam)
      }
    }
    for (let i = 0; i <= 16; i++) {
      const x = w * (i / 16 - 0.5)
      g.trim(x, 0.16, d / 2, 0.23, 15.47, 0.26, seam)
      if (i < 16) {
        const u = x + w / 32
        for (const y of [3.71, 8.17, 12.83]) g.pane(u, y, d / 2, 3.06, 0.96, 0.27, 0x435862)
      }
    }
    g.frame(0, -d / 2, PI, () => {
      for (let i = -7; i <= 7; i++) {
        const x = i * 4.32
        if (i % 4 === 0) g.trim(x, 0.12, 0.19, 0.19, h - 0.4, 0.28, 0x545c5e)
        for (let j = 0; j < 4; j++) {
          if ((i + 2 * j) % 5 === 0) continue
          const y = 1.34 + 4.26 * j,
            wh = j ? 1.02 : 2.48
          g.pane(x, y, 0.13, 2.86, wh, 0.23, 0x455862)
          g.trim(x, y - 0.12, 0.16, 3.02, 0.121, 0.39, zinc)
          g.trim(x, y, 0.28, 0.086, wh, 0.07, seam)
        }
      }
    })
    for (const s of sides)
      g.frame((w * s) / 2, 0, (PI * s) / 2, () => {
        for (const y of [7.43, 12.87]) {
          for (let j = -4; j <= 4; j++) g.pane(j * 3.16, y, 0.08, 2.72, 1.46, 0.21, 0x445963)
          g.trim(0, y - 0.12, 0.13, 28.44, 0.14, 0.33, zinc)
        }
        if (s < 0) doors(g, 'poolName', 8.57)
        for (let j = -3; j <= 3; j++) g.trim(j * 5.03, 0.1, 0, 0.098, h - 1.14, 0.17, 0x908f8b)
      })
    for (let i = 0; i < 20; i++) g.trim(3.52 * (i - 9.5), h, -1.03, 0.071, 0.076, d - 3.92, 0xa0afb7)
    g.trim(0, h, 0, w + 0.18, 0.21, 0.33, 0xd3d7d5)
    g.surface('paving', shape(-40.34, 0, 10.27, 18.74), 0.1, 0xc2bcb1)
  })
}

export function gymnasium(g) {
  g.mats.zincRib = g.mats.metal.clone()
  g.mats.zincRib.name = '体育馆 · 金属肋条'
  g.mats.zincRib.vertexColors = false
  signMaterial(g.mats, 'sportsCentre', '体育馆', '#f2efe4', 'Microsoft YaHei,sans-serif', 25)
  signMaterial(g.mats, 'poolName', '游泳馆', '#f2efe4', 'Microsoft YaHei,sans-serif', 25)
  g.frame(595, 61, PI / 4, () => {
    g.group('综合体育馆 · 金属曲墙与连廊', () => {
      hall(g, -26.69, 23.78, 42.72, 51.19, true)
      hall(g, 25.24, -3.72, 43.72, 47.58, false)
      gallery(g)
      for (const [x, z, w, d, h] of [
        [11.38, 34.56, 15.71, 29.78, 13.94],
        [-17.8, -14.43, 22.98, 25.84, 13.03],
      ]) {
        const outline = shape(x, z, w, d)
        subdivision(g, 'stoneBays', outline, 0.09, h, 0xe4e1da, 3.61, 3)
        g.surface('concrete', outline, h, 0xc9bfb1)
        parapet(g, outline, h, zinc)
        condensers(g, x + 1, z - 4, h, 4, PI / 2)
      }
      const court = shape(-51, 23, 12, 53)
      g.surface('paving', court, 0.091, 0xbcb6ad)
      for (let k = 0; k < 7; k++)
        g.surface('paint', shape(-50.92, 23.8 + (k - 3) * 1.28, 12, 0.16), 0.103, 0x837e76)
      for (const z of [5.07, 13.76, 30.85, 39.05]) {
        g.trim(-52.37, 0.096, z, 5.12, 0.22, 2.46, 0xddcfbc)
        for (let j = 0; j < 4; j++)
          g.trim(-54.06 + j * 1.17, 0.32, z, 1.17, j % 2 ? 0.52 : 0.46, 2.14, j % 3 ? 0x884235 : 0x733b34)
      }
    })
    g.group('游泳馆 · 蓝顶与外廊', () => pool(g))
  })
}
