import { arcadeBays, atDrum, fromStreet, retailPlan } from '../tools/bake/authoring/shangyuan-plan.js'
import { diff, norm, mix2 } from '../tools/bake/authoring/geometry.js'
import { promenadeLine, shopCrossings } from '../tools/bake/authoring/shangyuan-walk.js'

// Derive positions from the original street frontage, independently
// of the collision surfaces. Each sample has a walking level in metres.
export function shopEntrances(layout) {
  const paths = []
  function add(name, at, rise) {
    paths.push([name, ...rise.map(([d, h]) => [...at(d), h])])
  }
  for (const b of layout.buildings.filter((b) => b.kind === 'retail')) {
    const { front, ground } = retailPlan(b)
    for (let j = 1; j < front.length; j++) {
      const a = front[j - 1],
        c = front[j],
        n = arcadeBays(front, j - 1)
      const [dx, dz] = norm(diff(c, a))
      for (let i = 0; i < n; i++) {
        const [x, z] = mix2(a, c, (i + 0.5) / n)
        add('Shop ' + [b.id, j, i], (d) => fromStreet([x - d * dz, z + d * dx]), [
          [2.04, 0.083],
          [1.43, 0.219],
          [1.03, 0.355],
          [0.62, 0.491],
          [-1.31, 0.491],
        ])
      }
    }
    for (const s of [-1, 1]) {
      if (b.id === 54 && s > 0) continue
      const p = front.at(s > 0 ? -1 : 0),
        q = front.at(s > 0 ? -2 : 1)
      const [dx, dz] = norm(diff(p, q))
      for (const d of [1.15, 1.32, 1.48])
        add(
          'Arcade end ' + [b.id, s, d],
          (u) => fromStreet([p[0] + dx * u + s * dz * d, p[1] + dz * u - s * dx * d]),
          [
            [1.57, 0.083],
            [0.99, 0.219],
            [0.59, 0.355],
            [0.23, 0.491],
            [-1.31, 0.491],
          ]
        )
    }
    if (b.id === 52 || b.id === 53) {
      const left = b.id === 52
      const p = ground[left ? 6 : 9],
        q = ground[left ? 5 : 0]
      const [dx, dz] = norm(diff(q, p))
      const s = left ? 1 : -1
      for (const u of [1.935, 5.805])
        add(
          'Passage shop ' + [b.id, u],
          (d) => fromStreet([p[0] + u * dx - s * d * dz, p[1] + u * dz + s * d * dx]),
          [
            [1.71, 0.083],
            [0.741, 0.136],
          ]
        )
    }
  }
  for (const u of [-0.71, 0, 0.71])
    add('Round entrance ' + u, (d) => atDrum(u, d), [
      [14.35, 0.083],
      [9.92, 0.083],
      [9.4, 0.211],
      [9.12, 0.211],
    ])
  return paths
}

export function streetPaths() {
  const paths = []
  for (const u of shopCrossings)
    for (const d of [-1.41, 0, 1.41])
      paths.push(['Shangyuan crossing ' + [u, d], ...[-6.61, -14.15].map((v) => fromStreet([u + d, v]))])
  for (const d of [-1.01, 0, 1.01]) {
    paths.push(['Hotel car park ' + d, ...[-194, -147.94].map((u) => fromStreet([u, -20.47 + d]))])
    paths.push(['Shopping lane ' + d, ...[-13.94, -50.1].map((v) => fromStreet([-70.12 + d, v]))])
  }
  paths.push(['Hotel rear aisle', fromStreet([-186, -29.41]), fromStreet([-159, -29.41])])
  paths.push(['Promenade', ...promenadeLine.map(fromStreet)])
  return paths
}
