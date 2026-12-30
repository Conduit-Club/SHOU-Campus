import { PI, arc } from './geometry.js'
import { condensers, edges, parapet, glassDoors } from './architecture.js'
import { entrySteps, rail } from './entry-steps.js'
import { hip } from './details.js'
import { lectureNumber, lectureLight } from './lecture-windows.js'
import { terrace, plantDeck, stairTower, returnWing, deckHeight } from './first-plan.js'

const brick = 0x706765,
  slate = 0x474849,
  chalk = 0xe5e0d5,
  iron = 0x41484b,
  stone = 0xc7bfb1
const portal = 1.623,
  mid = 1.063,
  half = 5.92

// This stair lies under the end of the gallery. The upper door has
// its own approach on the deck, more than 3 m above this landing.
function twoFlights(g) {
  const slab = (a, b, y, flat = false) => {
    const z = (a + b) / 2
    // The two highest risers straddle the fixed wall intersection.
    // Register the plinth as steps, then lay the stone at the exact top.
    g.tread(0, 0, z, half * 2, y, b - a, 0x968e85)
    g.box(
      flat ? 'pavers' : 'stone',
      0,
      y - 0.044,
      z,
      half * 2 + 0.004,
      0.045,
      b - a + 0.004,
      flat ? 0xcfc9bd : 0xbab6ad
    )
    g.trim(0, y, b - 0.068, half * 2, 0.004, 0.025, 0x7a756c)
  }
  slab(0, 1.3, portal, true)
  for (let j = 1; j <= 3; j++) slab(1.3 + (j - 1) * 0.344, 1.3 + j * 0.344, portal - j * 0.14)
  slab(2.332, 3.738, mid, true)
  for (let j = 1; j <= 6; j++) slab(3.738 + (j - 1) * 0.363, 3.738 + j * 0.363, mid - j * 0.14)
  for (const x of [-half + 0.069, half - 0.069]) {
    rail(g, [x, portal, 0.068], [x, portal, 1.3], 1)
    rail(g, [x, portal, 1.3], [x, mid, 2.419], 1)
    rail(g, [x, mid, 2.419], [x, mid, 3.738], 1)
    rail(g, [x, mid, 3.738], [x, 0.206, 5.868], 2)
  }
}

function bridgeLobby(g) {
  g.frame(10.03, -10.66, PI, () => {
    twoFlights(g)
    for (const x of [1.67, -0.95, -3.65]) {
      g.frame(x, 0, 0, () => glassDoors(g, 2.238, portal, 0.126, 3.089))
      g.trim(x - 1.319, portal, 0.302, 0.418, 3.076, 0.629, stone)
    }
    g.trim(2.996, portal, 0.251, 0.452, 3.11, 0.691, stone)
    g.pane(-1.072, 4.688, 1.517, 8.392, 0.136, 3.024, 0x879ea5)
    for (let j = -1; j <= 2; j++) g.trim(-2.349 + 2.727 * j, 4.586, 1.493, 0.086, 0.171, 3.084, iron)
    g.trim(-1.072, 4.614, 3.036, 8.397, 0.188, 0.103, iron)
    g.trim(-1.669, 5.029, 0.202, 9.913, 0.973, 0.647, chalk)
    for (let j = 0; j < 4; j++) {
      const x = -4.953 + j * 2.301
      g.pane(x, 5.67, 0.072, 1.837, 3.328, 0.179, 0x3b4b54)
    }
    for (let j = 0; j < 13; j++) g.trim(-1.466, 6.787 + j * 0.189, 0.428, 9.46, 0.079, 0.391, 0x8d5a4d)
    g.trim(-1.482, 9.184, 0.31, 9.564, 0.229, 0.727, chalk)
    g.trim(-2.302, 13.65, 0.079, 8.699, 0.423, 0.313, chalk)
  })
  g.frame(5.164, -10.66, PI, () => {
    g.trim(0, deckHeight - 0.234, 0.035, 4.274, 3.866, 0.241, chalk)
    glassDoors(g, 3.232, deckHeight, 0.244, 3.074, 2)
    for (const s of [-1, 1]) g.trim(s * 1.896, deckHeight, 1.172, 0.438, 3.441, 2.384, stone)
    g.trim(0, 8.726, 1.129, 4.511, 0.265, 2.683, chalk)
  })
}

function towerFace(g, depth, width, show, number) {
  g.frame(0, depth / 2, 0, () => {
    for (const s of [-1, 1]) {
      g.trim(s * (width / 2 - 0.945), 5.59, 0.091, 1.891, 15.211, 0.322, 0x544c4b)
      g.trim(s * (width / 2 - 0.674), 5.59, 0.214, 1.358, 15.192, 0.219, 0x605858)
      for (const [y, w] of [
        [18.09, 0.81],
        [19.279, 2.12],
      ])
        g.trim(s * (0.969 + w / 2), y, 0.327, w, 0.171, 0.314, chalk)
    }
    if (show) {
      g.trim(0, 0.012, 0.061, width, 5.536, 0.253, stone)
      g.trim(0, 5.019, 0.248, width + 0.227, 0.467, 0.435, chalk)
      g.pane(0, 0.714, 0.212, 4.132, 3.761, 0.118, 0x40535b)
      for (const s of [-1, 1]) g.trim(s * 1.836, 0.034, 0.334, 0.502, 4.581, 0.674, stone)
      for (let i = 0; i < 4; i++) {
        const angle = (i * PI) / 4,
          x = 1.54 * Math.cos(angle),
          y = 1.54 * Math.sin(angle)
        g.beam('metal', [-x, 2.672 - y, 0.346], [x, 2.672 + y, 0.346], 0.067, 0.077, iron)
      }
      const circle = arc(0, 2.672, 1.511, 0, PI * 2, 24)
      for (let j = 0; j < 24; j++)
        g.beam('metal', [...circle[j], 0.364], [...circle[j + 1], 0.364], 0.066, 0.069, iron)
      if (number) lectureNumber(g, -2.778, 6.73, 0.344)
    }
    g.pane(0, 15.578, 0.067, 4.255, 0.551, 0.118, 0x34434a)
    for (const s of [-1, 1]) {
      g.pane(s * 1.593, 5.865, 0.096, 1.056, 10.251, 0.144, 0x4d6069)
      g.trim(s * 1.593, 5.861, 0.209, 0.073, 10.285, 0.087, iron)
      for (let i = 1; i <= 8; i++) {
        g.trim(s * 1.593, 5.82 + i * 1.144, 0.213, 1.099, 0.084, 0.094, iron)
        if (i % 2) g.trim(s * 1.593, 5.938 + (i - 1) * 1.144, 0.18, 1.03, 0.81, 0.046, 0x879698)
      }
    }
    g.trim(0, 6.15, 0.121, 0.101, 8.761, 0.129, stone)
    g.trim(0, 13.154, 0.261, 0.846, 1.191, 0.157, stone)
    g.trim(0, 13.226, 0.364, 0.707, 1.05, 0.075, 0xada79d)
    g.trim(0, 17.02, 0.207, 2.493, 3.316, 0.39, chalk)
    lectureLight(g, 0, 17.53, 1.764, 2.302, 3, 0.378)
    for (const j of [-1.5, -0.5, 0.5, 1.5]) lectureLight(g, j * width * 0.224, 22.094, 1.069, 1.77, 2, 0.041)
  })
}

function tower(g) {
  g.prism('brick', stairTower, -0.015, 21.087, 0x5d5453, 'solid', brick)
  g.frame(20.745, -7.375, 0, () => {
    g.box('stone', 0, 20.689, 0, 7.65, 3.881, 8.134, chalk)
    for (const [y, h, gap] of [
      [21.46, 0.198, 0.59],
      [21.667, 0.381, 0.818],
      [24.094, 0.263, 0.487],
      [24.411, 0.247, 1.608],
    ]) {
      g.trim(0, y, 0, 7.65 + gap, h, 8.127 + gap, stone)
    }
    for (let j = 0; j < 4; j++)
      g.frame(0, 0, (PI * j) / 2, () =>
        towerFace(g, j % 2 ? 7.63 : 8.11, j % 2 ? 8.11 : 7.63, j === 1 || j === 2, j === 2)
      )
    hip(g, 0, 0, 9.537, 9.963, 24.656, 1.535, 1.141, 1.721, slate)
  })
}

function endHall(g) {
  g.prism('brick', returnWing, -0.021, 9.874, brick, 'roof', slate)
  parapet(g, returnWing, 9.853, 0x696463, 0.191, 0.299)
  g.prism('brick', plantDeck, 9.813, 1.914, 0x675f5d, 'roof', 0x404344)
  parapet(g, plantDeck, 11.727, 0x65605d, 0.181, 0.167)
  for (const z of [27.55, 45.302]) condensers(g, 6.117, z, 11.727, 5, PI / 2, 1.67)
  g.trim(5.189, 11.739, 34.05, 0.223, 0.246, 33.24, 0x988e82)
  for (let j = 0; j < 7; j++) g.cyl('metal', 11.52, 11.717, 19.746 + 4.76 * j, 0.192, 0.246, iron, 8)
  // West faces the orchard. Narrow pairs of upper windows alternate
  // with broader lights on the lower level.
  g.frame(2.03, 0, -PI / 2, () => {
    for (let i = 0; i < 12; i++) {
      const v = 18.976 + i * 2.786
      lectureLight(g, v, 2.059, 1.839, 2.929, 3)
      for (const s of [-0.614, 0.614]) lectureLight(g, v + s, 6.071, 0.588, 3.128, 1)
      if (i > 6) g.trim(v, 5.388, 0.125, 2.657, 0.249, 0.313, chalk)
    }
    g.trim(34.071, 1.491, 0.091, 35.744, 0.556, 0.238, stone)
  })
  g.frame(21.98, 0, PI / 2, () => {
    for (let i = 0; i < 6; i++) {
      const v = -14.594 - i * 5.287
      for (const y of [2.674, 6.773]) {
        lectureLight(g, v, y, 4.333, 2.984, 5, 0.066)
        for (let j = 0; j < 7; j++) g.trim(v, y + 2.064 + j * 0.174, 0.372, 4.756, 0.098, 0.318, 0x835447)
      }
      g.trim(v + 2.638, 2.105, 0.152, 0.481, 7.552, 0.348, chalk)
    }
    for (const y of [2.161, 6.106, 9.811]) g.trim(-27.986, y, 0.168, 34.29, 0.456, 0.446, stone)
    lectureNumber(g, -27.814, 10.97, -4.522)
  })
  for (const [x, z, width, n] of [
    [7.07, 51.9, 4.917, 2],
    [17.29, 54.51, 10.22, 3],
    [24.31, 57.38, 7.02, 2],
  ]) {
    for (let j = 0; j < n; j++)
      g.frame(x - (width * (j + 0.5)) / n, z, 0, () => {
        for (const y of [2.079, 6.183]) lectureLight(g, 0, y, width / n - 0.927, 2.586, 2)
      })
  }
  g.frame(24.31, 51.25, PI / 2, () => {
    for (const x of [-3.63, 0, 3.63]) for (const y of [2.134, 6.184]) lectureLight(g, x, y, 2.242, 2.29, 3)
  })
  g.frame(3.47, 13.14, -PI / 2, () => {
    g.pane(0, 1.042, 0.038, 4.652, 8.288, 0.156, 0x43585e)
    for (const x of [-2.278, 0, 2.278]) g.trim(x, 1.16, 0.18, 0.118, 8.212, 0.178, iron)
    for (const y of [4.278, 5.995, 7.718]) g.trim(0, y, 0.171, 4.65, 0.091, 0.162, iron)
    glassDoors(g, 3.876, 1.063, 0.233, 3.153, 2)
    entrySteps(g, { width: 4.16, count: 7, run: 0.319, front: 1.733, top: 1.063, rails: false })
  })
}

export function lectureTerrace(g) {
  g.prism('brick', terrace, -0.023, 14.491, brick, 'pave', 0xb6aa96)
  edges(g, terrace, (w, i) => {
    if (i === 3) return
    g.trim(0, 14.177, 0, w, 0.316, 0.246, chalk)
    for (const y of [14.588, 14.812, 15.075]) g.trim(0, y, 0, w, 0.048, 0.069, iron)
    const n = Math.ceil(w / 1.798)
    for (let j = 0; j < n; j++) g.trim(w * (j / n - 0.5), 14.466, 0, 0.059, 0.654, 0.061, iron)
  })
  g.frame(24.46, 0, PI / 2, () => {
    for (const x of [1.625, -2.33, -6.388]) for (const y of [2.063, 6.258]) lectureLight(g, x, y, 2.048, 2.643, 2)
    lectureLight(g, -6.333, 10.817, 6.393, 2.515, 4)
  })
  tower(g)
  bridgeLobby(g)
  endHall(g)
}
