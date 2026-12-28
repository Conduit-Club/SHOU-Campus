import * as T from 'three'
import { stairSlab } from './stand-trim.js'
import { span } from './fabric.js'
import { shopfront } from './architecture.js'
import { canvas, texture } from './materials.js'
import { standDeck as deck, entryHalf, sideSteps } from './stand-rows.js'

const sides = [-1, 1],
  white = 0xeae7de,
  rail = 0x848887,
  stone = 0xb6afa4

// One low polygon shell, drawn in batches by stand. The leading edge
// turns under, with a dished seat and a narrower, swept back.
function chair() {
  const profile = [
    [-0.206, 0.046, 0.173, 0.013],
    [-0.192, 0.114, 0.22, 0.011],
    [-0.056, 0.092, 0.229, 0.033],
    [0.107, 0.101, 0.222, 0.036],
    [0.159, 0.174, 0.217, 0.014],
    [0.202, 0.313, 0.213, 0.003],
    [0.211, 0.376, 0.169, -0.029],
  ]
  const coords = [],
    indices = []
  for (const [z, y, half, rim] of profile) {
    const start = coords.length / 3
    for (const k of [-1, 0, 1]) coords.push(half * k, y + (k ? rim : 0), z - (k && z > 0.1 ? 0.029 : 0))
    if (start) for (const a of [start - 3, start - 2]) indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4)
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return geom
}
export function installSeats(root, batches) {
  const geom = chair()
  const mat = new T.MeshStandardMaterial({ name: '看台座椅', side: T.DoubleSide, roughness: 0.53 })
  const t = new T.Matrix4(),
    c = new T.Color()
  for (const [name, items] of batches) {
    const mesh = new T.InstancedMesh(geom, mat, items.length)
    mesh.name = name + ' · 座椅'
    for (let i = 0; i < items.length; i++) {
      const [p, yaw, tint] = items[i]
      mesh.setMatrixAt(i, t.makeRotationY(yaw).setPosition(...p))
      mesh.setColorAt(i, c.set(tint))
    }
    mesh.castShadow = mesh.receiveShadow = true
    mesh.computeBoundingSphere()
    root.add(mesh)
    root.userData.instances += items.length
  }
}

// A shared strip of labels keeps all nine portal numbers in one batch.
// Looking across the track, east 3 and west 6 are at the north end.
export function entrySigns(mats) {
  const ctx = canvas(9 * 224, 128)
  ctx.font = 'bold 89px Microsoft YaHei, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let j = 0; j < 9; j++) {
    ctx.fillStyle = '#356781'
    ctx.fillRect(j * 224, 0, 224, 128)
    ctx.fillStyle = '#f3f0dd'
    ctx.fillText(j < 6 ? '西 ' + (j + 1) : '东 ' + (j - 5), j * 224 + 112, 67)
  }
  mats.aisleNumbers = new T.MeshStandardMaterial({
    name: '看台通道号',
    map: texture(ctx, 1, 1, false),
    roughness: 0.72,
  })
}

function crossAisle(g, plan) {
  const { crossHeight: y, crossStart: a, upper: b, end } = plan.seating
  const x = end(a),
    z = end(b)
  g.face(
    'concrete',
    [
      [-x, y, a],
      [-z, y, b],
      [z, y, b],
      [x, y, a],
    ],
    stone
  )
  for (const side of sides) {
    g.beam('metal', [side * (x - 0.09), y + 0.86, a], [side * (z - 0.09), y + 0.86, b], 0.066, 0.068, rail)
    for (const [u, v] of [
      [x, a],
      [z, b],
    ])
      g.trim(side * (u - 0.09), y, v, 0.052, 0.88, 0.066, rail)
  }
}

function portal(g, plan, { u, number, bay, finish, steps, back, bottom }) {
  const { upper, crossHeight: y } = plan.seating
  const depth = finish - upper
  const index = number - 1 + (plan.west ? 0 : 6)
  const left = (index + 0.028) / 9,
    right = (index + 0.972) / 9
  const w = entryHalf,
    head = 7.5
  const [p, q] = back
  const start = [u - w, finish],
    stop = [u + w, finish]
  const pts = [start, stop, q, p]
  g.prism('solid', pts, bottom - 0.115, 0.115, stone, 'paving', 0xc1b9ac)
  g.surface('solid', pts, head, 0xcdc9c1, [], true)
  for (const [a, b] of [
    [p, start],
    [stop, q],
  ]) {
    g.face(
      'concrete',
      [
        [a[0], bottom, a[1]],
        [b[0], bottom, b[1]],
        [b[0], head, b[1]],
        [a[0], head, a[1]],
      ],
      white
    )
    g.beam('solid', [a[0], bottom + 0.1, a[1]], [b[0], bottom + 0.1, b[1]], 0.087, 0.17, 0x817d73)
  }
  const lamp = (a, b) => g.unit('illuminated', a, head - 0.094, b, 1.26, 0.082, 0.26, 0xe2dfd4)
  lamp((p[0] + q[0] + 2 * u) / 4, (p[1] + q[1] + 2 * finish) / 4)
  if (plan.west && bay === undefined) {
    span(g, q, p, (len) => {
      g.trim(0, bottom, 0, len, head - bottom, 0.22, white)
      shopfront(g, len - 0.27, bottom + 0.01, 0.092, 2.56, number)
    })
  }
  g.frame(u, upper, 0, () => {
    for (const { y: h, start, stop } of steps)
      g.trim(0, h - 0.28, (start + stop) / 2 - upper, 2 * w, 0.28, stop - start, 0xaba89e)
    for (const side of sides) {
      const x = side * (w + 0.103)
      g.trim(x, bottom - 0.1, depth / 2, 0.208, y + 2.23 - bottom, depth + 0.17, white)
      g.trim(x, y + 2.13, depth / 2, 0.271, 0.108, depth + 0.21, 0xcac8c3)
      g.beam(
        'metal',
        [side * (w - 0.121), y + 0.83, 0],
        [side * (w - 0.121), bottom + 0.83, depth],
        0.056,
        0.059,
        rail
      )
      for (const k of [0.058, 0.46, 0.93])
        g.trim(side * (w - 0.07), y + 0.803 - k * (y - bottom), k * depth, 0.166, 0.055, 0.054, rail)
    }
    const top = y + 2.16
    g.trim(0, head, depth, 2 * w + 0.098, top - head, 0.158, white)
    g.trim(0, top - 0.033, depth, 2 * w + 0.479, 0.111, 0.324, 0xcccac1)
    const v = depth - 0.097
    g.face(
      'aisleNumbers',
      [
        [1.27, top - 1.42, v],
        [-1.27, top - 1.42, v],
        [-1.27, top - 0.113, v],
        [1.27, top - 0.113, v],
      ],
      0xffffff,
      [left, 0, right, 0, right, 1, left, 1]
    )
  })
}

function tier(g, plan, row, items) {
  const { west, rise, pitch } = plan
  const { before, rows, spacing, panels, portals } = plan.seating
  const { j, v, y, near, far } = row
  const cut = j >= before && j < before + 5
  // Split the riser AND the horizontal surface around the open stairs.
  // Otherwise a full-width riser seals the passage at eye height.
  let a = -near,
    b = -far
  const segment = (p, q) => {
    g.face(
      'concrete',
      [
        [a, y - rise, v],
        [a, y, v],
        [p, y, v],
        [p, y - rise, v],
      ],
      0xbcb8ab
    )
    g.face(
      'concrete',
      [
        [a, y, v],
        [b, y, v + pitch],
        [q, y, v + pitch],
        [p, y, v],
      ],
      0xc8c3ba
    )
  }
  if (cut)
    for (const { u } of portals) {
      segment(u - entryHalf, u - entryHalf)
      a = b = u + entryHalf
    }
  segment(near, far)
  const margin = (i) => (cut && portals.some((t) => t.i === i) ? 1.787 : 0.876)
  for (let i = -panels / 2; i < panels / 2; i++) {
    if (west && j >= before && j < before + 5 && (i === -1 || i === 0)) continue
    let l = Math.max(i * spacing + margin(i), -far + 0.346)
    let r = Math.min((i + 1) * spacing - margin(i + 1), far - 0.346)
    if (west && j >= rows.length - 4) {
      if (i === -1) r = Math.min(r, -4.764)
      if (i === 0) l = Math.max(l, 4.764)
    }
    if (r - l < 0.57) continue
    const x = (l + r) / 2,
      z = v + pitch * 0.58
    const north = west ? x : -x
    const tint = north < -20.4 ? 0xcd675a : north < 20.4 ? 0xd8afbc : 0xe5c39e
    const n = Math.floor((r - l) / 0.54)
    g.trim(x, y + 0.003, z, r - l - 0.08, 0.086, 0.244, 0x787978)
    for (let k = 0; k < n; k++) items.push([g.world(l + ((k + 0.5) * (r - l)) / n, y + 0.062, z), g.rot, tint])
  }
}

function aisle(g, { rise, pitch }, { u, first, last, part }) {
  const top = last.y,
    foot = first.y - rise
  const a = first.v - pitch / 2,
    b = last.v + pitch / 2
  for (const row of part) {
    g.trim(u, row.y - rise, row.v - pitch / 4, 1.643, rise / 2, pitch / 2, 0xa9a59b)
  }
  g.beam('metal', [u, foot + 0.881, a], [u, top + 0.881, b], 0.06, 0.062, rail)
  for (let j = 0; j < part.length; j += 2)
    g.trim(u, part[j].y - 0.04, part[j].v + 0.102, 0.052, 0.825, 0.055, rail)
  g.trim(u, top, b, 0.054, 0.89, 0.055, rail)
}

export function grandstandTiers(g, plan) {
  const items = []
  const { rows, aisles, portals } = plan.seating
  for (const row of rows) tier(g, plan, row, items)
  crossAisle(g, plan)
  for (const entry of portals) portal(g, plan, entry)
  for (const run of aisles) aisle(g, plan, run)
  return items
}

// The four short stairs run from the rear aprons towards the track.
// The gate posts meet the outside cheeks, leaving the opening free.
export function standEnds(g, { half, front }) {
  const { width, count, going, depth } = sideSteps
  const top = front + depth
  const toe = top + going * count
  const rise = (deck - 0.083) / count
  for (const s of sides) {
    const u = s * (half + width / 2),
      lip = s * (half + width)
    // Exclude the landing's vertical face from the chest-height slice.
    // The guards close its three outside edges, leaving the top step open.
    g.tread(u, 0.06, front + depth / 2, width, deck - 0.06, depth, white)
    g.trim(u, deck - 0.264, front - 0.23, width, 0.264, 0.46, white)
    g.trim(u, deck - 0.1, front - 0.242, width, 1.073, 0.159, white)
    g.guard([s * half, front], [lip, front], [lip, toe])
    g.guard([s * half, top], [s * half, toe])
    g.trim(lip, deck - 0.25, front + depth / 2, 0.141, 1.223, depth + 0.36, white)
    for (let i = 0; i < count; i++) {
      const level = deck - (i + 1) * rise
      g.tread(u, level - 0.37, top + (i + 0.5) * going, width, 0.37, going, 0xcec7bd)
    }
    for (const x of [lip, s * half]) {
      stairSlab(g, (s, v) => [-v, s], top, toe, deck, 0.083, -x, 0.144, 0.684, 0.73, white)
      g.beam('metal', [x, deck + 0.928, top], [x, 1.011, toe], 0.068, 0.081, rail)
      for (let i = 0; i <= 5; i++)
        g.trim(x, deck + 0.716 - (i * rise * count) / 5, top + (i * going * count) / 5, 0.051, 0.23, 0.058, rail)
    }
    // Close the triangular face below the outer stringer.
    const pts = [
      [lip, 0.06, front],
      [lip, 0.06, toe],
      [lip, deck, top],
      [lip, deck, front],
    ]
    g.face('concrete', s > 0 ? pts.reverse() : pts, white)
  }
}
