import { arc, PI, lerp, mix2 } from './geometry.js'
import { shape, span } from './fabric.js'
import { lobby, auditorium } from './layout.js'
import { hallBays, hallPortal } from './service-plan.js'
import { sign, signMaterial } from './materials.js'
import { condensers, course, edges, parapet, planter, shopfront } from './architecture.js'

const ivory = 0xece6dc,
  lintel = 0xd4cec4,
  dark = 0x3e4446,
  brick = 0x796f67
const sides = [-1, 1]
const eave = 13.56

// Fronts follow the actual survey edges, including the diagonal side of the
// third dining hall. In each frame the outward normal is local +Z.
function outside(g, ring, visit) {
  ring.forEach((p, i) => span(g, ring[(i + 1) % ring.length], p, (l) => visit(l, i)))
}

function glazing(g, w, y, h, n, z = 0.08, lit = false) {
  g.pane(0, y, z, w, h, 0.15, 0x29393d)
  const m = w / n
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * m
    g.unit(
      lit && i % 4 === 1 ? 'hot' : 'pane',
      x,
      y + 0.08,
      z + 0.082,
      m - 0.104,
      h - 0.17,
      0.057,
      [0x425864, 0x506570, 0x486269, 0x425664][i % 4]
    )
    if (i) g.trim(x - m / 2, y, z + 0.13, 0.077, h, 0.114, dark)
  }
  for (let k = 1; k < Math.ceil(h / 1.88); k++)
    g.trim(0, y + (h * k) / Math.ceil(h / 1.88), z + 0.14, w, 0.069, 0.1, dark)
}

function entrance(g, key, w, wide = false) {
  g.box('pavers', 0, 0.072, 3.23, w + 5, 0.08, 7.4, 0xc3b7a3)
  for (let i = 0; i < 2; i++)
    g.tread(0, 0.14 + 0.11 * i, 1.24 - 0.32 * i, w + 2.1 - i * 0.47, 0.12, 3.03 - i * 0.66, lintel)
  const count = wide ? 3 : 2
  for (let i = 0; i < count; i++)
    g.frame(w * ((i + 0.5) / count - 0.5), 0.18, 0, () => shopfront(g, w / count - 0.04, 0.35, 0, 3.17, i, true))
  for (const s of sides) {
    const x = s * (w / 2 + 0.32)
    g.trim(x, 0.15, 0.33, 0.63, 4.4, 1.04, ivory)
    g.trim(x, 0.12, 0.38, 0.72, 0.57, 1.1, 0x898076)
    g.trim(x, 3.77, 1.6, 0.27, 0.3, 3.58, dark)
    g.beam('metal', [x, 5.95, 0.16], [x, 4.08, 3.3], 0.066, 0.066, 0x87817a)
  }
  g.trim(0, 3.52, 0.34, w + 0.3, 0.29, 0.87, 0x7f7566)
  g.pane(0, 4.03, 1.67, w + 2.16, 0.102, 3.85, 0x65838c)
  for (let j = -4; j <= 4; j++) g.trim((j * (w + 1.95)) / 8, 3.94, 1.72, 0.091, 0.18, 3.74, 0xa09d96)
  g.trim(0, 3.98, 3.62, w + 2.28, 0.18, 0.12, 0xd5d7d3)
  g.trim(0, 3.56, 3.72, w + 1.55, 0.99, 0.16, wide ? 0x30545e : 0x5d4c41)
  sign(g, key, 0, 3.65, 3.812, wide ? 5.67 : 3.98, 0.79)
  for (let i = -1; i <= 1; i++) g.unit('illuminated', i * w * 0.33, 3.89, 2.25, 1.03, 0.074, 0.23, 0xf4d8af)
}

// A hipped perimeter contains an open mechanical well with low transverse
// frames. The bare middle of each canteen roof remains a flat service deck.
function well(g, x, z, width, depth, yaw = 0) {
  g.frame(x, z, yaw, () => {
    const outer = shape(0, 0, width, depth),
      inner = shape(0, 0, width - depth + 4.1, 4.1)
    const low = eave + 0.57,
      high = low + 2.54
    const point = ([a, b], h) => [a, h, b]
    course(g, outer, eave - 0.14, 0.72, 0.39, ivory)
    course(g, outer, low - 0.16, 0.15, 0.68, lintel)
    course(g, inner, eave, high - eave, 0.22, 0xb4b1a8)
    course(g, inner, high, 0.14, 0.34, ivory)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      const p = point(outer[i], low),
        q = point(outer[j], low)
      const u = point(inner[i], high),
        v = point(inner[j], high)
      g.face('tile', [p, q, v, u], 0x4b4e54)
      g.beam('metal', p, u, 0.18, 0.14, 0x767973)
    }
    const n = Math.max(2, Math.round((width - depth) / 5))
    for (let j = 1; j < n; j++) {
      const u = (j / n - 0.5) * (width - depth + 4.1)
      g.trim(u, high - 0.37, 0, 0.35, 0.38, 4.24, lintel)
      if (j % 3 === 1) condensers(g, u + 1.65, 0, eave, 1)
    }
  })
}

function skylight(g, x, z, w, d, h, yaw = 0) {
  g.frame(x, z, yaw, () => {
    g.trim(0, h, 0, w + 0.51, 0.43, d + 0.38, lintel)
    for (const s of sides) {
      const roofPoint = (u, v) => [u * w, h + 0.45 + 1.54 * v, s * d * (1 - v) * 0.5]
      g.face('skylight', [roofPoint(-0.5, 0), roofPoint(0.5, 0), roofPoint(0.5, 1), roofPoint(-0.5, 1)], 0x9fb8ba)
      const n = Math.round(w / 1.56)
      for (let i = 0; i <= n; i++)
        g.beam('metal', roofPoint(i / n - 0.5, 0), roofPoint(i / n - 0.5, 1), 0.089, 0.115, 0xb1b4b0)
      for (let j = 0; j < 4; j++)
        g.beam('metal', roofPoint(-0.5, j / 4), roofPoint(0.5, j / 4), 0.105, 0.11, ivory)
      g.face(
        'glass',
        [[(s * w) / 2, h + 0.4, -d / 2], [(s * w) / 2, h + 0.4, d / 2], roofPoint(s * 0.5, 1)],
        0x67838e
      )
    }
    g.trim(0, h + 1.94, 0, w + 0.12, 0.16, 0.18, ivory)
  })
}

function diningWindow(g, w, k, top) {
  const y = 0.94 + k * 4.34
  if (top) g.trim(0, y - 0.53, 0.042, w + 0.48, 3.84, 0.12, ivory)
  g.trim(0, y - 0.09, 0.09, w + 0.29, 2.87, 0.14, k ? lintel : 0x9f988e)
  glazing(g, w, y, 2.65, Math.max(2, Math.round(w / 1.23)), 0.205)
  g.trim(0, y - 0.15, 0.21, w + 0.44, 0.16, 0.56, ivory)
  g.trim(0, y + 2.65, 0.18, w + 0.29, 0.1, 0.35, 0xaca295)
}

function diningFacade(g, b, key) {
  const ring = b.geo[0][0],
    first = b.id === 17,
    second = b.id === 16
  const main = first ? 20 : second ? 11 : 2
  const side = first ? 25 : second ? 13 : 4
  g.prism('brick', ring, 0.08, eave - 0.08, brick, 'concrete', second ? 0x656262 : 0xd2ccbf)
  course(g, ring, 0.08, 0.61, 0.37, 0x888178)
  course(g, ring, 8.84, 0.19, 0.43, lintel)
  course(g, ring, eave - 0.34, 0.33, 0.46, ivory)
  parapet(g, ring, eave, 0x8c8379, 0.21, 0.36)
  outside(g, ring, (l, i) => {
    if (l < 3.45) return
    const corner = first ? i >= 10 && i <= 13 : second && i >= 18
    if (corner) {
      for (let k = 0; k < 3; k++) {
        glazing(g, l - 0.5, 0.81 + k * 4.36, 3.13, Math.ceil(l / 1.68), 0.085, k === 0)
        g.trim(0, 0.66 + k * 4.36, 0.14, l + 0.06, 0.19, 0.45, lintel)
      }
      g.trim(l / 2, 0.22, 0, 0.48, 13.13, 0.62, ivory)
      return
    }
    const n = Math.max(1, Math.round(l / 4.72))
    const pitch = l / n
    const door = i === main || i === side
    const band = (first && [0, 6, 20, 22, 27].includes(i)) || (second && [6, 9, 10, 11, 12, 14].includes(i))
    if (door) entrance(g, key, Math.min(9.85, l - 3.02))
    if (second && i === 9) {
      glazing(g, l - 2.5, 6.41, 2.04, 10)
      return
    }
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * l
      g.frame(x, 0, 0, () => {
        for (let k = 0; k < 3; k++) {
          if (k === 0 && door && Math.abs(x) < 6.1 + pitch / 2) continue
          if (k === 2 && band) {
            g.trim(0, 9.05, 0.071, pitch, 4.01, 0.178, ivory)
            glazing(g, pitch - 0.4, 9.81, 2.46, 3, 0.22)
            g.trim(0, 9.63, 0.13, pitch, 0.17, 0.52, lintel)
          } else if (l < 7.5 || ((j === n - 1 || j === 0) && n > 7)) {
            for (const s of sides) g.pane(0.66 * s, 0.95 + 4.34 * k, 0.094, 0.59, 2.86, 0.27, 0x344958)
          } else {
            diningWindow(g, pitch - 1.53, k, k === 2 && door)
          }
        }
      })
    }
  })
}

function lantern(g) {
  // The small square head at the junction of the curved and straight wings.
  g.frame(136.7, 381, 0, () => {
    g.box('stone', 0, eave, 0, 6.93, 3.53, 7.22, ivory)
    for (let i = 0; i < 4; i++)
      g.frame(0, 0, (PI * i) / 2, () => {
        const d = i % 2 ? 3.47 : 3.62
        for (const s of sides) g.trim(s * 2.91, eave, d, 0.5, 3.61, 0.39, lintel)
        const disc = (r, y, c) => {
          const ps = arc(0, 15.3, r, 0, 2 * PI, 22)
          for (let k = 0; k < 22; k++)
            g.face(
              'glass',
              [
                [0, 15.3, d + y],
                [...ps[k], d + y],
                [...ps[k + 1], d + y],
              ],
              c
            )
        }
        disc(1.27, 0.05, 0x908d84)
        disc(1.13, 0.078, 0xede7dd)
        disc(0.93, 0.11, 0x365160)
        for (const k of [-1, 0, 1]) g.trim(0.47 * k, 14.47, d + 0.15, 0.063, 1.63, 0.062, dark)
      })
    g.trim(0, 17.06, 0, 7.88, 0.37, 7.91, lintel)
    const base = shape(0, 0, 8.47, 8.47)
    edges(g, base, (l) =>
      g.face(
        'tile',
        [
          [-l / 2, 17.43, 0],
          [l / 2, 17.43, 0],
          [0, 18.92, -4.235],
        ],
        0x46484d
      )
    )
  })
}

function dining(g, b, key) {
  diningFacade(g, b, key)
  if (b.id === 17) {
    well(g, 96.97, 330.8, 43.24, 21.05)
    well(g, 104.19, 377.13, 44.64, 22.58)
    well(g, 157.23, 341.58, 30.5, 16.2, PI / 2)
    skylight(g, 131.56, 354.25, 20.9, 11.84, eave)
    lantern(g)
    condensers(g, 128.1, 322, eave, 6)
    condensers(g, 141.45, 323, eave, 3)
    g.trim(133.1, eave, 325.64, 23.85, 0.61, 1.22, 0xa49f98)
    planter(g, 92.2, 389.77, 8.54)
    planter(g, 116.2, 389.86, 8.54)
  } else if (b.id === 16) {
    well(g, -94.49, 328.93, 62.55, 19.75)
    well(g, -78.03, 351.62, 78.37, 17.99)
    skylight(g, -99.05, 367.52, 13.15, 10.77, eave)
    condensers(g, -112.38, 363.14, eave, 3)
    condensers(g, -85, 371.74, eave, 4, PI / 2)
    condensers(g, -77.91, 366.89, eave, 3, PI / 2)
    // Outside stair to the upper dining room facing the north-east forecourt.
    g.frame(-62.29, 331.48, PI / 2, () => {
      const n = 28,
        run = 0.345,
        rise = 0.162
      for (let i = 0; i < n; i++)
        g.trim(1.42 + i * run - 6.28, 0.106, 1.45, run + 0.006, rise * (i + 1), 2.95, 0xb1a99d)
      g.trim(6.93, 0.1, 1.45, 4.18, rise * n, 2.95, brick)
      g.frame(6.93, 0, 0, () => shopfront(g, 3, 4.64, 0.1, 3.62, 1))
      for (const s of [0.41, 1.24]) {
        const a = [-5, 0.1 + s, 2.96],
          b = [4.9, 4.65 + s, 2.96]
        g.beam('metal', a, b, 0.16, 0.13, ivory)
        g.trim(7.04, 4.6 + s, 2.96, 4.32, 0.13, 0.16, ivory)
      }
      for (let i = 0; i <= 14; i++) g.trim(-4.86 + 2 * i * run, 0.1 + 2 * i * rise, 2.96, 0.07, 1.23, 0.07, dark)
      for (let i = 0; i <= 4; i++) g.trim(5 + i, 4.65, 2.96, 0.076, 1.23, 0.076, dark)
    })
    planter(g, -35.65, 343.53, 5.31, 1.44, 0x607444, PI / 2)
    planter(g, -35.65, 359.81, 5.31, 1.44, 0x728549, PI / 2)
  } else {
    well(g, -29.02, -416.05, 38.95, 19.64)
    skylight(g, -18.12, -389.25, 18.6, 8.78, eave, PI / 2)
    condensers(g, -36.2, -398.33, eave, 4)
    condensers(g, -40.01, -368.79, eave, 5)
    planter(g, -17.32, -372.52, 7.28)
    planter(g, 5, -372.3, 7.28)
  }
}

function activityCentre(g, b, key) {
  const ring = b.geo[0][0],
    h = 13.24
  g.prism('brick', ring, 0.075, h - 0.075, 0x786f67, 'roof', 0x585656)
  course(g, ring, 0.09, 0.51, 0.37, 0x8a8177)
  course(g, ring, h - 0.22, 0.28, 0.35, lintel)
  parapet(g, ring, h, 0xa29a92, 0.28, 0.62)
  // Shallow drum between the dark south wall and the vertical roof screen.
  edges(
    g,
    lobby,
    (l, i) => {
      glazing(g, l + 0.04, 0.34, 11.46, 1, 0.07)
      g.trim(l / 2, 0.14, 0.19, 0.13, 11.93, 0.21, dark)
      for (const y of [4.1, 8.14]) g.trim(0, y, 0.11, l + 0.06, 0.17, 0.28, dark)
      if (i >= 2 && i <= 5) shopfront(g, l - 0.07, 0.27, 0.29, 3.38, i, true)
    },
    false
  )
  course(g, lobby, 11.77, 1.4, 0.26, 0x8a8177, false)
  g.surface(
    'pavers',
    [[283.56, 298.7], ...lobby.slice().reverse(), [306, 312.85], [283.56, 312.85]],
    0.139,
    0xbdb2a2
  )
  g.frame(297.6, 307, -0.062, () => {
    g.trim(0, 3.71, 1.04, 11.2, 0.36, 4.45, 0x9e998e)
    g.trim(0, 3.49, 3.32, 11.24, 0.96, 0.18, 0x304952)
    sign(g, key, 0, 3.58, 3.421, 5.87, 0.79)
    for (const s of sides) g.trim(5.3 * s, 0.14, 2.94, 0.28, 3.55, 0.28, 0x77736c)
  })
  condensers(g, 295.22, 299.82, h, 5)
  condensers(g, 295.22, 296.71, h, 5)
  const flank = ring.slice(3 + lobby.length)
  const south = ring[0]
  // Keep the auditorium walls quiet. The lower rooms have tall slit windows
  // and the north-east plaza has a glazed two-storey entrance.
  outside(g, [...flank, south], (l, i) => {
    if (i === flank.length || l < 3.1) return
    if (i === 8) {
      glazing(g, l - 0.87, 0.43, 10.73, Math.round(l / 1.65))
      g.trim(0, 4.58, 0.38, l - 0.63, 0.42, 0.74, lintel)
      entrance(g, key, 13.2, true)
      for (const s of sides) g.trim(s * (l / 2 - 1.45), 0.15, 0.31, 1.57, 12.44, 0.89, ivory)
      g.trim(0, 11.14, 0.31, l, 1, 0.92, ivory)
      return
    }
    if (i === 0 || i === 6) {
      for (let j = 0; j < 3; j++) g.frame(l * 0.21, 0, 0, () => diningWindow(g, 2.39, j, false))
      return
    }
    if (i === 3 || i === 4 || i === 7) {
      glazing(g, l - 2.8, 0.74, 10.76, Math.ceil(l / 1.64), 0.12, i === 3)
      for (const s of sides) g.trim(s * (l / 2 - 1.31), 0.1, 0.17, 0.53, 11.91, 0.49, 0xbdb5a9)
      g.trim(0, 11.49, 0.22, l - 1.82, 0.32, 0.68, lintel)
      return
    }
    const n = Math.max(1, Math.round(l / 4.42))
    for (let k = 0; k < n; k++)
      g.frame(((k + 0.5) / n - 0.5) * l, 0, 0, () => {
        for (let j = 0; j < 3; j++) {
          for (const s of sides) g.pane(s * 0.64, 0.98 + 4.2 * j, 0.05, 0.61, 2.76, 0.23, 0x3d535c)
        }
      })
  })
  span(g, ring[1], south, (l) => {
    for (let j = 0; j < 15; j++) {
      const x = ((j - 7) * l) / 15
      g.frame(x, 0, 0, () => {
        if (j < 5 || j > 11) {
          for (const s of sides) {
            g.pane(s * 0.91, 0.69, 0.09, 1.13, 10.83, 0.26, 0x364853)
            for (let k = 0; k < 3; k++) g.trim(s * 0.91, 3.46 + k * 3.57, 0.18, 1.19, 0.23, 0.18, 0x8a8076)
          }
        } else {
          for (let k = 0; k < 2; k++) diningWindow(g, 2.84, k, false)
          glazing(g, l / 15 - 0.41, 9.54, 2.19, 3)
        }
      })
    }
  })
  // Raised fly tower with a separate service roof on the diagonal axis.
  g.prism('brick', auditorium, h, 5.38, 0x766d64, 'concrete', 0xb3aa9f)
  course(g, auditorium, h, 0.33, 0.52, lintel)
  parapet(g, auditorium, 18.62, 0x898079, 0.24, 0.62)
  edges(g, auditorium, (l) => {
    const count = Math.ceil(l / 8)
    for (let i = 0; i < count; i++) g.trim(((i + 0.5) / count - 0.5) * l, h + 0.61, 0, 0.14, 4.56, 0.46, 0xb6b2a9)
  })
  g.frame(286.1, 257.8, PI / 4, () => {
    condensers(g, 4, 1, 18.63, 5)
    condensers(g, 4, -1.21, 18.63, 5)
    g.trim(0, 18.69, -3.22, 36.13, 0.29, 0.62, 0x8c8980)
    for (const x of [-16, 16]) g.trim(x, 18.63, 0, 2.56, 0.64, 1.61, 0x928778)
    g.trim(15.23, 20.39, -7.56, 7.84, 0.21, 4.23, 0x557788)
    for (const s of sides)
      for (const t of sides) g.trim(15.23 + 3.56 * s, 18.62, -7.56 + t * 1.67, 0.15, 1.78, 0.15, dark)
  })
  const lights = [
    [290.86, 287.64],
    [302.89, 275.44],
    [317.8, 290.04],
  ]
  g.prism('metal', lights, h, 0.56, 0x696b65, 'skylight', 0x64808b)
  for (let i = 1; i < 11; i++)
    for (let j = 0; j < 2; j++)
      g.line(
        'metal',
        mix2(lights[j], lights[2], i / 11),
        mix2(lights[j], lights[1 - j], i / 11),
        h + 0.56,
        0.11,
        0.092,
        0xa4a49d
      )
  // The open lattice on the roof is visible through the gaps between piers.
  g.box('brick', 306.62, h, 298.86, 3.12, 4.54, 15.17, brick)
  for (let i = 0; i < 5; i++) {
    const z = 292.14 + i * 3.32
    g.trim(312.3, h, z, 0.42, 4.36, 0.41, lintel)
    g.trim(309.52, h + 4.29, z, 6.04, 0.35, 0.35, lintel)
    g.trim(309.52, h + 3.12, z, 6.04, 0.24, 0.24, 0x898078)
  }
  for (let i = 0; i < 5; i++) g.trim(312.35, h + 1.9 + i * 0.42, 298.73, 0.127, 0.14, 13.92, dark)
  g.trim(335.01, h, 298.68, 42.95, 0.41, 10.93, 0xd5d2c7)
  const axis = [
    [313.53, 292.79],
    [356.49, 292.79],
    [356.49, 298.33],
    [313.53, 298.33],
  ]
  g.face('tile', axis.map(([x, z], i) => [x, h + (i < 2 ? 0.57 : 2.29), z]).reverse(), 0x49494b)
  g.trim(335, h, 298.33, 43, 2.29, 0.26, lintel)
  g.trim(335, h, 292.79, 43, 0.57, 0.35, ivory)
  for (const x of [313.55, 356.48])
    g.frame(x, 292.79, -PI / 2, () => {
      g.wall(
        'brick',
        [
          [0, h],
          [5.54, h],
          [5.54, h + 2.29],
          [0, h + 0.57],
        ],
        [],
        0,
        0.29,
        brick
      )
    })
}

function hallShutter(g, bay) {
  const { x, z, yaw } = hallPortal(bay)
  g.frame(x, z, yaw, () => {
    const depth = bay.edge === 0 ? 6.41 : 2.16
    g.surface('paving', shape(0, depth / 2, 5.6, depth + 0.16), 0.077, 0xc9bfb1)
    g.trim(0, 0.08, 0.21, 5.47, 4.7, 0.28, 0x535758)
    g.trim(0, 0.095, 0.36, 4.8, 4.385, 0.061, 0xa6a7a4)
    g.trim(0, 1.97, 0.399, 4.63, 2.36, 0.026, 0x4e5656)
    // Solid kick plate below a slatted shutter. Blue enamel number signs
    // are visible on all four gates. Only one numeral is clear in the photo.
    for (let k = 0; k < 33; k++)
      g.trim(0, 0.19 + 0.129 * k, 0.43, 4.74, k < 14 ? 0.02 : 0.071, 0.033, k < 14 ? 0x868887 : 0xbfc0bb)
    for (let j = -6; j <= 6; j++) g.trim(0.34 * j, 1.96, 0.428, 0.062, 2.39, 0.052, 0xafb0aa)
    for (const s of sides) g.trim(s * 2.51, 0.08, 0.31, 0.17, 4.52, 0.43, 0x716f69)
    g.trim(0, 4.52, 0.28, 5.22, 0.2, 0.41, 0x807f7b)
    g.trim(0, 4.98, 0.21, 2.64, 1.19, 0.41, 0x245995)
    if (bay.number) sign(g, 'hallBay', 0, 5.11, 0.424, 2.05, 0.87)
    else for (let i = 0; i < 2; i++) g.trim(0, 5.32 + i * 0.27, 0.421, i ? 1.43 : 1.06, 0.076, 0.017, ivory)
  })
}

function fieldhouse(g, b, key) {
  const ring = b.geo[0][0],
    [p, q, r, s, t] = ring
  const y = 13.44,
    high = b.h - 0.1
  // The fold is closer to the north eave. Clip both slopes and their seams
  // to the diagonal lot line, preserving the short return by Gate 4.
  const a = mix2(p, t, 0.374)
  const c = mix2(r, s, (a[1] + 0.37 - r[1]) / (s[1] - r[1]))
  const pt = ([x, z], h = y) => [x, h, z]
  g.prism('metal', ring, 0.075, 7.12, 0x8b9caa)
  g.prism('metal', ring, 7.19, y - 7.19, 0x747f8b)
  course(g, ring, 0.094, 0.45, 0.26, 0x797c7c)
  course(g, ring, y - 0.24, 0.32, 0.62, 0xe6e6e4)
  outside(g, ring, (l, i) => {
    const n = Math.max(2, Math.round(l / 6.45))
    const mid = mix2(ring[i], ring[(i + 1) % ring.length], 0.5)
    const gates = hallBays
      .filter((bay) => bay.edge === i)
      .map((bay) => (i === 0 ? mid[0] - bay.centre : bay.centre - mid[1]))
    for (let k = 0; k < n; k++) {
      const u = (k / n - 0.5) * l
      if (gates.every((door) => Math.abs(door - u) > 2.93)) g.trim(u, 0.12, 0.136, 0.16, y - 0.23, 0.23, 0xe2e3de)
    }
    // Long horizontal folded-metal courses, with a narrow louvre above.
    for (let k = 0; k < 22; k++) {
      const yy = 0.6 + k * 0.266
      g.trim(0, yy, 0.071, l, 0.069, 0.146, 0xb1bdc4)
      g.trim(0, yy - 0.054, 0.053, l, 0.045, 0.092, 0x667884)
    }
    for (let j = 0; j < 7; j++) g.trim(0, 6.46 + j * 0.093, 0.088, l, 0.06, 0.125, 0x56606a)
    for (let k = 0; k < 5; k++) g.trim(0, 7.52 + 1.28 * k, 0.019, l, 0.048, 0.073, 0x535f69)
    if (i === 0) {
      g.frame(-42.9, 0, 0, () => {
        g.trim(0, 0.09, 0.19, 2.43, 3.21, 0.35, 0xd6d3ca)
        shopfront(g, 2.09, 0.1, 0.37, 2.8, 4)
        g.trim(0, 3.32, 0.34, 3.26, 0.89, 0.27, 0x2f618a)
        sign(g, key, 0, 3.44, 0.483, 2.52, 0.63)
        g.surface('paving', shape(0, 3.26, 3.66, 6.55), 0.077, 0xc9bfb1)
      })
    }
    if (i === 0) gates.push(-42.9)
    if (!gates.length) return
    let prev = -l / 2 + 0.69
    for (const next of [...gates.sort((x, y) => x - y).map((v) => v - 3.18), l / 2 - 0.66]) {
      if (next - prev > 1.1) {
        const u = (prev + next) / 2
        g.trim(u, 0.09, 0.83, next - prev, 0.86, 1.34, 0x496037)
        g.trim(u, 0.09, 1.68, next - prev, 0.33, 0.65, 0x779343)
      }
      prev = next + 6.36
    }
  })
  signMaterial(g.mats, 'hallBay', '4号门', '#f7f7ee', 'Microsoft YaHei,sans-serif', 8)
  for (const bay of hallBays) hallShutter(g, bay)
  const east = pt(r, lerp(y, high, (r[1] - q[1]) / (c[1] - q[1])))
  g.face('roof', [pt(p), pt(a, high), pt(c, high), pt(q)], 0xe1dfdc)
  g.face('roof', [pt(q), pt(c, high), east], 0xe1dfdc)
  g.face('roof', [pt(a, high), pt(t), pt(s), pt(c, high)], 0xd9d8d8)
  g.beam('metal', pt(a, high), pt(c, high), 0.62, 0.18, ivory)
  g.face('metal', [pt(p), pt(t), pt(a, high)], 0x9fa7ac)
  g.face('metal', [pt(q), east, pt(r)], 0x9fa7ac)
  g.face('metal', [pt(r), east, pt(c, high), pt(s)], 0x9fa7ac)
  for (const [u, v] of [
    [pt(p), pt(a, high)],
    [pt(t), pt(a, high)],
    [pt(s), pt(c, high)],
    [pt(c, high), east],
    [east, pt(q)],
  ])
    g.beam('metal', u, v, 0.43, 0.32, ivory)
  for (const [u, v] of [
    [p, q],
    [t, s],
  ]) {
    g.line('metal', u, v, y - 0.2, 0.39, 0.74, 0xe1dfdb)
    for (let k = 1; k < 39; k++) {
      const end = mix2(u, v, k / 39),
        top = mix2(a, c, k / 39)
      g.beam('metal', pt(end), pt(top, high), 0.076, 0.082, 0xc9c7c2)
    }
    // Low strip vents near the western gable.
    const vent = (f) => pt(mix2(mix2(u, v, 0.06), mix2(a, c, 0.06), f), lerp(y, high, f) + 0.092)
    g.beam('metal', vent(u === p ? 0.91 : 0.61), vent(1), 1.77, 0.164, 0x61696e)
  }
}
export function campusLife(g, b) {
  const key = 'entry' + b.id
  signMaterial(g.mats, key, b.name, '#f4ecdb', 'KaiTi,STKaiti,serif', 25)
  if (b.kind === 'union') activityCentre(g, b, key)
  else if (b.kind === 'fieldhouse') fieldhouse(g, b, key)
  else dining(g, b, key)
}
