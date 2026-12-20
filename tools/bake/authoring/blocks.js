import { PI, D, rng, tint } from './geometry.js'
import { signMaterial, sign } from './materials.js'
import { Kit, atlas, bounds, shape, span, subdivision, polyHit } from './fabric.js'
import { theatreSite, theatreWing, theatreCourt, theatreHall } from './layout.js'
import { sixthGate } from './gate-six.js'
import { firstGate } from './gate-one.js'
import { minorEntrances } from './side-gates.js'
import { researchBuildings } from './research.js'
import { westLab } from './west-labs.js'
import { parcelCentre, serviceHut, stores } from './service.js'
import { workyards } from './workyards.js'
import { administration } from './administration.js'
import { lakeFaculties } from './faculties.js'
import { northArc } from './lakefront.js'
import { transportOffice, phaseFourResidence, powerHouse } from './north-housing.js'
import { thirdGate, thirdBooths } from './north-courts.js'
import { hip as hipDeck } from './details.js'
import { firstTeaching, secondTeaching } from './first.js'
import { twinCourts } from './classrooms.js'
import {
  courtyardRoom,
  courtyardLink,
  courtyardGardens,
  numberPlates,
  balconies,
  solarRoof,
  unitDoors,
  tracksideResidence,
} from './residence.js'
import { sharedBuildings } from './shared.js'
import { campusLife } from './campus-life.js'
import { laboratories, suyou } from './laboratories.js'
const sides = [-1, 1],
  stone = 0xe2d7c3,
  limestone = 0xc9bca9,
  base = 0x827a71,
  slate = 0x575961,
  glass = 0x344957,
  edge = 0xe4ded3
const rand = rng(3482)
function rim(g, ps, y, w, h, c) {
  for (let j = 0; j < ps.length; j++)
    span(g, ps[j], ps[(j + 1) % ps.length], (l) => g.trim(0, y, 0, l + w * 0.5, h, w, c))
}
function hip(g, x, z, w, d, y, h, flat = 0.11, c = slate, noise = rand) {
  if (w < d) {
    g.frame(x, z, PI / 2, () => hip(g, 0, 0, d, w, y, h, flat, c, noise))
    return
  }
  const A = shape(x, z, w, d),
    B = shape(x, z, Math.max(w - d + d * flat, 0.4), d * flat)
  const pt = ([x, z], y) => [x, y, z]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const a = pt(A[i], y),
      b = pt(A[j], y),
      v = pt(B[j], y + h),
      u = pt(B[i], y + h)
    g.face('roof', [a, b, v, u], tint(c, 0.95 + 0.1 * noise()))
    g.beam('metal', a, u, 0.14, 0.13, 0x6b6b70)
  }
  g.surface('tile', B, y + h, c)
  rim(g, A, y - 0.22, 0.27, 0.29, 0xb3ac9f)
}
function surround(g, x, z, w, d, y, b, h, c) {
  for (const side of sides) {
    g.trim(x, y, z + (side * d) / 2, w + b, h, b, c)
    g.trim(x + (side * w) / 2, y, z, b, h, d, c)
  }
}
function plant(g, x, z, w, d, y, n) {
  // A bank of exhaust fans on an acoustic curb.
  const wide = Math.min(2.08, (w - 0.7) / n)
  g.trim(x, y, z, wide * n + 0.85, 0.28, d + 0.45, 0x696762)
  for (let j = 0; j < n; j++) {
    const u = x + (j - n * 0.5 + 0.5) * wide
    g.trim(u, y + 0.28, z, wide - 0.15, 0.87, d, 0xb8b4ac)
    g.trim(u, y + 1.15, z, wide * 0.73, 0.04, d * 0.64, 0x51555a)
    for (let m = -1; m <= 1; m++) g.trim(u + m * wide * 0.19, y + 1.19, z, 0.053, 0.045, d * 0.64, 0xa09b9a)
  }
}
function shell(
  g,
  geo,
  H,
  floors,
  {
    mat = 'brickBays',
    color = 0xf3eee8,
    module = 3.9,
    y = 0.05,
    trim = limestone,
    roof = slate,
    detail = true,
  } = {}
) {
  for (const [ring, ...holes] of geo) {
    subdivision(g, mat, ring, y, H, color, module, floors, holes)
    g.surface('tile', ring, H, roof, holes)
    g.surface('concrete', ring, y, base, holes, true)
    for (const ps of [ring, ...holes]) {
      rim(g, ps, H - 0.44, 0.72, 0.52, trim)
      rim(g, ps, H + 0.08, 0.42, 0.25, 0xebe2ce)
      rim(g, ps, y, 0.36, 0.54, base)
      if (!detail) continue
      for (let j = 0; j < ps.length; j++)
        span(g, ps[j], ps[(j + 1) % ps.length], (l) => {
          if (l < 2.7) return
          const n = Math.round(l / module)
          for (let i = 0; i < n; i += 2) g.trim(l * (i / n - 0.5), y, 0, 0.51, H - y, 0.77, trim)
          for (let k = 1; k < floors; k++) g.trim(0, y + ((H - y) * k) / floors, 0, l + 0.07, 0.151, 0.41, trim)
        })
    }
    const b = bounds(ring)
    for (let x = b.xmin + 6; x < b.xmax - 4; x += 18)
      for (let z = b.zmin + 6; z < b.zmax - 4; z += 19) {
        if (
          polyHit([x, z], [ring, ...holes]) &&
          shape(x, z, 9, 6).every((p) => polyHit(p, [ring, ...holes])) &&
          rand() > 0.36
        )
          plant(g, x, z, 7, 2.7, H + 0.01, 3)
      }
  }
}
function cabinet(g, x, z, w, d, h, a = 0, noise = rand) {
  g.frame(x, z, a * D, () => {
    g.box('brick', 0, 0.06, 0, w, h, d, 0x786a5b)
    for (const s of sides) {
      g.pane(0, 1, (s * d) / 2, w - 0.9, h - 2.3, 0.17, glass)
      for (let i = -3; i <= 3; i++) g.trim((i * (w - 1)) / 7, 1, s * (d / 2 + 0.09), 0.12, h - 2.3, 0.13, edge)
    }
    for (let j = 0; j < h - 2; j += 4) surround(g, 0, 0, w, d, j + 1, 0.46, 0.17, limestone)
    surround(g, 0, 0, w + 0.2, d + 0.2, h, 0.67, 0.52, edge)
    hip(g, 0, 0, w + 1, d + 1, h + 0.59, 2.42, 0.11, slate, noise)
  })
}
function labs(g) {
  laboratories(g)
  suyou(g)
  lakeFaculties(g)
}
function gateway(g) {
  signMaterial(g.mats, 'campusName', '上海海洋大学', '#28272a', 'KaiTi, STKaiti, serif', 38, 'normal')
  signMaterial(g.mats, 'gateInk', '上海海洋大学', '#342d28', 'KaiTi, STKaiti, serif', 65)
  sixthGate(g)
  firstGate(g)
  g.group('校门 3', () =>
    g.frame(thirdGate.x, thirdGate.z, thirdGate.yaw, () => {
      for (const [x, w] of thirdBooths) {
        g.box('stone', x, 0.08, 0, w, 1.15, 4.25, 0xb3ad9e)
        g.pane(x, 1.23, 0, w - 0.38, 1.9, 3.92, glass)
        for (const s of sides) {
          for (const t of sides) g.trim(x + s * (w / 2 - 0.23), 1.23, t * 1.98, 0.46, 2, 0.33, edge)
          for (let j = -1; j <= 1; j++) g.trim(x + j * w * 0.23, 1.22, s * 1.98, 0.12, 1.98, 0.21, 0x6f6e65)
        }
        g.trim(x, 3.09, 0, w + 0.77, 0.29, 4.83, stone)
        g.trim(x, 3.38, 0, w + 0.32, 0.09, 4.51, slate)
        g.surface('paving', shape(x, 0, w + 1.5, 6.12), 0.081, 0xc6c2b5)
      }
      g.trim(-9.54, 2.56, 2.22, 6.33, 0.91, 0.24, edge)
      sign(g, 'gateInk', -9.54, 2.64, 2.36, 5.41, 0.76)
      for (const s of sides) {
        g.trim(3.55 * s, 0.08, 0, 0.39, 1.11, 0.43, 0x626967)
        g.trim(3.55 * s, 1.19, 0, 0.29, 0.17, 0.31, 0xe0bb61)
        for (const t of sides) {
          g.trim(3.63 * s, 0.09, t * 2.14, 0.11, 0.94, 0.11, 0x90948c)
          g.trim(3.63 * s, 0.92, t * 1.12, 0.075, 0.09, 2.16, 0xc1c4bf)
        }
      }
    })
  )
  minorEntrances(g)
}
function theatre(g) {
  signMaterial(g.mats, 'theatre', '海剧场', '#13659a', 'KaiTi,STKaiti,serif', 18)
  signMaterial(g.mats, 'theatreEn', 'HI THEATRE', '#eeeeea', 'Arial,sans-serif', 5)
  g.group('学术文化中心 · 海剧场', () => {
    // The glazed bow faces east. The tips of the
    // two low wings are on the long N–S diagonal of footprint 31.
    g.frame(theatreSite.x, theatreSite.z, theatreSite.yaw, () => {
      g.surface(
        'paving',
        [
          [-13, 70],
          [-18, 43],
          [-28, 28],
          [-23, 16],
          [23, 16],
          [21, 31],
          [14, 70],
        ],
        0.076,
        0xd9d0c2
      )
      for (let i = 0; i < 4; i++)
        g.ring('paint', 0, 1, 38 + i * 2, 38.14 + i * 2, -0.46, 0.46, 0.083, 0, 0x9c9187, 46)
      const hall = theatreHall()
      g.prism('stone', hall, 0.04, 18.72, 0xdad6cd, 'concrete', 0xbeb9af)
      rim(g, theatreHall(15.27), 18.71, 0.43, 0.82, 0xefece2)
      for (const s of sides) {
        // Vertical fins run continuously around the drum and its two flat sides.
        g.frame(0, s > 0 ? 11.1 : -10.3, s > 0 ? 0 : PI, () => {
          for (let i = -14; i <= 14; i++)
            g.frame(0, 0, (i * PI) / 28, () => {
              g.trim(0, 7.99, 15.37, 0.23, 10.81, 0.31, 0xece7dc)
              g.trim(0.18, 7.99, 15.37, 0.1, 10.81, 0.13, 0x888680)
            })
        })
        for (let i = -6; i <= 6; i++) g.trim(s * 15.37, 8, 0.4 + i * 1.56, 0.29, 10.8, 0.26, 0xe7e3db)
        plant(g, 6.08 * s, 12.61, 3.05, 1.98, 18.77, 2)
        g.trim(s * 12.9, 18.76, 2.16, 2.6, 2.64, 3.22, 0xe1dfd8)
        g.trim(s * 12.9, 21.4, 2.16, 2.84, 0.16, 3.45, 0xedece5)
      }
      // The fly tower rises behind the lower curved roof. The rear portion
      // of its plant deck is screened by a narrow band of glazing.
      g.box('concrete', 0, 18.76, -8.36, 27.55, 3.15, 18.42, 0xeae7e0)
      g.trim(0, 21.91, -8.36, 27.85, 0.27, 18.83, 0xdedbd2)
      for (let i = -4; i <= 4; i++) {
        g.trim(i * 3, 22.141, -8.36, 0.07, 0.039, 18.6, 0xafada7)
        g.pane(i * 2.91, 20.1, -17.61, 2.77, 1.12, 0.1, 0x748a8b)
      }
      for (const s of sides) {
        // A recessed court through each wing, with a parapet, reveal and glazing.
        const side = theatreWing(s),
          court = theatreCourt(s)
        g.prism('stone', side, 0.07, 12.31, 0xe2ded0, 'roof', 0x575b61, [court])
        rim(g, side, 12.32, 0.53, 0.7, 0xebe6d7)
        rim(g, court, 12.33, 0.32, 0.34, 0xdad8cf)
        g.surface('paving', court, 0.093, 0x88887b)
        for (const i of [2, 4, 7]) {
          span(g, court[i], court[(i + 1) % court.length], (l) => {
            for (const y of [1.51, 6.83]) {
              g.pane(0, y, 0, l - 0.48, 3.43, 0.18, 0x37484d)
              for (let j = -2; j <= 2; j++) g.trim((j * (l - 0.5)) / 6, y, 0, 0.09, 3.46, 0.22, 0xc4c4bc)
            }
          })
        }
        for (const i of [1, 2])
          span(g, side[i], side[i + 1], (l) => {
            g.pane(0, 1.36, 0, l - 1.6, 9.3, 0.36, 0x445d69)
            for (let j = 1; j < 16; j++) {
              const u = l * (j / 16 - 0.5)
              g.trim(u, 0.16, 0, 0.58, 11.86, 0.87, 0xece4d5)
              g.trim(u + 0.83, 1.34, 0, 0.074, 9.34, 0.405, 0x2f373e)
            }
            for (const y of [3.9, 7.63, 9.4]) g.trim(0, y, 0, l, 0.128, 0.46, 0x5d6668)
            for (const y of [1.16, 4.8, 10.56]) g.trim(0, y, 0, l, 0.41, 0.86, edge)
          })
        g.trim(s * 16.25, 0.13, 26.33, 1.61, 12.76, 6.11, 0xeee9d9)
        g.trim(s * 16.25, 10.21, 29.4, 1.22, 0.67, 0.18, 0x343f41)
        for (let j = 0; j < 8; j++) g.trim(s * 14.2, 6.1 + 0.5 * j, 29.02, 2.55, 0.205, 1.25, 0xa3a49f)
        g.trim(s * 11.3, 12.55, 24.21, 0.42, 1.79, 9.7, 0xccc6b8)
        g.trim(s * 7.22, 12.61, 27.18, 6.4, 0.32, 0.89, 0xbdbdb5)
        g.trim(s * 4.34, 12.61, 26.26, 0.78, 0.32, 2.5, 0xc5c3bd)
        plant(g, s * 8.32, 27.46, 3.62, 1.18, 12.94, 2)
      }
      g.box('stone', 0, 0.09, -26.9, 32.3, 11.85, 8.86, 0xd6d1c5)
      g.pane(0, 1.05, -31.38, 23.8, 8.84, 0.18, 0x48606a)
      for (let j = -6; j <= 6; j++) g.trim(j * 1.93, 0.12, -31.52, 0.26, 11.25, 0.43, edge)
      g.trim(0, 11.8, -27, 32.8, 0.53, 9.32, stone)
      const band = (m, a, b, y, h, c, theta = 0.61) => g.ring(m, 0, 1, a, b, -theta, theta, y, h, c, 45)
      band('glass', 19, 31, 0.05, 11.7, 0x415d72)
      for (const s of sides) {
        g.frame(0, 1, s * 0.514, () => {
          g.trim(0, 0.13, 31.17, 6.01, 11.76, 0.63, 0xe5dfd2)
          g.pane(-s * 0.54, 1.41, 31.5, 2.94, 9.31, 0.16, 0x374444)
          for (let k = 0; k < 19; k++) g.trim(-s * 0.54, 1.6 + k * 0.48, 31.6, 2.97, 0.138, 0.27, 0x6b7474)
        })
      }
      for (let j = -12; j <= 12; j++)
        g.frame(0, 1, 0.05 * j, () => {
          g.trim(0, 0.08, 31.02, 0.104, 11.89, 0.19, 0x302e2d)
          g.trim(0, 4.93, 32, 0.087, 0.2, 3.88, 0x94958c)
          if (Math.abs(j) < 6) {
            g.unit(j % 3 === 0 ? 'hot' : 'pane', 0, 1.33, 31.13, 1.36, 2.71, 0.11, 0x304959)
            g.trim(0, 1.33, 31.2, 0.06, 2.76, 0.08, 0x493d34)
            for (const s of sides) g.trim(s * 0.11, 2.12, 31.27, 0.032, 0.64, 0.065, 0xdad4c8)
          }
          if (Math.abs(j) === 8 || Math.abs(j) === 12) g.trim(0, 0.16, 31.04, 1.33, 12.4, 1.44, 0xe7e1d5)
        })
      for (const y of [2.8, 4.1, 6.67, 8.72, 10.69]) band('metal', 30.94, 31.12, y, 0.12, 0x313636)
      band('skylight', 28, 34.33, 4.86, 0.165, 0x9eafb1)
      band('roof', 18.95, 31, 11.67, 0.94, 0x515a57)
      band('stone', 30.62, 31.82, 11.67, 1.26, 0xf3ebdb)
      const { count, radius, run, rise, halfAngle } = theatreSite.steps
      for (let i = 0; i < count; i++)
        band(
          'stone',
          30.6,
          radius - i * run,
          0.06 + i * rise,
          rise + 0.003,
          i % 2 ? 0xccc2b3 : 0xd7cfc0,
          halfAngle
        )
      g.frame(-23.5, 31, -0.28, () => {
        g.trim(0, 0.086, 0, 9.2, 0.25, 4.7, 0x85904c)
        g.trim(0, 0.34, 0, 5.4, 0.24, 0.72, 0xefece4)
        sign(g, 'theatreEn', 0.24, 0.59, 0.13, 3.89, 0.44)
        sign(g, 'theatre', 0.61, 1, 0.11, 3.07, 1.31)
        for (const s of sides) {
          g.face(
            'glass',
            [
              [-1.54, 1.1, 0],
              [-2.48 + s * 0.68, 2.37, 0.26],
              [-1.53, 1.86, 0.32],
            ],
            0x27a3dc
          )
        }
        g.beam('metal', [-1.54, 1.12, 0], [-2.18, 0.53, 0.12], 0.09, 0.13, 0x298fc4)
      })
    })
  })
}
export function makeInstitutes(mats) {
  const g = new Kit(mats, 354)
  firstTeaching(g)
  secondTeaching(g)
  twinCourts(g)
  northArc(g)
  labs(g)
  administration(g)
  researchBuildings(g)
  theatre(g)
  gateway(g)
  return g.finish('教学科研 · 主校园')
}
function dormitory(g, b) {
  if (b.id === 58 || b.id === 59) return tracksideResidence(g, b)
  if (b.kind === 'newdorm') return phaseFourResidence(g, b)
  const { x, z, w, d } = bounds(b.geo[0][0])
  const high = b.h > 29,
    side = d > w,
    W = side ? d : w,
    L = side ? w : d
  const H = b.h + (b.id % 3) * 0.042,
    step = H / b.f
  g.frame(x, z, side ? PI / 2 : 0, () => {
    const ps = shape(0, 0, W - 0.27, L - 0.42),
      wall = high ? 0xf9f7ef : b.id % 7 === 0 ? 0xe8dece : 0xede9dc
    if (high) subdivision(g, 'paleBalcony', ps, 0.09, H, wall, 3.54, b.f)
    else {
      // Glazed stair bays face north, with recessed balcony frames to the south.
      subdivision(g, 'cityLight', ps, 0.09, H, 0xf2efe7, 3.56, b.f)
      balconies(g, b, W, L, H)
      g.trim(0, 0.13, -L / 2, 3.47, H - 0.21, 0.72, 0x928d83)
      g.pane(0, 0.56, -L / 2 - 0.4, 2.96, H - 1.44, 0.21, 0x4a636d)
      for (let f = 1; f < b.f; f++) g.trim(0, step * f, -L / 2 - 0.46, 3.03, 0.14, 0.19, 0xbebaae)
      for (const s of sides) g.trim(s * 0.56, 0.56, -L / 2 - 0.54, 0.089, H - 1.44, 0.08, 0x969c9c)
    }
    g.surface('tile', ps, H, high ? 0xa5a19c : 0x595559)
    surround(g, 0, 0, W - 0.18, L - 0.19, 0.05, 0.41, 0.77, 0x695f59)
    surround(g, 0, 0, W, L, H - 0.22, 0.43, 0.42, edge)
    surround(g, 0, 0, W - 0.37, L - 0.6, H + 0.2, 0.2, 0.52, limestone)
    const n = Math.round(W / 3.5)
    for (const s of sides) {
      if (high || s < 0)
        for (let j = 0; j <= n; j += 2)
          g.trim(
            (j / n - 0.5) * (W - 0.43),
            0.21,
            s * (L * 0.5 - 0.02),
            0.32,
            H - 0.21,
            0.56,
            high ? 0xe0dfd3 : 0xafa79b
          )
      for (let k = 1; k <= b.f; k++) {
        if (s > 0 || high) g.trim(0, k * step - 0.53, (s * L) / 2, W - 0.37, 0.24, 1.29, high ? edge : 0xb1a697)
      }
      if (high) {
        const u = s * (W * 0.5 - 3.61)
        g.pane(u, 0.47, -L / 2, 3.63, H - 0.68, 0.76, 0x48555a)
        for (let k = 0; k < b.f; k++) g.trim(u, k * step + 0.41, -L / 2 - 0.37, 3.68, 0.47, 0.3, 0xd8d0c2)
      }
      g.trim((W / 2 - 0.27) * s, 0.14, 0, 0.46, H - 0.14, L + 0.33, high ? 0xd9d8cf : 0x948e84)
      g.frame(s * (W / 2 - 0.02), 0, (s * PI) / 2, () => {
        const ink = 0xb8b4a9
        g.trim(0, 0.18, 0, Math.min(L * 0.38, 4.11), H + 0.13, 0.52, ink)
        for (const a of sides) {
          const span = L * 0.28
          g.trim(span * a, 0.13, 0.18, 0.24, H, 0.47, 0xddd9c7)
          for (let j = 0; j < b.f; j++) {
            g.pane(span * a, 1.07 + j * step, 0.43, 1.3, 1.36, 0.125, 0x485357)
            g.trim(span * a, 1.01 + j * step, 0.49, 1.62, 0.115, 0.21, edge)
          }
        }
        g.trim(0, H - 1.85, 0.1, L, 0.32, 0.42, 0xf7f2e5)
        if (high) g.trim(0, H * 0.27, 0.18, 3.4, H * 0.6, 0.34, 0xb9b5ad)
      })
      if (high)
        for (let j = 0; j < n; j++)
          g.trim(W * ((j + 0.5) / n - 0.5), H - 5.15, s * (L / 2 + 0.42), 0.42, 5.54, 0.78, 0x645e5d)
    }
    if (!high && W > 12) hip(g, 0, 0, W + 0.08, L + 0.4, H + 0.19, 1.84, 0.27, 0x666565)
    if (W > 13) {
      unitDoors(g, b, W, L)
      if (!high) return solarRoof(g, W, L, H)
      g.trim(0, H, 0, 4.72, 1.66, L * 0.55, 0x9f998d)
      g.trim(0, H + 1.66, 0, 5.09, 0.19, L * 0.59, 0xc4c0b5)
      g.trim(0, H + 1.87, 0, 4.5, 0.055, L * 0.52, 0x676762)
      for (let j = 0; j < Math.max(1, Math.floor(W / 6)); j++) {
        g.trim(-W * 0.4 + j * 5.7, H + 0.14, L * 0.335, 2.52, 0.57, 0.69, 0x5e696e)
        g.pane(-W * 0.4 + j * 5.7, H + 0.71, L * 0.335, 2.4, 0.13, 1.6, 0x49565b)
      }
    }
  })
}
export function makeLiving(mats) {
  const g = new Kit(mats, 286)
  sharedBuildings(g, atlas.buildings)
  workyards(g)
  courtyardGardens(g)
  numberPlates(g, atlas.buildings)
  for (const b of atlas.buildings) {
    if (b.plan) courtyardRoom(g, b)
    if (b.kind === 'link' && b.number)
      courtyardLink(g, b, atlas.buildings.find((q) => q.kind === 'lodge' && q.name === b.name).plan)
    if (['newdorm', 'grad', 'dorm'].includes(b.kind)) g.group(b.name, () => dormitory(g, b))
    if (['dining', 'union', 'fieldhouse'].includes(b.kind)) g.group(b.name, () => campusLife(g, b))
    if (b.id === 161) powerHouse(g, b)
    else if (b.id === 162) transportOffice(g, b)
    else if (b.id === 163) {
      const { x, z, w, d } = bounds(b.geo[0][0])
      g.group(b.name, () =>
        g.frame(x, z, 0, () => {
          const ring = shape(0, 0, w, d)
          subdivision(g, 'stoneBays', ring, 0.06, 4.62, 0xc2beb2, 3.31, 1)
          surround(g, 0, 0, w, d, 0.07, 0.44, 0.36, base)
          g.trim(0, 4.6, 0, w + 1.04, 0.33, d + 1.01, edge)
          hipDeck(g, 0, 0, w + 1.06, d + 1.03, 4.93, 1.35, 0.23, d - 0.26, 0xb9c6bf)
          g.pane(0, 0.12, d / 2 + 0.12, 3.04, 3.1, 0.22, glass)
          g.trim(0, 3.21, d / 2 + 1.01, 4.51, 0.27, 2.19, limestone)
          g.surface('paving', shape(0, 18.2, 4, 15.6), 0.08, 0xc6bdb2)
        })
      )
    } else if (b.id === 2) g.group(b.name, () => parcelCentre(g, b))
    else if (b.id === 44 || b.id === 170) g.group(b.name, () => stores(g, b))
    else if (b.id === 169) g.group(b.name, () => serviceHut(g))
    else if (b.kind === 'research') {
      westLab(g, b)
    } else if (b.kind === 'service') {
      g.group(b.name, () =>
        shell(g, b.geo, b.h, b.f, {
          mat: 'brickBays',
          color: 0xf9eee5,
          detail: false,
        })
      )
    }
  }
  return g.finish('宿舍、餐厅与服务设施')
}
export function makeContext(mats, city, approx = false) {
  const g = new Kit(mats, 1600)
  // Context is a continuous, fully geometric mid-distance layer. Window patterns,
  // roof curbs and upper floors are derived from local parcel sizes.
  const seed = rng(approx ? 1961 : 2953)
  // Retain the original background colours independently of how many roofs
  // or windows are now built on campus.
  const roofNoise = rng(394310101)
  for (const [id, height, kind, parts] of city) {
    if (id === 730093772) continue
    const r = seed(),
      industrial = kind === 'warehouse' || kind === 'industrial' || height < 8
    for (const [ring, ...holes] of parts) {
      let h = height
      const floors = Math.max(1, Math.round(h / (industrial ? 4.6 : 3.5)))
      const red = ring[0][0] > -792 && ring[0][0] < 162 && ring[0][1] < -587 && ring[0][1] > -1210
      const white = ring[0][0] > -120 && ring[0][1] > 200 && ring[0][1] < 1650 && ring[0][0] < 1510
      const color = red
        ? 0xd29582
        : white
          ? 0xfffdf5
          : industrial
            ? 0xd1c8ba
            : r < 0.22
              ? 0xe5dfd4
              : r < 0.66
                ? 0xf3f1e7
                : 0xded3c4
      const b = bounds(ring),
        distance = Math.hypot(b.x, b.z)
      const roof = industrial
        ? r > 0.38
          ? 0x9b9b94
          : 0x708694
        : r > 0.68
          ? 0x938c80
          : r > 0.34
            ? 0x7a7872
            : 0x6b6d6d
      const mat = red
        ? 'brickBays'
        : white
          ? 'stoneBays'
          : kind === 'apartments'
            ? 'paleBalcony'
            : r > 0.4
              ? 'cityBays'
              : 'cityLight'
      subdivision(g, mat, ring, 0.013, h, color, industrial ? 5.4 : 3.83, floors, holes)
      g.surface('solid', ring, h, roof, holes)
      if (distance > 1890) continue
      if (red && b.w > 24 && b.w < 123 && b.d < 38 && b.d > 12 && Math.abs(b.w * b.d) > 1)
        hip(g, b.x, b.z, b.w + 0.89, b.d + 0.89, h + 0.08, Math.min(5, b.d * 0.18), 0.12, 0x686970, roofNoise)
      if (id === -20983537 || id === -11545901) {
        for (let t of sides) {
          cabinet(g, b.x + t * 23, b.z + b.d * 0.28, 14, 15, h + 4.3, 0, roofNoise)
          if (id === -11545901) hip(g, b.x, b.z + t * 31, 80, 27, h + 0.3, 6, 0.18, 0x6b6760, roofNoise)
        }
      }
      if (!industrial && distance < 1500) {
        rim(g, ring, h - 0.1, 0.49, 0.6, 0xccc6b8)
        if (h > 13) rim(g, ring, h - 3.66, 0.48, 0.35, 0xdcd6cd)
      }
      if (!industrial && b.w > 12 && b.d > 12) {
        let pts = ring.length > 10 ? 6 : 2
        for (let j = 0; j < pts; j++) {
          const x = b.x + (seed() - 0.5) * b.w * 0.66,
            z = b.z + (seed() - 0.5) * b.d * 0.61
          if (!shape(x, z, 7, 4).every((p) => polyHit(p, [ring, ...holes]))) continue
          g.trim(x, h, z, 5.4, 1.88, 3.5, 0xb4aa9b)
          g.trim(x, h + 1.88, z, 5.75, 0.19, 3.68, 0xaaa59d)
          break
        }
      }
    }
  }
  return g.finish(approx ? '街坊推定体量' : '周边 · 地图轮廓')
}
