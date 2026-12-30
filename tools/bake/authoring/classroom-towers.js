import { classroomWindow } from './classroom-windows.js'
import { PI } from './geometry.js'
import { hip } from './details.js'
import { shape } from './fabric.js'
import { edges, course, parapet, glazing } from './architecture.js'

const stone = 0xe5e1d6,
  coping = 0xc9c4ba,
  dark = 0x454c51,
  brick = 0x716d6c
function towerFace(g, north, visible) {
  const band = north ? 4.32 : 4.77,
    cap = north ? 16.43 : 18.18
  if (visible) {
    g.trim(0, 0.173, 0.088, 7.97, band - 0.173, 0.226, stone)
    classroomWindow(g, 0, north ? 0.46 : 1.086, 4.012, band - 1.683, 4, 0.153)
    if (north) {
      g.pane(0, 0.498, 0.382, 3.92, 2.526, 0.037, 0x96afb6)
      for (const a of [PI / 4, -PI / 4])
        for (const i of [-1, 1]) g.trim(i * 1.254, 1.714, 0.411, 1.977, 0.055, 0.043, dark, 0, a)
      for (const i of [-1, 0, 1]) g.trim(i * 1.004, 0.459, 0.41, 0.069, 2.648, 0.067, dark)
    }
    g.trim(0, band - 0.244, 0.203, 8.11, 0.276, 0.567, coping)
    g.trim(0, band + 0.26, 0.132, 4.19, cap - band, 0.213, stone)
    g.frame(0, 0.213, 0, () => glazing(g, 3.79, band + 0.452, cap - band - 0.44, 5))
    for (let i = 1; i < 4; i++)
      g.trim(0, band + 0.07 + ((cap - band) * i) / 4, 0.445, 3.76, 0.613, 0.119, 0x8fa5ae)
    if (north) {
      g.box('brick', 0, band + 0.31, 0.488, 1.494, 10.36, 0.822, brick)
      g.trim(0, 13.642, 0.972, 0.722, 1.28, 0.146, stone)
      g.trim(0, 14.867, 0.442, 1.51, 0.134, 0.943, coping)
    }
  }
  const base = north ? 4.347 : 0.704,
    top = north ? 19.78 : 21.58
  for (const s of [-1, 1]) {
    g.box('brick', s * 2.944, visible ? base : 14.7, 0.093, 1.285, top - (visible ? base : 14.7), 0.469, brick)
    g.trim(s * 2.95, top, 0.099, 1.347, 0.176, 0.547, coping)
  }
  g.trim(0, cap + 1.224, 0.205, 2.689, 3.216, 0.72, stone)
  classroomWindow(g, 0, cap + 1.683, 2.053, 2.328, 3, 0.532)
  g.trim(0, cap + 4.419, 0.367, 2.8, 0.136, 0.813, coping)
  if (north) {
    for (let i = -1.5; i <= 1.5; i++) classroomWindow(g, i * 1.846, 21.706, 1.236, 1.329, 2)
  } else {
    for (let i = -2.5; i <= 2.5; i++) g.pane(i * 0.919, 22.988, 0.024, 0.33, 0.826, 0.124, dark)
  }
}

// The taller white cap faces the fountains. The other two towers have
// four high windows per side and small, offset hipped roofs.
function tower(g, s, body, north) {
  const [x, z, w, d, h] = body
  const ring = shape(x, z, w, d),
    shoulder = north ? 18.94 : 19.91,
    top = north ? 23.38 : 23.41
  g.prism('brick', ring, 0.052, shoulder - 0.052, brick)
  g.prism('stone', ring, shoulder, top - shoulder, stone, 'roof', 0xa8a39b)
  course(g, ring, 0.076, 0.48, 0.336, coping)
  course(g, ring, shoulder - 0.12, 0.177, 0.361, coping)
  course(g, ring, top - 0.131, 0.219, 0.235, stone)
  edges(g, ring, (_, i) => {
    const flank = i === (s > 0 ? 2 : 0)
    towerFace(g, north, north ? i === 3 || flank : i === 1 || !flank)
  })
  if (north) {
    hip(g, x, z, w + 1.28, d + 1.194, top, h - top, 2.677, 2.677, 0x42454b)
    course(g, shape(x, z, 2.67, 2.67), h - 0.091, 0.233, 0.185, coping)
  } else {
    parapet(g, ring, top, stone, 0.184, 0.583)
    // Low iron rail, with six uprights per run, above the white lip.
    edges(g, ring, (l) => {
      for (let i = -2.5; i <= 2.5; i++)
        g.trim((i * (l - 0.4)) / 5, top + 0.63, -0.191, 0.079, h - top - 0.63, 0.081, dark)
      g.trim(0, h - 0.093, -0.191, l - 0.318, 0.094, 0.093, dark)
    })
  }
}

export function towers(g, s, { tower: inside, corner }) {
  tower(g, s, inside, false)
  tower(g, s, corner, true)
}
