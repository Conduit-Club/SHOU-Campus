import { PI } from './geometry.js'
import { bounds } from './fabric.js'
import { hip, sides, parapet } from './details.js'
import { phaseFourRing } from './north-courts.js'
import { entrySteps } from './entry-steps.js'
import { courtRise, threshold } from './north-levels.js'

const edge = 0xebe9e2,
  glass = 0x364a59,
  slate = 0x424650

// The university gives a 3.90 m residential storey and 20 rooms per
// standard floor. The shared ground-floor rooms use the same pitch
// provisionally. The north and south windows both run up to the eaves.
const storey = 3.9
const floor = threshold + storey
const eaves = floor + 9 * storey

// B015–B018. The site plan's north entrance is offset towards the
// projecting eastern staircase. The timber-lined opening in the view
// from the southwest is the secondary door. They are not a throughway.
function door(g, main) {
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
  for (const s of sides) {
    for (const y of [0.91, 1.57]) g.trim(s * 0.146, y, 0.978, 0.052, 0.046, 0.134, 0xb2a89b)
    g.trim(s * (glassWidth / 4), 0.164, 0.983, glassWidth / 2 - 0.17, 0.134, 0.082, 0x968b79)
  }
}

function apartmentLobby(g, main) {
  g.frame(0, 0, 0, () => door(g, main), threshold - 0.167)
  // A shallow second exit at the back. The west return of the
  // main landing is long enough to turn away from the timber screens.
  entrySteps(g, {
    width: main ? 4.83 : 4.02,
    front: main ? 2.86 : 2.19,
    count: 2,
    run: 0.35,
    top: threshold,
    ramps: main ? [1] : [],
    rails: false,
  })
}

function apartmentElevation(g, b, s, lo, hi) {
  const l = hi - lo,
    centre = (lo + hi) / 2
  const pitch = l / 10
  const main = s < 0,
    entry = s * ((main ? b.entryOffset : b.rearOffset) - centre)
  g.frame(centre, s * 9, main ? PI : 0, () => {
    g.trim(0, threshold - 0.064, 0.044, l, 0.08, 0.11, 0x867e74)
    for (let i = 0; i < 12; i++) {
      const u = ((i - 5.5) * (l - 1.99)) / 12
      if (Math.abs(u - entry) < 5.19) continue
      g.pane(u, threshold + 0.91, 0.04, 1.52, 1.97, 0.16, glass)
      g.trim(u, threshold + 0.81, 0.064, 1.79, 0.126, 0.32, edge)
      g.trim(u, threshold + 0.94, 0.136, 0.075, 1.89, 0.09, slate)
      g.trim(u, threshold + 2.36, 0.136, 1.55, 0.07, 0.09, slate)
      for (const s of sides) g.trim(u + s * 0.823, threshold + 0.86, 0.085, 0.126, 2.04, 0.246, 0xd5cfc1)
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
      const y = floor + (j - 1) * storey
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
        const y = floor + (j - 1) * storey
        g.trim(u, y, 0.38, 1.34, 0.31, 0.081, 0x726e6a)
        g.trim(u, y + 1.03, 0.38, 1.3, 0.064, 0.077, slate)
      }
    }
  })
}

// East and west gables are offset. A pierced white lift tower meets a
// dark hipped roof. Rooftop equipment heights are approximate.
function apartmentEnd(g, x, z, width, turn, slot) {
  g.frame(x, z, turn, () => {
    g.trim(0, floor - 0.01, -0.065, width, eaves - floor + 0.02, 0.15, 0xe5e3df)
    g.trim(0, floor - 0.28, 0.05, width, 0.29, 0.18, edge)
    if (!slot) return
    g.pane(0, threshold + 0.12, 0.039, 2.38, eaves - threshold - 0.2, 0.16, glass)
    for (const t of sides) g.trim(t * 1.21, 0.11, 0.086, 0.12, eaves - 0.08, 0.29, 0x696b70)
    for (let j = 0; j < 10; j++) {
      const y = threshold + j * storey
      g.trim(0, y, 0.12, 2.32, 0.65, 0.138, 0x555b61)
      g.trim(0, y + 0.67, 0.184, 2.38, 0.145, 0.32, 0x41464a)
      g.trim(0, y + 1.8, 0.13, 2.32, 0.06, 0.06, slate)
      g.trim(0, y + 0.81, 0.138, 0.057, storey - 0.81, 0.047, slate)
      for (const t of sides)
        g.trim((t * (width + 2.49)) / 4, y + 0.39, 0.016, (width - 2.49) / 2, 0.054, 0.039, 0xb2b0ac)
    }
  })
}

function apartmentRoof(g, b) {
  const deck = eaves + 1.67
  g.prism('stone', phaseFourRing, eaves - 0.038, 0.39, edge)
  hip(g, -0.47, 0.08, 35.46, 18.98, eaves + 0.352, deck - eaves - 0.352, 27.39, 10.3, slate)
  g.trim(-0.47, deck, 0.08, 27.4, 0.13, 10.32, 0xc4c3ba)
  parapet(g, -0.47, 0.08, 27.61, 10.63, deck + 0.06, 0.32, edge, 0.18)
  for (const [x, z, w, d, top] of [
    [-16.63, 1.2, 8.52, 5.67, b.h - 0.71],
    [16.42, -4.82, 8.7, 8.17, b.h],
  ]) {
    g.trim(x, eaves + 0.31, z, w, top - eaves - 0.68, d, edge)
    for (const t of sides) {
      g.pane(x, top - 1.58, z + (t * d) / 2, w - 0.95, 1.01, 0.142, glass)
      for (let j = 0; j < 5; j++)
        g.trim(x, top - 1.54 + j * 0.197, z + t * (d / 2 + 0.07), w - 0.83, 0.078, 0.135, 0x777678)
    }
    g.trim(x, top - 0.41, z, w + 0.17, 0.23, d + 0.19, 0xaaaba6)
    parapet(g, x, z, w + 0.19, d + 0.23, top - 0.28, 0.28, edge, 0.16)
  }
  for (const v of [-2.31, 2.14]) {
    for (const s of sides) g.trim(-0.43, deck + 0.13, v + s * 0.91, 20.42, s < 0 ? 0.64 : 0.128, 0.133, 0x9e9d97)
    for (let i = -6; i <= 6; i++) {
      const u = -0.43 + i * 1.56
      g.beam('stone', [u, deck + 0.734, v - 1.15], [u, deck + 0.145, v + 1.15], 1.505, 0.077, 0x394e60)
    }
  }
}

export function phaseFourResidence(g, b) {
  const { x, z } = bounds(b.geo[0][0])
  g.frame(
    x,
    z,
    0,
    () => {
      g.prism('brick', phaseFourRing, 0.016, floor - 0.006, 0xaba7a2)
      g.prism(
        'stone',
        phaseFourRing.map(([u, v]) => [u * 1.004, v * 1.009]),
        0.015,
        threshold + 0.19,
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
    },
    courtRise
  )
}
