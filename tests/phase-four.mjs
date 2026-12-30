import assert from 'node:assert/strict'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'
import { courtLevel, swales } from '../tools/bake/authoring/north-levels.js'
import { fireAprons } from '../tools/bake/authoring/north-courts.js'
import { inside, mix2, spaced } from '../tools/bake/authoring/geometry.js'

// The first and last points are on opposite sides of the external
// fence. Go through a lodge, around the yard and up to a real door.
const yard = 0.383,
  tread = 0.533,
  sill = 0.683
function lodge(plan, side) {
  const p = (v, h) => [...sitePoint(plan, side, v), h]
  const end = plan.depth / 2 + 0.31,
    mid = (end + 1.56) / 2
  return [
    p(plan.depth / 2 + plan.apron + 0.71, 0.083),
    p(end + 0.07, yard),
    p(mid, tread),
    p(0, sill),
    p(-mid, tread),
    p(-end - 0.13, yard),
  ]
}
const atYard = (path) => path.map(([x, z]) => [x, z, yard])
export function* newCourtRoutes(layout) {
  const front = (id) => layout.buildings.find((b) => b.id === id).plan
  for (const dx of [-0.64, 0, 0.64]) {
    const north = lodge(front(174), dx),
      east = lodge(front(166), dx)
    const b15 = [
      ...north,
      ...atYard([
        [-263.3 + dx, -283.51],
        [-295.17, -283.51],
        [-295.21, -295.3],
        [-297.27, -319.64],
        [-298.78, -324.23],
      ]),
    ]
    const b18 = [
      ...north,
      ...atYard([
        [-263.3 + dx, -283.38],
        [-256.03, -283.86],
        [-249.07, -290.23],
      ]),
    ]
    const junction = [
      ...east,
      ...atYard([
        [-244.22, -249.22],
        [-249.08, -253.05],
        [-255.83, -253.1],
      ]),
    ]
    const b16 = [
      ...junction,
      ...atYard([
        [-256.14, -241.35],
        [-271.02, -241.35],
        [-274, -245.57],
      ]),
    ]
    const b17 = [
      ...junction,
      ...atYard([
        [-256.54, -235.68],
        [-260.98, -230.13],
        [-264.12, -228.5],
      ]),
    ]
    for (const [id, approach, x, z, left, far, secondary, back] of [
      [
        15,
        b15,
        -314.57,
        -317.56,
        -324.35,
        -334.84,
        [
          ...north,
          ...atYard([
            [-263.3 + dx, -283.38],
            [-299.34, -284.26],
            [-319.99, -286.92],
          ]),
        ],
        -285.58,
      ],
      [16, [...b16, ...atYard([[-274, -273.26]])], -289.13, -268.86, -273.26, -309.4, b16, -245.57],
      [
        17,
        b17,
        -264.06,
        -220.53,
        -228.5,
        -284.33,
        [
          ...b17,
          ...atYard([
            [-296.39, -228.39],
            [-296.39, -198.82],
          ]),
        ],
        -198.82,
      ],
      [18, b18, -216.62, -284.36, -294.05, -236.89, [...b18, ...atYard([[-249.07, -262.44]])], -262.44],
    ]) {
      const text = 'B0' + id + ' '
      const p = (u, v, h = yard) => [x - u, z - v, h]
      yield [
        text + 'main ' + dx,
        ...approach,
        [x - dx, left, yard],
        p(dx, 3.68),
        p(dx, 3.035, tread),
        p(dx, 1.92, sill),
      ]
      yield [
        text + 'rear ' + dx,
        ...secondary,
        [far + dx, back, yard],
        [far + dx, z + 20.96, yard],
        [far + dx, z + 20.365, tread],
        [far + dx, z + 19.74, sill],
      ]
      const v = 1.925 + dx * 0.5
      yield [
        text + 'west ramp ' + dx,
        ...approach,
        [x - 7.08, left, yard],
        p(7.08, v),
        p(4.315, v, tread),
        p(0, v, sill),
      ]
    }
    const u = -303.76125 + dx
    yield ['Services south ' + dx, ...b15, [u, -324.29, yard], [u, -326.9, tread], [u, -327.8, sill]]
    yield [
      'Services west ' + dx,
      ...b15,
      [-324.39, -324.64, yard],
      [-324.39, -336.5625 + dx, yard],
      [-323.06, -336.5625 + dx, tread],
      [-322.35, -336.5625 + dx, sill],
    ]
    const v = -328.01 + dx * 0.5
    yield [
      'Services ramp ' + dx,
      ...b15,
      [-309.98, -324.41, yard],
      [-309.98, v, yard],
      [-307.2075, v, tread],
      [-303.76, v, sill],
    ]
  }
}

export function checkNewCourts(layout, walker, floor, ground, paths) {
  for (const [label, ...route] of newCourtRoutes(layout)) {
    for (const [x, z, h] of route) {
      const y = floor(x, z).height
      const tolerance = h === tread || h === sill ? 0.002 : 0.084
      assert(Math.abs(y - h) < tolerance, label + ' mesh ' + [x, z, y, h])
    }
    paths.push([label, ...route])
  }

  // Do not displace riders or pedestrians into the motor lane.
  for (const side of [-0.59, 0, 0.59]) {
    const z = -302.79 + side
    paths.push(['B018 pavement ' + side, [-261.25, z], [-221.37, z]])
  }
  // Run both edges of the common route through the visible incline.
  // The small clearance above the older road layers ends at the door.
  for (const b of layout.buildings.filter((b) => [166, 174].includes(b.id))) {
    for (const side of [-0.96, 0.96]) {
      const at = (v) => sitePoint(b.plan, side, v)
      const line = [at(b.plan.depth / 2 + b.plan.apron + 0.68), at(-b.plan.depth / 2 - 1.45)]
      spaced(line, 0.081, ([x, z]) => {
        const h = walker.at(x, z),
          y = floor(x, z).height
        assert(h !== null && Math.abs(h - y) < 0.065, b.name + ' unsupported approach ' + [x, z, y, h])
      })
    }
  }
  for (const [depth, , rim] of swales) {
    const c = rim.reduce(([u, v], [x, z]) => [u + x / rim.length, v + z / rim.length], [0, 0])
    assert(inside(c, rim))
    const bed = ground(...c)
    assert.equal(bed.surface, 'lawn', 'Hard surface in rain garden ' + c)
    assert(Math.abs(bed.height - 0.3 + depth) < 0.002, 'Depression base ' + [c, bed.height])
    for (const p of rim) {
      for (let j = 0; j <= 16; j++) {
        const q = mix2(c, p, j / 16),
          y = courtLevel(...q)
        const s = ground(...q)
        assert(Math.abs(s.height - y) < 0.003, 'Grass grade mismatch ' + [q, s.height, y])
        if (walker.at(...q) !== null)
          assert(Math.abs(walker.at(...q) - y - 0.083) < 0.003, 'Rain garden support ' + q)
      }
    }
  }
  for (const [left, right, z, d] of fireAprons) {
    const h = z < -200 ? yard : 0.083
    for (const v of [z - d / 2, z, z + d / 2])
      for (let x = left; x <= right; x += 0.21) {
        const f = ground(x, v)
        assert.equal(f.surface, 'asphalt', 'Fire lane hidden at ' + [x, v])
        assert(Math.abs(f.height - h + 0.015) < 0.002, 'Fire lane section ' + [x, v, f.height])
        assert(Math.abs(walker.at(x, v) - h) < 0.002, 'Fire lane blocked at ' + [x, v])
      }
  }
}
