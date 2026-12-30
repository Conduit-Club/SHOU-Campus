import * as T from 'three'

// Local coordinates are in metres. +Y is up, +Z follows the history wing toward Ming Lake.
// Positive yaw rotates +Z towards +X. XZ polygons may be supplied in either winding.
export const PI = Math.PI,
  TAU = 2 * PI,
  D = PI / 180
export const { cos, sin, hypot, sqrt, abs, atan2, max, min } = Math
export const clamp = (x, a, b) => max(a, min(b, x))
export const lerp = (a, b, t) => a + (b - a) * t
export function rng(seed = 1912) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function mapPoint(u, v) {
  const x = (u - 480) / 2.161,
    z = (v - 288) / 2.161
  return [x * cos(0.1017) + z * sin(0.1017), -x * sin(0.1017) + z * cos(0.1017)]
}
export const mapPath = (flat) => pairs(flat).map((p) => mapPoint(...p))
export const pairs = (f) => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]])
export const direction = (a) => [sin(a), cos(a)]
export const arc = (x, z, r, a, b, n = 36) =>
  Array.from({ length: n + 1 }, (_, i) => [x + r * sin(lerp(a, b, i / n)), z + r * cos(lerp(a, b, i / n))])
export const loop = (a) => [...a, a[0]]
export const add2 = ([x, z], [u, v]) => [x + u, z + v]
export const diff = ([x, z], [u, v]) => [x - u, z - v]
export const len = (a, b) => hypot(...diff(a, b))
// Match the vertices in the exported float32 mesh. Adjacent cuts and
// walking polygons must own the same edge even below ground level.
export const meshPoint = ([x, z]) => [Math.fround(x), Math.fround(z)]
export const mix2 = ([x, z], [u, v], t) => [lerp(x, u, t), lerp(z, v, t)]
export const norm = ([x, z]) => {
  const f = hypot(x, z) || 1
  return [x / f, z / f]
}
export function smooth(points, closed = false, steps = 6) {
  const c = new T.CatmullRomCurve3(
    points.map(([x, z]) => new T.Vector3(x, 0, z)),
    closed,
    'centripetal'
  )
  const r = c.getPoints((points.length - (closed ? 0 : 1)) * steps).map((v) => [v.x, v.z])
  if (closed) r.pop()
  return r
}
export function inside(p, poly) {
  const [x, y] = p
  let flag = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j]
    if (a[1] > y != b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) flag = !flag
  }
  return flag
}
export function offset(path, d, closed = false) {
  const n = path.length
  return path.map((p, i) => {
    const before = norm(diff(p, path[(i + n - 1) % n])),
      after = norm(diff(path[(i + 1) % n], p))
    let a
    if (!closed && i === 0) a = after
    else if (!closed && i === n - 1) a = before
    else a = norm(add2(before, after))
    const f = d / max(0.38, a[0] * after[0] + a[1] * after[1])
    const m = !closed && i === n - 1 ? d : f
    return [p[0] - m * a[1], p[1] + m * a[0]]
  })
}
export function spaced(path, dist, fn, start = 0) {
  let next = start
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      l = len(a, b)
    while (next <= l && l > 0.00001) {
      fn(mix2(a, b, next / l), atan2(b[0] - a[0], b[1] - a[1]))
      next += dist
    }
    next -= l
  }
}
const colorCache = new Map()
function linear(col) {
  if (typeof col === 'object') return col
  if (!colorCache.has(col)) colorCache.set(col, new T.Color(col).toArray())
  return colorCache.get(col)
}
export function tint(col, f) {
  return linear(col).map((v) => v * f)
}
const faceNormal = (a, b, c) => {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2],
    u = c[0] - a[0],
    v = c[1] - a[1],
    w = c[2] - a[2]
  const i = y * w - z * v,
    j = z * u - x * w,
    k = x * v - y * u,
    l = hypot(i, j, k) || 1
  return [i / l, j / l, k / l]
}
const dist3 = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const at = (p, y) => [p[0], y, p[1]]
const vec2s = (ps) => ps.map(([a, b]) => new T.Vector2(a, b))

/** Build indexed, flat-shaded geometry directly into one buffer per material and named part.
 * Each façade detail is geometry, with its own physical texture scale. No object per window. */
export class Build {
  constructor(materials) {
    this.mats = materials
    this.batches = new Map()
    this.part = '细部'
    this.origin = [0, 0, 0]
    this.c = 1
    this.s = 0
    this.rot = 0
    this.count = 0
  }
  group(name, fn) {
    const prev = this.part
    this.part = name
    fn()
    this.part = prev
  }
  world(x, y, z) {
    let [u, v, w] = this.origin
    return [u + this.c * x + this.s * z, v + y, w - this.s * x + this.c * z]
  }
  frame(x, z, angle, fn, y = 0) {
    const o = this.origin,
      r = this.rot
    this.origin = this.world(x, y, z)
    this.rot += angle
    this.c = cos(this.rot)
    this.s = sin(this.rot)
    fn()
    this.origin = o
    this.rot = r
    this.c = cos(r)
    this.s = sin(r)
  }
  batch(mat) {
    const key = this.part + '|' + mat
    let b = this.batches.get(key)
    if (!b) {
      if (!this.mats[mat]) throw new Error('Material not found: ' + mat)
      b = { part: this.part, mat, p: [], n: [], u: [], c: [], t: [] }
      this.batches.set(key, b)
    }
    return b
  }
  face(mat, points, col = 0xffffff, uv = null, normals = null) {
    if (points.length !== 3 && points.length !== 4) throw Error('Expected triangle or quad in ' + this.part)
    const b = this.batch(mat),
      idx = b.p.length / 3
    const n = faceNormal(points[0], points[1], points[2])
    if (n[0] === 0 && n[1] === 0 && n[2] === 0) return
    const colors = Array.isArray(col) && Array.isArray(col[0]) ? col : null
    const rgb = colors ? null : linear(col)
    const o = this.origin,
      c = this.c,
      s = this.s
    for (let i = 0; i < points.length; i++) {
      const [x, y, z] = points[i],
        v = normals ? normals[i] : n
      b.p.push(o[0] + x * c + z * s, o[1] + y, o[2] - x * s + z * c)
      b.n.push(v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c)
      if (uv) b.u.push(uv[2 * i], uv[2 * i + 1])
      else if (abs(n[1]) > 0.72) b.u.push(x, -z)
      else b.u.push(x * n[2] - z * n[0], y)
      const cc = colors ? colors[i] : rgb
      b.c.push(cc[0], cc[1], cc[2])
    }
    b.t.push(idx, idx + 1, idx + 2)
    if (points.length === 4) b.t.push(idx, idx + 2, idx + 3)
  }
  // Y argument is always the bottom elevation, including for rotated local frames.
  box(m, x, y, z, w, h, d, col = 0xffffff) {
    if (!Number.isFinite(w + h + d + x + y + z) || max(w, d, h) > 1500) throw Error('Invalid box in ' + this.part)
    if (w < 0.0001 || h < 0.0001 || d < 0.0001) return
    const l = x - w / 2,
      r = x + w / 2,
      a = z - d / 2,
      b = z + d / 2,
      t = y + h
    const A = [l, y, a],
      B = [r, y, a],
      C = [r, y, b],
      E = [l, y, b],
      F = [l, t, a],
      G = [r, t, a],
      H = [r, t, b],
      J = [l, t, b]
    this.face(m, [E, C, H, J], col)
    this.face(m, [B, A, F, G], col)
    this.face(m, [C, B, G, H], col)
    this.face(m, [A, E, J, F], col)
    this.face(m, [J, H, G, F], col)
    this.face(m, [A, B, C, E], col)
    this.count++
  }
  line(m, p, q, y, h, w, col) {
    const [x, z] = mix2(p, q, 0.5)
    this.frame(x, z, atan2(p[1] - q[1], q[0] - p[0]), () => this.box(m, 0, y, 0, len(p, q) + 0.003, h, w, col))
  }
  beam(m, a, b, w, h, col) {
    const axis = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    if (axis.lengthSq() === 0) return
    const side = new T.Vector3()
      .crossVectors(axis, abs(axis.y) > 0.99 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0))
      .normalize()
      .multiplyScalar(w / 2)
    const up = new T.Vector3()
      .crossVectors(side, axis)
      .normalize()
      .multiplyScalar(h / 2)
    // The end loop has normal +axis. The start cap reverses it for outward winding.
    const end = (p) =>
      [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([s, u]) => new T.Vector3(...p).addScaledVector(up, u).addScaledVector(side, s).toArray())
    const A = end(a),
      B = end(b)
    this.face(m, [...A].reverse(), col)
    this.face(m, B, col)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.face(m, [A[j], B[j], B[i], A[i]], col, [
        0,
        0,
        dist3(a, b),
        0,
        dist3(a, b),
        i % 2 ? h : w,
        0,
        i % 2 ? h : w,
      ])
    }
  }
  surface(m, points, y, col = 0xffffff, holes = [], flip = false) {
    const p = [...points, ...holes.flat()]
    const f = T.ShapeUtils.triangulateShape(vec2s(points), holes.map(vec2s))
    for (const [i, j, k] of f) {
      const q = flip ? [p[i], p[j], p[k]] : [p[i], p[k], p[j]]
      this.face(
        m,
        q.map((pt) => at(pt, typeof y === 'function' ? y(...pt) : y)),
        col
      )
    }
  }
  prism(m, points, y, h, col = 0xffffff, top = m, topColor = col, holes = []) {
    const ps = T.ShapeUtils.isClockWise(vec2s(points)) ? [...points].reverse() : points
    const courts = holes.map((ring) => (T.ShapeUtils.isClockWise(vec2s(ring)) ? ring : [...ring].reverse()))
    this.surface(top, ps, y + h, topColor, courts)
    this.surface(m, ps, y, col, courts, true)
    for (const ring of [ps, ...courts]) {
      for (let i = 0; i < ring.length; i++) {
        const p = ring[i],
          q = ring[(i + 1) % ring.length]
        this.face(m, [at(q, y), at(p, y), at(p, y + h), at(q, y + h)], col)
      }
    }
  }
  // Extrusion in XY for real archways and moon gates.
  wall(m, contour, holes, z, d, col = 0xffffff) {
    const orient = (a, cw) => (T.ShapeUtils.isClockWise(vec2s(a)) === cw ? a : [...a].reverse())
    const out = orient(contour, false),
      ins = holes.map((poly) => orient(poly, true))
    const ps = [...out, ...ins.flat()]
    const f = T.ShapeUtils.triangulateShape(vec2s(out), ins.map(vec2s))
    for (const [i, j, k] of f) {
      this.face(
        m,
        [i, j, k].map((idx) => [...ps[idx], z + d / 2]),
        col
      )
      this.face(
        m,
        [k, j, i].map((idx) => [...ps[idx], z - d / 2]),
        col
      )
    }
    for (const ring of [out, ...ins])
      for (let i = 0; i < ring.length; i++) {
        const p = ring[i],
          q = ring[(i + 1) % ring.length]
        this.face(
          m,
          [
            [...p, z - d / 2],
            [...q, z - d / 2],
            [...q, z + d / 2],
            [...p, z + d / 2],
          ],
          col
        )
      }
  }
  cyl(m, x, y, z, r, h, col = 0xffffff, n = 14, rTop = r) {
    const row = arc(x, z, r, 0, TAU, n),
      top = arc(x, z, rTop, 0, TAU, n)
    const uv = (TAU * r) / n
    for (let i = 0; i < n; i++) {
      this.face(m, [at(row[i], y), at(row[i + 1], y), at(top[i + 1], y + h), at(top[i], y + h)], col, [
        i * uv,
        0,
        (i + 1) * uv,
        0,
        (i + 1) * uv,
        h,
        i * uv,
        h,
      ])
      this.face(m, [[x, y + h, z], at(top[i], y + h), at(top[i + 1], y + h)], col)
      this.face(m, [[x, y, z], at(row[i + 1], y), at(row[i], y)], col)
    }
  }
  ring(m, x, z, ri, ro, a, b, y, h, col = 0xffffff, n = 40, top = m, topColor = col) {
    // A missing zero for a flat ring would interpret its RGB colour as metres.
    if (!Number.isFinite(y + h + ri + ro) || Math.abs(h) > 1500) throw Error('Invalid ring in ' + this.part)
    const inner = arc(x, z, ri, a, b, n),
      outer = arc(x, z, ro, a, b, n)
    for (let i = 0; i < n; i++) {
      const p = inner[i],
        q = inner[i + 1],
        s = outer[i],
        t = outer[i + 1]
      const u0 = ((b - a) * i * ro) / n,
        u1 = ((b - a) * (i + 1) * ro) / n
      if (h > 0) {
        this.face(m, [at(s, y), at(t, y), at(t, y + h), at(s, y + h)], col, [u0, y, u1, y, u1, y + h, u0, y + h])
        if (ri > 0.001) this.face(m, [at(q, y), at(p, y), at(p, y + h), at(q, y + h)], col)
        this.face(m, ri === 0 ? [at(s, y), at(p, y), at(t, y)] : [at(s, y), at(p, y), at(q, y), at(t, y)], col)
      }
      this.face(
        top,
        ri === 0
          ? [at(s, y + h), at(t, y + h), at(q, y + h)]
          : [at(s, y + h), at(t, y + h), at(q, y + h), at(p, y + h)],
        topColor
      )
    }
    if (h > 0 && b - a < TAU - 0.00001) {
      this.face(m, [at(inner[0], y), at(outer[0], y), at(outer[0], y + h), at(inner[0], y + h)], col)
      this.face(m, [at(outer[n], y), at(inner[n], y), at(inner[n], y + h), at(outer[n], y + h)], col)
    }
  }
  strip(m, path, w, y, col = 0xffffff, closed = false) {
    const left = offset(path, w / 2, closed),
      right = offset(path, -w / 2, closed)
    let uv = 0
    for (let i = 0; i < path.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % path.length,
        d = len(path[i], path[j])
      this.face(m, [at(left[i], y), at(left[j], y), at(right[j], y), at(right[i], y)], col, [
        uv,
        0,
        uv + d,
        0,
        uv + d,
        w,
        uv,
        w,
      ])
      uv += d
    }
  }
  finish(name) {
    const root = new T.Group()
    root.name = name
    const parts = new Map()
    for (const b of this.batches.values()) {
      if (!b.t.length) continue
      if (!parts.has(b.part)) {
        const part = new T.Group()
        part.name = b.part
        parts.set(b.part, part)
        root.add(part)
      }
      const g = new T.BufferGeometry()
      for (const [attr, data, s] of [
        ['position', b.p, 3],
        ['normal', b.n, 3],
        ['uv', b.u, 2],
        ['color', b.c, 3],
      ])
        g.setAttribute(attr, new T.Float32BufferAttribute(data, s))
      g.setIndex(b.t)
      g.computeBoundingSphere()
      const mesh = new T.Mesh(g, this.mats[b.mat])
      mesh.name = b.part + ' · ' + b.mat
      mesh.receiveShadow = true
      mesh.castShadow = !mesh.material.userData.noShadow
      parts.get(b.part).add(mesh)
    }
    this.batches.clear()
    return root
  }
}

// Interpolate on the actual triangle beneath the trunk, including
// trees close to a ridge or to the edge of a planting group.
export function plantOnGrade(tree, triangles) {
  const [x, z] = tree
  for (const [[u, y, v], [a, h, b], [c, k, d]] of triangles) {
    const det = (a - u) * (d - v) - (b - v) * (c - u)
    const s = ((x - u) * (d - v) - (z - v) * (c - u)) / det
    const t = ((a - u) * (z - v) - (b - v) * (x - u)) / det
    if (s >= 0 && t >= 0 && s + t <= 1) {
      const record = [...tree]
      record[6] = y + s * (h - y) + t * (k - y)
      return record
    }
  }
  return tree
}
