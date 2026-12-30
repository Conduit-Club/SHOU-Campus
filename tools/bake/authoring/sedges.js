import * as T from 'three'
import { Build, rng, cos, sin, TAU, tint } from './geometry.js'

// A seeded group of long, folded leaves rooted at the soil surface.
export function sedges(g, rand) {
  const blades = [0x5f7536, 0x748839, 0x486d37, 0x788748, 0x567438]
  function clump(x, z, y, size) {
    const color = blades[Math.floor(rand() * blades.length)]
    for (let j = 0; j < 9; j++) {
      const a = ((j + rand()) * TAU) / 9
      const u = cos(a),
        v = sin(a),
        w = 0.017 + 0.022 * rand()
      const r = size * (0.137 + 0.525 * rand())
      const h = size * (0.94 - 0.412 * r + 0.273 * rand())
      const base = [x - v * w, y - 0.125, z + u * w]
      const other = [x + v * w, y - 0.125, z - u * w]
      const tip = [x + r * u, y + h, z + r * v]
      const c = tint(color, 0.77 + rand() * 0.5)
      if (j % 3) g.face('leafSmall', [base, other, tip], [tint(c, 0.48), tint(c, 0.64), tint(c, 1.42)])
      else {
        const shoulder = ([a, , b]) => [a + u * r * 0.41, y + h * 0.771, b + v * r * 0.41]
        g.face('leafSmall', [base, other, shoulder(other), shoulder(base)], [tint(c, 0.39), tint(c, 0.53), c, c])
        g.face('leafSmall', [shoulder(base), shoulder(other), tip], tint(c, 1.21))
      }
    }
  }
  return clump
}

// Keep the repeated narrow trays as a single batch. Give each tuft a
// different tint, spread, azimuth and height without duplicating leaves.
export function plantedTrays(mats, shoots) {
  const rand = rng(9276),
    g = new Build(mats)
  sedges(g, rand)(0, 0, 0, 1)
  const tuft = g.finish('叶簇').children[0].children[0]
  const batch = new T.InstancedMesh(tuft.geometry, tuft.material, shoots.length)
  const pos = new T.Vector3(),
    scale = new T.Vector3()
  const axis = new T.Vector3(0, 1, 0),
    q = new T.Quaternion(),
    matrix = new T.Matrix4()
  const tint = new T.Color()
  shoots.forEach(([x, y, z, h], i) => {
    pos.set(x, y, z)
    q.setFromAxisAngle(axis, rand() * TAU)
    scale.set((0.93 + 0.27 * rand()) * h, h, (0.81 + 0.26 * rand()) * h)
    batch.setMatrixAt(i, matrix.compose(pos, q, scale))
    batch.setColorAt(i, tint.setRGB(0.79 + 0.34 * rand(), 0.74 + 0.4 * rand(), 0.75 + 0.31 * rand()))
  })
  batch.name = '朝海桥 · 栏外种植槽'
  batch.computeBoundingSphere()
  batch.receiveShadow = true
  return batch
}
