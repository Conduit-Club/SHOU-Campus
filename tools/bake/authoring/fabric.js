import * as T from 'three'
import { Build, len, mix2, atan2, tint, rng, inside } from './geometry.js'
import { canvas, texture } from './materials.js'
import { atlas, bounds, shape } from './layout.js'
export { atlas, bounds, shape }
export const groups = Object.fromEntries(atlas.buildings.map((b) => [b.id, b]))
export function polyHit([x, z], p) {
  return inside([x, z], p[0]) && !p.slice(1).some((r) => inside([x, z], r))
}
export function span(g, p, q, fn) {
  const l = len(p, q)
  if (l < 0.02) return
  g.frame(...mix2(p, q, 0.5), atan2(p[1] - q[1], q[0] - p[0]), () => fn(l))
}
export function flat(g, m, ps, y, c) {
  for (const [ring, ...holes] of ps) if (ring.length >= 3) g.surface(m, ring, y, c, holes)
}
// Instances are stored by material and city sector. The draw count is independent of
// the number of spandrels, sills and window mullions. Batch tints are in linear space.
export class Kit extends Build {
  constructor(mats, sector = 500) {
    super(mats)
    this.sector = sector
    this.kits = new Map()
    this.landings = []
    this.treads = []
    this.guards = []
    this.gateBlocks = []
    this.boxCount = 0
    this.inset = ''
  }
  unit(mat, x, y, z, w, h, d, c = 0xffffff, a = 0, roll = 0) {
    if (Math.min(w, h, d) < 1e-4) return
    const [X, Y, Z] = this.world(x, y + h * 0.5, z)
    const key = mat + '|' + Math.floor((X + 160) / this.sector) + '|' + Math.floor((Z + 160) / this.sector)
    let group = this.kits.get(key)
    if (!group) {
      group = { mat, dim: [], rgb: [], parts: [] }
      this.kits.set(key, group)
    }
    group.dim.push(X, Y, Z, w, h, d, a + this.rot, roll)
    group.rgb.push(c)
    group.parts.push(this.part)
    this.boxCount++
    return group
  }
  trim(...args) {
    this.unit('trim', ...args)
  }
  // Small gate fittings sit below the 1.37 m collision cut. Record their
  // footprint in the mesh frame, including 30 cm of pedestrian clearance.
  gateBlock(x, z, w, d) {
    const [X, , Z] = this.world(x, 0, z)
    this.gateBlocks.push(shape(X, Z, w + 0.6, d + 0.6, this.rot))
  }
  footprint(points) {
    return points.map(([u, v]) => {
      const [x, , z] = this.world(u, 0, v)
      return [x, z]
    })
  }
  // The collision slice can miss an entire handrail, or just its lower
  // end. Keep its path in the same frame as the sloped or stepped mesh.
  guard(...points) {
    this.guards.push(this.footprint(points))
  }
  // A closed perimeter stops a crossing, but a map visit can still
  // start inside it. Reserve the solid footprint in either case.
  blockArea(ring, rim = true) {
    const points = this.footprint(ring)
    this.gateBlocks.push(points)
    if (rim) this.guards.push([...points, points[0]])
  }
  // Use the actual slab for a curved tread or an irregular landing.
  landing(material, ring, y, depth, color, top = material, topColor = color) {
    const points = this.footprint(ring)
    this.landings.push([this.world(0, y + depth, 0)[1], points])
    this.prism(material, ring, y, depth, color, top, topColor)
  }
  // A planar patch on a bank or lawn. Keep the outline and gradient
  // in world coordinates, even when it is built in a rotated frame.
  grade(material, points, color) {
    if (points.length > 4) {
      const plan = points.map(([x, , z]) => new T.Vector2(x, z))
      for (const tri of T.ShapeUtils.triangulateShape(plan, []))
        this.grade(
          material,
          tri.map((i) => points[i]),
          color
        )
      return
    }
    const world = points.map((p) => this.world(...p))
    const [[x, y, z], [a, b, c], [d, e, f]] = world
    const det = (a - x) * (f - z) - (d - x) * (c - z)
    if (Math.abs(det) < 1e-9) return
    const dx = ((b - y) * (f - z) - (e - y) * (c - z)) / det
    const dz = ((a - x) * (e - y) - (d - x) * (b - y)) / det
    if (world.length === 4) {
      const [u, top, v] = world[3]
      if (Math.abs(y + dx * (u - x) + dz * (v - z) - top) > 0.0001) {
        this.grade(material, points.slice(0, 3), color)
        this.grade(material, [points[0], points[2], points[3]], color)
        return
      }
    }
    this.landings.push([[y, dx, dz], world.map(([u, , v]) => [u, v])])
    const face = det < 0 ? points : points.toReversed()
    this.face(material, face, typeof color === 'function' ? face.map(color) : color)
  }
  // Export the top surface from the very same local frame as the mesh.
  // Only tag entrance steps and landings, never benches or roof slabs.
  tread(x, y, z, w, h, d, color, material) {
    const [X, top, Z] = this.world(x, y + h, z)
    this.treads.push([X, Z, w, d, this.rot, top])
    if (material) this.box(material, x, y, z, w, h, d, color)
    else {
      // Tall exterior stairs cross the wall slice. Their sides and
      // returns have explicit guards, so the risers must not act as walls.
      const group = this.unit('trim', x, y, z, w, h, d, color)
      if (group) {
        group.steps ??= new Set()
        group.steps.add(group.rgb.length - 1)
      }
    }
  }
  // Local X follows the fall line. The optional eighth value cuts
  // back one corner where a bank meets a curved walk.
  ramp(x0, x1, z, d, left, right, color, { material = 'paving', skirt, taper = 0 } = {}) {
    const w = x1 - x0,
      [x, top, v] = this.world((x0 + x1) / 2, (left + right) / 2, z)
    const step = [x, v, w, d, this.rot, top, (right - left) / w]
    if (taper) step.push(taper)
    this.treads.push(step)
    const a = z - d / 2,
      b = z + d / 2
    this.face(
      material,
      [
        [x0, left, b - taper],
        [x1, right, b],
        [x1, right, a],
        [x0, left, a],
      ],
      color
    )
    // Paving is above the lawn. Close the sides down to grade even
    // where the ramp runs along the grass for only part of its length.
    for (const side of [b, a]) {
      const start = side === b ? b - taper : a
      const points = [
        [x0, skirt ? left - skirt : 0, start],
        [x1, skirt ? right - skirt : 0, side],
        [x1, right, side],
        [x0, left, start],
      ]
      this.face('stone', side === b ? points : points.reverse(), color)
    }
  }
  pane(...args) {
    this.unit('pane', ...args)
  }
  finish(name) {
    const root = super.finish(name)
    const pos = new T.Vector3(),
      scl = new T.Vector3(),
      mat4 = new T.Matrix4(),
      q = new T.Quaternion()
    const vup = new T.Vector3(0, 1, 0),
      localZ = new T.Vector3(0, 0, 1),
      tilt = new T.Quaternion(),
      color = new T.Color()
    const geom = new T.BoxGeometry(1, 1, 1)
    for (const { mat, dim, rgb, parts, steps } of this.kits.values()) {
      const m = new T.InstancedMesh(geom, this.mats[mat], rgb.length)
      for (let i = 0; i < rgb.length; i++) {
        const j = i * 8
        q.setFromAxisAngle(vup, dim[j + 6])
        if (dim[j + 7]) q.multiply(tilt.setFromAxisAngle(localZ, dim[j + 7]))
        mat4.compose(pos.fromArray(dim, j), q, scl.fromArray(dim, j + 3))
        m.setMatrixAt(i, mat4)
        m.setColorAt(i, typeof rgb[i] === 'number' ? color.set(rgb[i]) : color.fromArray(rgb[i]))
      }
      m.partNames = parts
      if (steps) m.stepInstances = steps
      m.name = name + ' · ' + this.mats[mat].name
      m.receiveShadow = true
      m.castShadow = !m.material.userData.noShadow
      m.computeBoundingSphere()
      root.add(m)
    }
    root.userData.instances = this.boxCount
    root.landings = this.landings
    root.treads = this.treads
    root.guards = this.guards
    root.gateBlocks = this.gateBlocks
    this.kits.clear()
    return root
  }
}
export function makeSurfaceMats(mats) {
  const basic = (name, opt) => new T.MeshStandardMaterial({ name, roughness: 0.89, ...opt })
  mats.trim = basic('线脚与柱梁')
  mats.pane = basic('深灰窗框', { roughness: 0.26, metalness: 0.14 })
  mats.hot = basic('暖色窗灯', { emissive: 0xffb465, emissiveIntensity: 0, roughness: 0.4 })
  mats.illuminated = basic('街灯与标识', { emissive: 0xffe1a1, emissiveIntensity: 0.08 })
  mats.windowGlass = basic('明亮玻璃', { roughness: 0.26, metalness: 0.2, vertexColors: true, side: T.DoubleSide })
  mats.shadow = basic('挑檐阴影', { vertexColors: true, side: T.DoubleSide })
  mats.paving = basic('压花混凝土', { map: mats.pave.map, vertexColors: true })
  mats.lawn = basic('校园草地', { map: mats.grass.map, vertexColors: true })
  mats.bank = basic('岸壁', { vertexColors: true, side: T.DoubleSide })
  mats.soil = basic('河岸与地块', { vertexColors: true })
  mats.asphalt = basic('沥青', { vertexColors: true, map: mats.concrete.map })
  mats.paint = basic('交通标线', { vertexColors: true, side: T.DoubleSide })
  mats.turf = basic('草场', { vertexColors: true, map: mats.grass.map })
  for (const k of ['paving', 'lawn', 'asphalt', 'soil', 'turf', 'paint']) mats[k].userData.noShadow = true
  mats.pane.userData.noShadow = true
  mats.hot.userData.noShadow = true
}
export function subdivision(g, mat, ps, y0, y1, c, nx, ny, holes = []) {
  const walls = [ps, ...holes]
  for (const [j, contour] of walls.entries()) {
    const cw = T.ShapeUtils.isClockWise(contour.map((p) => new T.Vector2(...p)))
    const loop = cw === (j === 0) ? [...contour].reverse() : contour
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i],
        q = loop[(i + 1) % loop.length],
        w = len(p, q)
      let u = nx ? Math.max(1, Math.round(w / nx)) : w,
        v = ny || y1 - y0
      const t = Math.abs((i * 3 + j * 5) % 8)
      const tintC = Array.isArray(c) ? c : tint(c, 0.96 + 0.008 * t)
      g.face(
        mat,
        [
          [q[0], y0, q[1]],
          [p[0], y0, p[1]],
          [p[0], y1, p[1]],
          [q[0], y1, q[1]],
        ],
        tintC,
        [t, 0, t + u, 0, t + u, v, t, v]
      )
    }
  }
}
// One 160 × 192 cell behind the actual balcony. Pair the sliding doors
// around a service riser. Keep the light mask on the glass only, even
// when a curtain or laundry hangs in front of the lit room.
function dormBay(b, e, x, y, rand) {
  for (const ctx of [b, e]) {
    ctx.save()
    ctx.translate(x, y)
    if ((x / 160) % 2) {
      ctx.translate(160, 0)
      ctx.scale(-1, 1)
    }
  }
  function paint(color, x, y, w, h) {
    b.fillStyle = color
    b.fillRect(x, y, w, h)
  }
  function obscure(color, x, y, w, h) {
    paint(color, x, y, w, h)
    e.fillStyle = 'black'
    e.fillRect(x, y, w, h)
  }
  const shade = b.createLinearGradient(0, 0, 0, 192)
  shade.addColorStop(0, '#928d80')
  shade.addColorStop(0.39, '#e4dcca')
  shade.addColorStop(0.85, '#d9d3c5')
  shade.addColorStop(1, '#888984')
  paint(shade, 0, 0, 160, 192)
  paint('#b5ac9e', 0, 159, 160, 33)
  paint('#9d9b8c', 0, 158, 160, 2)
  paint('#8b8579', 17, 48, 93, 133)
  paint('#e3e0d3', 20, 49, 86, 124)
  paint('#414849', 22, 50, 82, 123)
  const glass = b.createLinearGradient(0, 45, 0, 178)
  glass.addColorStop(0, '#586d75')
  glass.addColorStop(0.53, '#30414a')
  glass.addColorStop(1, '#485556')
  const light = Math.round(116 + 128 * rand())
  const on = rand() < 0.46
  for (let i = 0; i < 2; i++) {
    const u = 25 + i * 39
    paint(glass, u, 53, 36, 117)
    if (on) {
      e.fillStyle = 'rgb(' + [light, Math.round(light * 0.89), Math.round(light * 0.69)] + ')'
      e.fillRect(u, 53, 36, 117)
    }
    const width = Math.round(rand() ** 2 * 29)
    const cx = u + (i ? 36 - width : 0)
    obscure(rand() < 0.5 ? '#acb9b6' : '#ccbc9f', cx, 75, width, 87)
    for (let j = 0; j < width; j += 5) paint('rgba(68,59,46,.19)', cx + j, 76, 2, 85)
    obscure('#363f42', u, 71, 36, 3)
    obscure('#535d60', u, 133, 36, 3)
  }
  // Condenser, fan grille and the drain leading to the dividing pier.
  paint('#99968a', 135, 27, 25, 5)
  paint('#bfb8a5', 137, 26, 23, 3)
  paint('#8d877c', 108, 26, 42, 32)
  paint('#e3dfce', 110, 23, 41, 29)
  b.beginPath()
  b.arc(124, 38, 11, 0, Math.PI * 2)
  b.fillStyle = '#505253'
  b.fill()
  for (let j = 0; j < 7; j++) paint('rgba(240,235,213,.55)', 112, 28 + j * 3, 25, 1)
  paint('#54727a', 140, 27, 8, 4)
  paint('#626565', 6, 38, 104, 2)
  const cloth = ['#e0dbce', '#a7bfc5', '#8c4c50', '#415874', '#bc9987', '#44454c', '#c5aea3', '#91a3ab']
  const count = rand() < 0.3 ? 0 : 1 + Math.floor(rand() * 4)
  for (let j = 0; j < count; j++) {
    const u = 12 + j * 22 + Math.floor(rand() * 9)
    const h = 29 + Math.floor(rand() * 30)
    const w = 14 + Math.floor(rand() * 8)
    const c = cloth[Math.floor(rand() * cloth.length)]
    obscure('#66665f', u + Math.round(w / 2), 39, 1, 8)
    obscure(c, u, 47, w, h)
    if (h < 44) obscure(c, u - 3, 49, w + 6, 11)
    paint('rgba(22,32,42,.22)', u + Math.round(w * 0.65), 51, 3, h - 5)
  }
  for (const ctx of [b, e]) ctx.restore()
}

// Phase IV elevations have narrow paired windows on the outer bays
// and recessed screened openings between the taller grey strips.
function phaseWindow(b, e, x, y, rand) {
  const inner = [2, 3, 4, 5, 6, 7].includes(x / 160)
  const rect = (c, u, v, w, h) => {
    b.fillStyle = c
    b.fillRect(x + u, y + v, w, h)
  }
  const shade = b.createLinearGradient(x, y, x, y + 75)
  shade.addColorStop(0, 'rgba(19,28,32,.41)')
  shade.addColorStop(0.55, 'rgba(21,29,34,.06)')
  shade.addColorStop(1, 'rgba(31,32,39,0)')
  const panes = inner
    ? [
        [22, 35],
        [60, 40],
        [103, 35],
      ]
    : [
        [21, 29],
        [53, 27],
        [99, 17],
        [119, 18],
      ]
  rect(inner ? '#b4b2aa' : '#efede8', 0, 0, 160, 192)
  if (inner) {
    rect('#837f77', 15, 10, 130, 164)
    rect('#383e40', 18, 13, 124, 154)
  } else {
    rect('#d0cfca', 0, 135, 160, 5)
    rect('#dddad4', 0, 12, 160, 3)
  }
  const lit = rand() < 0.37,
    bright = Math.floor(108 + rand() * 111)
  const blind = rand()
  for (const [u, w] of panes) {
    const top = inner ? 19 : 26
    const height = inner ? 134 : 103
    rect('#e2e1dd', u - 3, top - 3, w + 6, height + 6)
    rect('#313c41', u - 2, top - 2, w + 4, height + 4)
    const g = b.createLinearGradient(x, y + top, x, y + top + height)
    g.addColorStop(0, '#788d9f')
    g.addColorStop(0.45, rand() > 0.52 ? '#425666' : '#374c5d')
    g.addColorStop(1, '#212e38')
    rect(g, u + 1, top, w - 2, height)
    if (blind > 0.33) rect('rgba(210,206,192,.38)', u + 1, top, w - 2, Math.round(height * (blind - 0.28)))
    rect('#293338', u - 1, top + 29, w + 2, 3)
    if (lit) {
      e.fillStyle = 'rgb(' + bright + ',' + Math.round(bright * 0.85) + ',' + Math.round(bright * 0.67) + ')'
      e.fillRect(x + u + 1, y + top + 1, w - 2, 27)
      e.fillRect(x + u + 1, y + top + 33, w - 2, height - 34)
    }
  }
  if (inner) {
    for (let i = 0; i < 14; i++) rect('#414949', 21 + i * 9, 113, 1.6, 40)
    rect('#3f4646', 16, 111, 128, 4)
    rect('#f2efea', 17, 155, 126, 13)
  } else {
    rect('#848580', 15, 132, 127, 3)
    rect('#fbfbf4', 15, 130, 127, 2)
  }
  rect(shade, 0, 0, 160, 192)
}

// Prepaint architectural modules in the browser. Emission uses a separate, sparse room mask.
export function facade(mats, key, type) {
  const rand = rng(1286 + type * 74),
    W = 1280,
    H = 768,
    b = canvas(W, H),
    e = canvas(W, H)
  const draw = (g, c, x, y, w, h) => {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  draw(e, 'black', 0, 0, W, H)
  const stucco = ['#cdc6bb', '#958e86', '#e4dece', '#c4c3bd', '#c8c7c1', '#ebe3d5', '#c9c9c5', '#efede8'][type]
  draw(b, stucco, 0, 0, W, H)
  for (let x = 0; x < W; x += 160)
    for (let y = 0; y < H; y += 192) {
      if (type === 7) {
        phaseWindow(b, e, x, y, rand)
        continue
      }
      if (type === 3) {
        dormBay(b, e, x, y, rand)
        continue
      }
      const bright = rand(),
        vertical = type === 2 || type === 4
      draw(b, 'rgba(44,39,32,' + (0.01 + rand() * 0.07) + ')', x, y, 160, 192)
      if (type === 1 || type === 5) {
        for (let j = 0; j < 32; j++) {
          draw(b, 'rgba(48,39,36,.14)', x, y + 6 * j, 160, 1)
          for (let i = 0; i < 8; i++) draw(b, 'rgba(50,47,39,.1)', x + i * 22 + (j % 2 ? 9 : 0), y + j * 6, 1, 6)
        }
      }
      const l = x + (type === 1 ? 25 : vertical ? 21 : 16),
        top = y + (vertical ? 12 : 25),
        w = 160 - 2 * (l - x),
        h = vertical ? 152 : 116
      let g = b.createLinearGradient(l, y, l, y + 192)
      g.addColorStop(0, 'rgba(30,34,42,.38)')
      g.addColorStop(0.3, 'rgba(60,53,40,0)')
      draw(b, g, x, y, 160, 192)
      draw(b, '#3d4243', l - 5, top - 5, w + 10, h + 10)
      draw(b, '#a1a19d', l - 3, top - 3, w + 6, h + 6)
      draw(b, '#253036', l, top, w, h)
      for (let i = 0; i < 3; i++) {
        const xx = l + (i * w) / 3 + 3,
          disp = w / 3 - 5,
          cl = (rand() - 0.5) * 14
        const tint = (k) => Math.round(k + cl + bright * 22)
        g = b.createLinearGradient(xx, top, xx, top + h)
        g.addColorStop(0, 'rgb(' + [tint(64), tint(82), tint(98)].join(',') + ')')
        g.addColorStop(0.69, 'rgb(' + [tint(28), tint(44), tint(54)].join(',') + ')')
        g.addColorStop(1, 'rgb(' + [tint(45), tint(59), tint(60)].join(',') + ')')
        draw(b, g, xx, top + 3, disp, h - 7)
        const blind = h * (0.06 + rand() * 0.54)
        if (rand() < 0.6) draw(b, 'rgba(214,201,178,.35)', xx, top + 5, disp, blind)
        draw(b, '#282d31', xx, top + h * 0.32, disp, 3)
        draw(b, '#c1c3bd', xx, top + h * 0.32 + 3, disp, 1)
        if (bright > 0.46) {
          const val = Math.round(65 + 155 * bright + rand() * 30)
          const color = 'rgb(' + [val, val * 0.84, val * 0.67].map(Math.round).join(',') + ')'
          draw(e, color, xx, top + 3, disp, h * 0.31)
          draw(e, color, xx, top + 5 + h * 0.32, disp, h * 0.62)
        }
      }
      draw(b, '#685e53', l - 6, top + h + 9, w + 12, 4)
      draw(b, '#e8decb', l - 7, top + h + 4, w + 14, 6)
      if (type === 2) {
        draw(b, 'rgba(43,40,36,.53)', x, y + 139, 160, 33)
        draw(b, '#dddbcd', x, y + 145, 160, 23)
        draw(b, '#afab9f', x, y + 168, 160, 3)
        for (let i = 0; i < 15; i++) draw(b, '#444744', x + i * 11, y + 104, 2, 40)
        draw(b, '#3c4446', x, y + 103, 160, 4)
      }
      if (type === 1 || type === 5) {
        draw(b, 'rgba(58,53,46,.34)', x + 8, y, 6, 192)
        draw(b, '#d6cab8', x, y, 7, 192)
        draw(b, '#73665a', x + 7, y, 1, 192)
      }
    }
  const tex = texture(b, 8, 4),
    emission = texture(e, 8, 4)
  const mat = new T.MeshStandardMaterial({
    name: key,
    map: tex,
    emissiveMap: emission,
    emissive: 0xffad5e,
    emissiveIntensity: 0,
    roughness: 0.76,
    vertexColors: true,
  })
  mat.userData.windowMap = true
  return (mats[key] = mat)
}
