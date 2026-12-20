import { PI, arc, lerp } from './geometry.js'
import { entrySteps } from './entry-steps.js'
import { shape, subdivision } from './fabric.js'
import { sign, signMaterial } from './materials.js'
import { parapet, shopfront, condensers } from './architecture.js'
import { sportsSite, halls, annex, spine, natatorium, lobby } from './gym-plan.js'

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

// The gallery, the recessed long stand and the pool each have a
// different apron. The glass starts on the top step, under the canopy.
function doors(g, name, width, approach) {
  const n = Math.round(width / 3.21),
    { top, front } = approach,
    cover = Math.min(front - 0.12, 3.44),
    beam = top + 2.86
  entrySteps(g, approach)
  for (let i = 0; i < n; i++)
    g.frame(width * ((i + 0.5) / n - 0.5), 0, 0, () => {
      shopfront(g, width / n - 0.12, top, 0.15, 2.88, i, true)
      g.trim(0, top + 1.2, 0.304, width / n - 0.16, 0.071, 0.016, 0xc5d1cc)
    })
  g.trim(0, beam, cover / 2, width + 1.72, 0.22, cover, 0x727b7d)
  g.trim(0, beam - 0.11, cover, width + 1.76, 0.76, 0.16, 0x354d56)
  g.trim(0, beam + 0.65, cover, width + 1.83, 0.054, 0.23, zinc)
  sign(g, name, 0, beam - 0.042, cover + 0.097, 3.1, 0.62)
  for (const s of sides) {
    g.trim(s * (width / 2 + 0.37), top, 0.79, 0.32, 2.87, 1.55, zinc)
    g.trim(s * (width / 2 + 0.37), top, 1.57, 0.34, 0.34, 0.09, seam)
    g.unit('illuminated', (s * width) / 4, beam - 0.051, cover * 0.54, 1.16, 0.064, 0.25, 0xe6dcb8)
  }
}
// Cross-section through the zinc rainscreen. The return at the base and
// the much larger turn at roof level share a continuous standing seam.
function hall(g, [x, z, w, d], main) {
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
          const glazed =
            (((j >= 2 && j < 8) || j === n - 3 || j === n - 5) && i >= 5 && i < 16) ||
            (j >= 8 && j < n - 4 && i >= 5 && i < 8)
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
        const entrance = s < 0 && main,
          cols = Math.round(d / 6.42)
        for (let j = 0; j <= cols; j++) {
          const u = (j / cols - 0.5) * (d - 1.61)
          if (!entrance || Math.abs(u) > 5.8) g.trim(u, 0.11, 0.29, 0.74, 4.47, 0.91, 0x464b4e)
          if (j < cols && (!entrance || Math.abs(u + (d - 1.61) / (2 * cols)) > 5.8))
            g.pane(u + (d - 1.61) / (2 * cols), 0.63, 0.04, (d - 1.61) / cols - 0.9, 2.84, 0.19, 0x384853)
        }
        if (entrance)
          doors(g, 'sportsCentre', 11.23, {
            width: 14.46,
            front: 4.13,
            count: 4,
            top: 0.643,
            run: 0.43,
            ramps: sides,
          })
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
  const [x, v, w, d] = spine
  const [u, z0, l, depth] = lobby
  g.box('glass', u, 0.07, z0, l, 5.28, depth, 0x46555a)
  g.frame(x, v, 0, () => {
    const a = w / 2,
      b = d / 2
    g.box('glass', 0, 0.07, 0, w - 0.14, 5.34, d, 0x43535b)
    const cover = arc(0, 13.38, a, -PI / 2, PI / 2, 16).map(([u, h]) => [u, 13.38 + (h - 13.38) * 0.66])
    g.wall('glass', [[a, 5.4], [-a, 5.4], ...cover], [], 0, d, 0x819da2)
    for (let i = 1; i < cover.length; i++)
      g.beam('metal', [...cover[i], -b], [...cover[i], b], 0.136, 0.13, 0xc7c9c5)
    for (let j = 0; j <= 25; j++) {
      const z = lerp(-b, b, j / 25)
      const broad = j % 2 === 0 || j === 25
      for (let i = 1; i < cover.length; i++)
        rib(g, [...cover[i - 1], z], cover[i], broad ? 0.39 : 0.113, 0.15, zinc)
      for (const s of sides) {
        g.trim((a + 0.04) * s, 5.31, z, 0.18, 8.08, broad ? 0.39 : 0.13, broad ? zinc : seam)
        if (j < 9) g.trim(a * s, 0.08, z, 0.36, 5.3, broad ? 0.47 : 0.1, broad ? zinc : graphite)
      }
    }
    for (const y of [5.37, 7.97, 10.65, 13.36]) g.trim(-a - 0.02, y, -b + 13, 0.17, 0.12, 26, zinc)
    for (const s of sides)
      g.frame(0, s * b, s === 1 ? 0 : PI, () => {
        for (let k = -3; k <= 3; k++) g.trim(k * 1.49, 0.18, 0.02, 0.13, 13.51, 0.18, seam)
        for (let j = 0; j <= 7; j++) g.trim(0, 4.81 + j * 1.36, 0.02, 10.36, 0.12, 0.19, seam)
        doors(
          g,
          'sportsCentre',
          7.75,
          s < 0
            ? { width: 9.53, front: 2.44, run: 0.36, count: 4, top: 0.643 }
            : { width: 9.53, front: 3.27, count: 4, top: 0.643 }
        )
      })
  })
}

// The light pool apron projects further under the gallery axis. Its
// short sides turn back to the wall, leaving the darker drive below.
const apronLevel = 0.219
function poolApron(g) {
  const wall = natatorium[1] + natatorium[3] / 2
  for (const [a, b, edge] of [
    [-34.74, -27.64, -43.83],
    [-27.64, -8.65, -38.18],
    [-8.65, 4.22, -36.82],
    [4.22, 35.7, -43.83],
  ]) {
    g.tread((a + b) / 2, 0.016, (edge + wall) / 2, b - a, apronLevel - 0.016, edge - wall, 0xbcb8af, 'pavers')
    g.trim((a + b) / 2, apronLevel, edge - 0.113, b - a, 0.006, 0.226, 0x928b80)
  }
  // Two lowered sections connect the pool-side walk to the drive. The
  // left one aligns with the ramp foot when looking towards the pool.
  for (const [u, v] of [
    [-25.44, -38.18],
    [12.25, -43.83],
  ]) {
    g.frame(u, v, -PI / 2, () => {
      g.ramp(0, 1.72, 0, 2.64, apronLevel, 0.083, 0xbdb9ae)
      for (const s of sides) {
        g.beam('stone', [0, apronLevel, s * 1.31], [1.72, 0.083, s * 1.31], 0.087, 0.023, 0x928b80)
        for (let k = 0; k < 3; k++) g.trim(-0.33, apronLevel, s * (0.79 + k * 0.15), 0.29, 0.01, 0.057, 0xb39b66)
      }
    })
  }
}

function pool(g) {
  poolApron(g)
  // The seven ribbed bays turn over the short end by the field.
  // The long side faces across the paved court towards the gym.
  const [x, z, w, d, h] = natatorium
  const a = w / 2,
    b = d / 2
  const silver = 0xc4cbce,
    blue = 0x546c7e
  const bend = arc(-a + 3.36, h - 3.36, 3.36, -PI / 2, 0, 10)
  g.frame(x, z, 0, () => {
    const shell = [[-a, 0.07], [a, 0.07], [a, h], ...bend.slice().reverse()]
    g.wall('metal', shell, [], 0, d, silver)
    g.box('roof', 1.66, h, 0, w - 3.34, 0.088, d + 0.025, 0xa8bfcd)
    for (let i = -9; i <= 9; i++) g.trim(2.07 + i * 3.33, h + 0.088, 0, 0.065, 0.052, d, 0xd3dbdc)
    g.trim(1.65, h + 0.08, 0, w - 3.31, 0.15, 0.32, 0xd3d7d5)
    // The darker service strip is at the far end of the roof.
    g.trim(a - 4.11, h + 0.1, 0, 6.91, 0.1, d - 1.64, 0x464e58)
    for (let i = -5; i <= 5; i++) {
      g.trim(a - 4.11, h + 0.2, i * 2.86, 6.86, 0.06, 0.091, seam)
      for (let j = -1; j <= 1; j++) g.pane(a - 4.11, h + 0.21, i * 2.86 + j * 0.7, 5.86, 0.025, 0.59, 0x354250)
    }
    const pitch = d / 7
    for (let i = 0; i <= 7; i++) {
      const v = -b + i * pitch
      g.trim(-a - 0.065, 0.09, v, 0.37, h - 3.39, 0.42, zinc)
      for (let j = 1; j < bend.length; j++) rib(g, [...bend[j - 1], v], bend[j], 0.42, 0.35, 0xe0e3e4)
      if (i === 7) continue
      const bay = v + pitch / 2
      g.pane(-a - 0.05, 0.43, bay, 0.11, h - 3.81, pitch - 0.2, 0x778e9f)
      for (const y of [1.1, 6.14, 10.82]) {
        const sill = y + (i % 2) * 0.46
        const wh = y < 2 ? 2.91 : 1.19
        g.pane(-a - 0.13, sill, bay, 0.14, wh, pitch - 0.46, 0x3a556a)
        g.trim(-a - 0.21, sill, bay, 0.075, wh, 0.086, zinc)
        g.trim(-a - 0.19, sill - 0.08, bay, 0.13, 0.13, pitch - 0.36, 0xaeb9be)
      }
      for (const y of [4.88, 9.23, 13.37]) g.trim(-a - 0.14, y, bay, 0.09, 0.07, pitch - 0.39, 0x344d5b)
    }
    for (const s of sides)
      g.frame(0, s * b, s < 0 ? PI : 0, () => {
        for (let i = -8; i <= 8; i++) {
          const u = i * 3.89
          g.trim(u - 1.91, 0.17, 0.023, 0.063, 17.8, 0.068, 0x9ba7aa)
          // Window sizes decrease above the pool deck, and the upper
          // openings are staggered rather than continuous ribbon glazing.
          for (let j = 0; j < 5; j++) {
            if (j === 0 && s === 1 && Math.abs(u + 4.68) < 6.3) continue
            if (j > 0 && (i + 2 * j + 10) % 5 < 2) continue
            const y = [1.06, 5.05, 8.87, 12.16, 15.23][j]
            const wh = j === 0 ? 2.91 : j === 1 ? 1.34 : 0.94
            const width = j === 0 ? 3.31 : j === 1 ? 2.69 : 1.87
            const l = u + (j > 1 ? ((j + i) % 2) * 0.39 : 0)
            g.pane(l, y, 0.08, width, wh, 0.15, blue)
            g.trim(l, y - 0.09, 0.11, width + 0.1, 0.11, 0.25, 0x97a4ab)
            if (j < 2) g.trim(l, y, 0.16, 0.09, wh, 0.07, zinc)
          }
        }
        if (s === 1)
          g.frame(-4.68, 0.07, 0, () =>
            doors(g, 'poolName', 8.63, {
              width: 10.88,
              front: 3.6,
              count: 7,
              run: 0.41,
              base: apronLevel,
              top: 1.227,
              ramps: [-1],
            })
          )
      })
    g.frame(a, 0, PI / 2, () => {
      for (let k = -3; k <= 3; k++) {
        g.trim(k * pitch, 0.14, 0.14, 0.21, h - 0.23, 0.3, 0x989fa0)
        for (const y of [1.84, 7.61, 13.23]) g.pane(k * pitch + 1.09, y, 0.09, 1.43, 1.84, 0.15, blue)
      }
    })
    for (const u of [-11.41, 2.07]) g.trim(u, apronLevel, b + 6.67, 0.18, 0.009, 5.49, 0x807e79)
  })
}
export function gymnasium(g) {
  g.mats.zincRib = g.mats.metal.clone()
  g.mats.zincRib.name = '体育馆 · 金属肋条'
  g.mats.zincRib.vertexColors = false
  signMaterial(g.mats, 'sportsCentre', '体育馆', '#f2efe4', 'Microsoft YaHei,sans-serif', 25)
  signMaterial(g.mats, 'poolName', '游泳馆', '#f2efe4', 'Microsoft YaHei,sans-serif', 25)
  g.frame(sportsSite.x, sportsSite.z, sportsSite.yaw, () => {
    g.group('综合体育馆 · 金属曲墙与连廊', () => {
      halls.forEach((part, i) => hall(g, part, i === 0))
      gallery(g)
      {
        const [x, z, w, d, h] = annex
        const outline = shape(x, z, w, d)
        subdivision(g, 'stoneBays', outline, 0.09, h, 0xe4e1da, 3.61, 3)
        g.surface('concrete', outline, h, 0xc9bfb1)
        parapet(g, outline, h, zinc)
        condensers(g, x + 1, z - 4, h, 4, PI / 2)
      }
      const court = shape(-51, 23, 12, 53)
      g.surface('paving', court, 0.091, 0xbcb6ad)
      for (let k = 0; k < 7; k++)
        g.surface('paint', shape(-53.15, 24.39 + (k - 3) * 1.28, 7.54, 0.16), 0.103, 0x837e76)
      for (const z of [5.07, 13.76, 34.97, 43.21]) {
        g.trim(-52.37, 0.096, z, 5.08, 0.32, 2.38, 0xad9d8d)
        g.trim(-52.37, 0.416, z, 5.17, 0.084, 2.48, 0xddcfbc)
        g.box('garden', -52.37, 0.5, z, 4.82, 0.12, 2.09, 0x545f39)
        for (let j = -3; j <= 3; j++)
          for (const s of sides) {
            const h = 0.25 + 0.073 * Math.sin(j * 7 + s * z)
            g.cyl(
              'garden',
              -52.37 + j * 0.661,
              0.55,
              z + s * 0.464,
              0.562,
              h,
              (j + s) % 3 ? 0x7a3f35 : 0x894d37,
              8,
              0.45
            )
          }
        const rim = shape(-52.37, z, 4.83, 2.18)
        g.guard(...rim, rim[0])
      }
    })
    g.group('游泳馆 · 蓝顶与外廊', () => pool(g))
  })
}
