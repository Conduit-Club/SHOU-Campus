import { PI } from './geometry.js'
import { bounds, shape, subdivision } from './fabric.js'
import { hip, sides, parapet } from './details.js'
import { apartmentGreen, fireAprons, phaseFourRing, transport, workshops } from './north-courts.js'

const edge = 0xebe9e2,
  glass = 0x364a59,
  slate = 0x424650

// The utility building is set back from the oblique approach to Gate 2.
// Keep the aligned south eaves and the step between the two roof ridges.
export function powerHouse(g, b) {
  g.group(b.name, () => {
    for (const [i, [ring]] of b.geo.entries()) {
      const { x, z, w, d } = bounds(ring)
      const rise = i ? 1.56 : 2.03,
        eaves = b.heights[i] - rise
      g.frame(x, z, 0, () => {
        g.box('brick', 0, 0.07, 0, w, eaves - 0.08, d, 0xd6c9b9)
        g.trim(0, 0.07, 0, w + 0.19, 0.6, d + 0.19, 0x908579)
        g.trim(0, eaves - 0.35, 0, w + 0.62, 0.35, d + 0.61, edge)
        hip(g, 0, 0, w + 0.7, d + 0.73, eaves, rise, w - d, 0.16, 0x4a4948)
        for (const s of sides) {
          g.frame(0, (s * d) / 2, s < 0 ? PI : 0, () => {
            const n = i ? 5 : 7
            for (let k = 0; k < n; k++) {
              const u = ((k + 0.5 - n / 2) * w) / n
              g.trim(u - w / n / 2 + 0.13, 0.34, 0.04, 0.29, eaves - 0.64, 0.36, 0xb7aa9b)
              g.pane(u, eaves - 2.21, 0.05, 2.71, 1.16, 0.16, glass)
              for (const t of [-1, 0, 1]) g.trim(u + t * 0.68, eaves - 2.21, 0.18, 0.073, 1.19, 0.14, slate)
              g.trim(u, eaves - 2.32, 0.11, 2.86, 0.13, 0.37, edge)
              const door = k === 1 || k === n - 2
              if (door) {
                g.trim(u, 0.09, 0.12, 2.76, 3.26, 0.21, 0x656965)
                g.trim(u, 0.12, 0.24, 0.051, 3.22, 0.082, slate)
                g.trim(u, 3.41, 0.52, 3.49, 0.17, 1.18, 0xad9d87)
              } else {
                g.trim(u, 1.64, 0.09, 2.39, 1.04, 0.14, slate)
                for (let j = 0; j < 7; j++) g.trim(u, 1.62 + 0.15 * j, 0.19, 2.45, 0.082, 0.17, 0x888580)
              }
            }
          })
        }
      })
    }
  })
}

// B015–B018. The site plan's north entrance is offset towards the
// projecting eastern staircase. The timber-lined opening in the view
// from the southwest is the secondary door. They are not a throughway.
function apartmentLobby(g, main) {
  const half = main ? 3.82 : 3.4
  const glassWidth = main ? 4.12 : 3.37
  g.pane(0, 0.15, 0.073, half * 2, 3.12, 0.15, glass)
  g.trim(0, 0.14, 0.43, glassWidth + 0.33, 2.91, 0.74, 0xb2a89b)
  g.pane(0, 0.16, 0.869, glassWidth, 2.79, 0.18, glass)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) g.trim(s * (half - 0.18 - i * 0.32), 0.13, 0.38, 0.156, 3.06, 0.78, 0x81614b)
    g.trim(s * (half + 0.068), 0.11, 0.34, 0.21, 3.09, 0.89, 0x70523d)
    g.pane(s * (half + 0.7), 1.14, 0.12, 0.53, 1.2, 0.13, 0xd5c5a0)
    g.trim(s * (glassWidth / 2 - 0.08), 0.17, 0.982, 0.09, 2.72, 0.086, slate)
    g.trim(s * 0.146, 0.86, 1.008, 0.053, 0.78, 0.077, 0xd8c6ac)
    if (main) g.trim(s * 1.02, 0.163, 0.99, 0.085, 2.72, 0.09, slate)
  }
  g.trim(0, 0.16, 0.99, 0.075, 2.71, 0.076, slate)
  g.trim(0, 2.39, 0.99, glassWidth, 0.084, 0.086, slate)
  g.trim(0, 3.04, 0.69, 2 * half + 0.37, 0.187, 1.56, 0x604c40)
  g.trim(0, 3.21, 0.86, 2 * half + 0.58, 0.23, 1.8, edge)
  if (main) {
    g.trim(0, 2.73, 1.635, 4.62, 0.61, 0.29, 0xcfc4ad)
    for (const s of sides) {
      g.trim(s * 1.36, 2.96, 1.787, 1.4, 0.025, 0.032, 0x8b8379)
      g.unit('illuminated', s * 1.62, 2.71, 1.616, 0.42, 0.032, 0.118, 0xffedd1)
    }
  }
  g.tread(0, 0.062, 1.21, glassWidth + 0.71, 0.105, 1.77, 0xbeb7ab)
}

function apartmentElevation(g, b, s, lo, hi) {
  const l = hi - lo,
    centre = (lo + hi) / 2
  const floor = 3.62,
    eaves = 34.22,
    step = (eaves - floor) / (b.f - 1)
  const pitch = l / 10
  const main = s < 0,
    entry = s * ((main ? b.entryOffset : b.rearOffset) - centre)
  g.frame(centre, s * 9, main ? PI : 0, () => {
    for (let i = 0; i < 12; i++) {
      const u = ((i - 5.5) * (l - 1.99)) / 12
      if (Math.abs(u - entry) < 5.19) continue
      g.pane(u, 1.02, 0.04, 1.52, 1.77, 0.16, glass)
      g.trim(u, 0.95, 0.064, 1.79, 0.096, 0.32, edge)
      g.trim(u, 1.04, 0.136, 0.075, 1.72, 0.09, slate)
    }
    g.frame(entry, 0, 0, () => apartmentLobby(g, main))
    // One atlas panel per storey and bay. The thin intermediate strips
    // alternate paired windows with darker vertical glazing in the middle.
    g.face(
      'phaseWindow',
      [
        [-l / 2, floor, 0],
        [l / 2, floor, 0],
        [l / 2, eaves, 0],
        [-l / 2, eaves, 0],
      ],
      0xf8f8f6,
      [0, 0, 10, 0, 10, b.f - 1, 0, b.f - 1]
    )
    g.trim(0, floor - 0.26, 0.16, l + 0.38, 0.29, 0.58, edge)
    for (let j = 1; j < b.f; j++) {
      const y = floor + (j - 1) * step
      g.trim(0, y + 0.029, 0.095, l + 0.17, 0.29, 0.36, edge)
      g.trim(0, y + 1.03, 0.15, l - 0.33, 0.065, 0.11, 0xbabbb7)
    }
    for (let i = -5; i <= 5; i++) {
      const u = i * pitch
      g.trim(u, floor, 0.073, Math.abs(i) === 5 ? 0.39 : 0.31, eaves - floor, 0.4, edge)
      if (Math.abs(i) >= 3 || i === 0) continue
      g.pane(u, floor, 0.25, 1.27, eaves - floor - 0.16, 0.24, glass)
      for (const t of sides) g.trim(u + t * 0.69, floor, 0.29, 0.149, eaves - floor, 0.31, 0xa9a298)
      for (let j = 1; j < b.f; j++) {
        const y = floor + (j - 1) * step
        g.trim(u, y, 0.38, 1.34, 0.31, 0.081, 0x726e6a)
        g.trim(u, y + 1.03, 0.38, 1.3, 0.064, 0.077, slate)
      }
    }
  })
}

// East and west gables are offset. A pierced white lift tower meets a
// dark hipped roof. Rooftop equipment heights are approximate.
function apartmentEnd(g, x, z, width, turn, slot) {
  const eaves = 34.22
  g.frame(x, z, turn, () => {
    g.trim(0, 3.61, -0.065, width, eaves - 3.6, 0.15, 0xe5e3df)
    g.trim(0, 3.34, 0.05, width, 0.29, 0.18, edge)
    if (!slot) return
    g.pane(0, 0.42, 0.039, 2.38, eaves - 0.5, 0.16, glass)
    for (const t of sides) g.trim(t * 1.21, 0.11, 0.086, 0.12, eaves - 0.08, 0.29, 0x696b70)
    for (let j = 0; j < 10; j++) {
      const y = j === 0 ? 0.4 : 3.62 + (j - 1) * 3.4
      g.trim(0, y, 0.12, 2.32, 0.65, 0.138, 0x555b61)
      g.trim(0, y + 0.67, 0.184, 2.38, 0.145, 0.32, 0x41464a)
      g.trim(0, y + 1.8, 0.13, 2.32, 0.06, 0.06, slate)
      g.trim(0, y + 0.81, 0.138, 0.057, 2.49, 0.047, slate)
      for (const t of sides)
        g.trim((t * (width + 2.49)) / 4, y + 0.39, 0.016, (width - 2.49) / 2, 0.054, 0.039, 0xb2b0ac)
    }
  })
}

function apartmentRoof(g, b) {
  const eaves = 34.22
  g.prism('stone', phaseFourRing, eaves, 0.38, edge)
  hip(g, -0.47, 0.08, 35.46, 18.98, eaves + 0.38, 2.49, 27.39, 10.3, slate)
  g.trim(-0.47, 37.09, 0.08, 27.4, 0.13, 10.32, 0xc4c3ba)
  parapet(g, -0.47, 0.08, 27.61, 10.63, 37.15, 0.32, edge, 0.18)
  for (const [x, z, w, d, top] of [
    [-16.63, 1.2, 8.52, 5.67, 40.06],
    [16.42, -4.82, 8.7, 8.17, b.h],
  ]) {
    g.trim(x, eaves + 0.31, z, w, top - eaves - 0.68, d, edge)
    for (const t of sides) {
      g.pane(x, 37.42, z + (t * d) / 2, w - 0.95, 1.47, 0.142, glass)
      for (let j = 0; j < 5; j++)
        g.trim(x, 37.5 + j * 0.281, z + t * (d / 2 + 0.07), w - 0.83, 0.093, 0.135, 0x777678)
    }
    g.trim(x, top - 0.41, z, w + 0.17, 0.23, d + 0.19, 0xaaaba6)
    parapet(g, x, z, w + 0.19, d + 0.23, top - 0.28, 0.19, edge, 0.16)
  }
  for (const v of [-2.31, 2.14]) {
    g.trim(-0.43, 37.21, v, 20.42, 0.19, 2.31, 0xaaa9a0)
    for (let i = -6; i <= 6; i++) g.trim(-0.43 + i * 1.56, 37.4, v, 1.47, 0.086, 2.2, 0x374856)
  }
}

export function phaseFourResidence(g, b) {
  const { x, z } = bounds(b.geo[0][0])
  g.frame(x, z, 0, () => {
    g.prism('brick', phaseFourRing, 0.077, 3.55, 0x9a9896)
    g.prism(
      'stone',
      phaseFourRing.map(([u, v]) => [u * 1.004, v * 1.009]),
      0.077,
      0.395,
      0x82796e
    )
    apartmentElevation(g, b, -1, -17.2, 21)
    apartmentElevation(g, b, 1, -21, 19.76)
    apartmentEnd(g, -21, 2.37, 13.26, -PI / 2, true)
    apartmentEnd(g, 21, -5.03, 7.94, PI / 2, true)
    apartmentEnd(g, 19.76, 3.97, 10.06, PI / 2, false)
    apartmentEnd(g, -17.2, -6.63, 4.74, -PI / 2, false)
    apartmentEnd(g, -19.1, -4.26, 3.8, PI, false)
    apartmentEnd(g, 20.38, -1.06, 1.24, 0, false)
    apartmentRoof(g, b)
  })
}
// The green double court between B016 and the internal drive is also
// an assembly space on the site plan. Keep it level and free of posts.
export function apartmentGrounds(g) {
  const { x, z, w, d } = apartmentGreen
  g.group('第18小区 · 活动场', () =>
    g.frame(x, z, 0, () => {
      g.surface('paving', shape(0, 0, w + 0.72, d + 0.69), 0.069, 0xbebbb0)
      g.surface('paint', shape(0, 0, w, d), 0.079, 0x4b9982)
      for (const s of sides) {
        const centre = s * 7.24
        g.surface('paint', shape(0, centre, 6.1, 13.4), 0.083, 0x498a7b)
        const mark = (u, v, dx, dz) => g.surface('paint', shape(u, v + centre, dx, dz), 0.092, 0xede6ce)
        for (const t of sides) {
          for (const u of [2.59, 3.05]) mark(t * u, 0, 0.052, 13.45)
          for (const v of [1.98, 5.94, 6.7]) mark(0, t * v, 6.1, 0.052)
          mark(0, t * 4.34, 0.05, 4.72)
        }
        mark(0, 0, 6.1, 0.055)
      }
    })
  )
  // Crossed yellow rectangles are discernible on the finished aprons.
  // Omit stripes under the central access path through each lodge.
  g.group('四期学生公寓 · 登高场地', () => {
    for (const [a, b, axis, depth] of fireAprons) {
      const v = axis - depth / 2,
        u = axis + depth / 2
      g.surface('asphalt', shape((a + b) * 0.5, axis, b - a + 0.89, depth + 0.74), 0.068, 0x696766)
      const p = [
        [a, v],
        [a, u],
        [b, u],
        [b, v],
      ]
      g.strip('paint', p, 0.11, 0.086, 0xe7bf68, true)
      g.strip('paint', [p[0], p[2]], 0.094, 0.086, 0xdbb567)
      g.strip('paint', [p[1], p[3]], 0.094, 0.086, 0xdbb567)
    }
  })
}

export function transportOffice(g, b) {
  g.group(b.name, () =>
    g.frame(transport.x, transport.z, transport.yaw, () => {
      for (const [i, [x, z, w, d]] of workshops.entries()) {
        const shed = i >= 3
        const top = b.heights[i],
          eaves = top - (shed ? 0.85 : 1.8)
        if (shed) {
          g.box('metal', x, 0.06, z, w, eaves - 0.06, d, 0xa8b4c2)
          for (let j = -2; j <= 2; j++) {
            g.trim(x + j * 5.25, 0.11, z - d / 2 - 0.08, 4.72, 2.94, 0.19, 0x69747c)
            for (let n = 1; n <= 6; n++)
              g.trim(x + j * 5.25, 0.11 + n * 0.44, z - d / 2 - 0.2, 4.74, 0.053, 0.08, 0x959b9c)
          }
        } else subdivision(g, 'brickBays', shape(x, z, w, d), 0.06, eaves, 0xeadbc8, 3.48, 1)
        g.trim(x, eaves - 0.15, z, w + 0.84, 0.18, d + 0.88, 0xe3ddce)
        hip(
          g,
          x,
          z,
          w + 0.93,
          d + 0.95,
          eaves,
          top - eaves,
          w >= d ? (shed ? w : w - 5.5) : 0.16,
          d > w ? d - 5.5 : 0.16,
          shed ? 0x4d77a2 : 0x874e43
        )
      }
      g.surface('paving', shape(9.37, 16.27, 16.19, 9.37), 0.067, 0xb8b1a2)
      g.pane(-22, 0.13, 2.91, 3.13, 3.24, 0.34, glass)
      g.trim(-22, 3.37, 3.63, 4.6, 0.29, 2.54, edge)
    })
  )
}
