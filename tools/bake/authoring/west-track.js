import { PI, sin, cos, offset } from './geometry.js'
import { shape } from './fabric.js'
import { course } from './architecture.js'
import { ribbon } from './faculty-plan.js'
import { clippedHedge } from './hedges.js'
import {
  outerLane,
  westApron,
  boatPath,
  raisedWells,
  pocketBeds,
  courtLane,
  southVerge,
  courtVerge,
  portalVerge,
  returnEdges,
} from './west-track-plan.js'

const kerb = 0xc5c3b8
function plantedStrip(g, ring, level = 0.135) {
  g.landing('stone', ring, 0, level, kerb, 'garden', 0x869852)
  course(g, ring, 0.022, level + 0.002, 0.114, kerb)
}

function treeCourt(g) {
  g.surface('paving', westApron, 0.068, 0xb8b6a9)
  const edge = boatPath.slice(1)
  g.surface('paving', ribbon(edge, 3.76), 0.065, 0xd8d2c2)
  for (const s of [-1, 1]) {
    const rim = offset(edge, s * 1.8)
    g.strip('stone', rim, 0.163, 0.069, 0xe3dfd2)
  }
  for (const z of [444.17, 470.88]) g.line('stone', [-235.16, z], [-226.38, z], 0, 0.149, 0.135, kerb)
  for (const [a, b] of [
    [444.17, 449.49],
    [453.09, 470.88],
  ])
    g.line('stone', [-235.16, a], [-235.16, b], 0, 0.149, 0.135, kerb)
  for (const [x, z] of raisedWells) {
    g.box('stone', x, 0, z, 2.29, 0.373, 2.29, 0xbfb7a4)
    g.box('paving', x, 0.373, z, 2.43, 0.105, 2.43, 0xe3dece)
    g.surface('garden', shape(x, z, 1.88, 1.88), 0.481, 0x7b8051)
    g.blockArea(shape(x, z, 2.43, 2.43))
    // Paired stakes meet at the trunk, entirely inside the seat.
    for (let i = 0; i < 3; i++) {
      const a = (2 * PI * i) / 3
      g.beam(
        'solid',
        [x + 0.75 * cos(a), 0.48, z + 0.75 * sin(a)],
        [x + 0.074 * cos(a), 1.89, z + 0.074 * sin(a)],
        0.047,
        0.047,
        0x786045
      )
    }
  }
  for (const bed of pocketBeds) plantedStrip(g, bed, 0.119)
}

function courtLights(g) {
  // A small photovoltaic head above the pedestrian walk. Keep the
  // uprights on the planted side of the kerb between the two gates.
  for (const z of [332.71, 355.49, 378.25, 400.98]) {
    const x = -219.025
    g.cyl('stone', x, 0.129, z, 0.18, 0.17, 0xbab4a6, 12)
    g.cyl('metal', x, 0.298, z, 0.068, 5.11, 0x4b5054, 10, 0.044)
    g.beam('metal', [x, 4.37, z], [x - 0.96, 4.57, z], 0.073, 0.073, 0x595b58)
    g.box('metal', x - 1.05, 4.52, z, 0.61, 0.092, 0.246, 0xb1b3ae)
    g.box('light', x - 1.05, 4.495, z, 0.49, 0.025, 0.205, 0xfefbf1)
    g.beam('metal', [x, 5.18, z - 0.307], [x, 5.5, z + 0.307], 1.05, 0.084, 0xc7c9c6)
    for (const s of [-1, 1])
      g.beam('glass', [x + s * 0.245, 5.23, z - 0.28], [x + s * 0.245, 5.523, z + 0.28], 0.458, 0.041, 0x385477)
    g.gateBlock(x, z, 0.21, 0.21)
  }
}

// The low white walls turn twice beside the east gable. The dark run
// is lower at the blind end. It does not pass under the building.
function eastReturn(g) {
  const { end, x0, x1, north, turn, foot, south, mouth } = returnEdges
  const apron = 0.083,
    bend = -0.517,
    base = -0.777
  const panel = (a, b, c, d) => g.grade('paving', [a, b, c, d], 0xa9a399)
  g.landing(
    'paving',
    [
      [x0, south],
      [-142.99, south],
      [-142.99, foot],
      [x0, foot],
    ],
    0,
    apron,
    0xa9a399
  )
  panel([x0, apron, foot], [x1, apron, foot], [x1, bend, turn], [x0, bend, turn])
  panel([x0, bend, turn], [x1, bend, turn], [x1, bend, north], [x0, bend, north])
  panel([end, base, turn], [x0, bend, turn], [x0, bend, north], [end, base, north])
  const border = [
    [mouth, foot],
    [x1, foot],
    [x1, north],
    [end, north],
    [end, turn],
    [x0, turn],
    [x0, south],
    [mouth, south],
  ]
  g.guard(...border)
  for (let i = 1; i < border.length; i++) {
    const a = border[i - 1],
      b = border[i]
    g.line('solid', a, b, base - 0.08, 0.609 - base, 0.229, 0xefe8d9)
    g.line('stone', a, b, 0.529, 0.087, 0.258, 0xe5ded0)
    for (const y of [0.786, 1.091]) g.line('metal', a, b, y, 0.052, 0.056, 0x595859)
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.45)
    for (let j = 0; j < n; j++)
      g.box(
        'metal',
        a[0] + ((b[0] - a[0]) * j) / n,
        0.611,
        a[1] + ((b[1] - a[1]) * j) / n,
        0.047,
        0.53,
        0.047,
        0x595859
      )
  }
  g.box('metal', mouth, 0.611, south, 0.047, 0.53, 0.047, 0x595859)
}
export function westTrackWalk(g) {
  g.group('第16小区 · 东端下沉道', () => eastReturn(g))
  g.group('西体育场 · 篮球场外步道', () => {
    g.surface('paving', courtLane, 0.065, 0xc5b8ab)
    plantedStrip(g, courtVerge)
    plantedStrip(g, southVerge)
    plantedStrip(g, portalVerge)
    clippedHedge(
      g,
      [
        [-192.17, 424.99],
        [-165.29, 424.99],
      ],
      0.79,
      0.76,
      0x698046,
      0.135
    )
    courtLights(g)
  })
  g.group('第16小区 · 北侧车道与西侧树池', () => {
    g.surface('paving', ribbon(outerLane, 5.64), 0.077, 0xd7d1c3)
    const side = offset(outerLane, -2.79)
    g.strip('stone', side.slice(0, -3), 0.141, 0.079, kerb)
    treeCourt(g)
  })
}
