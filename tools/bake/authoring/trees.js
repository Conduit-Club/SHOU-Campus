import * as T from 'three'
import { Build, PI, TAU, rng, cos, sin, lerp, clamp, tint, hypot, abs } from './geometry.js'
import { canvas, texture } from './materials.js'

const vec = (x, y, z) => new T.Vector3(x, y, z)
const dir = (a, h = 0) => vec(cos(a), h, sin(a)).normalize()
const vup = vec(0, 1, 0)

function leafSpray(willow) {
  // Painted at startup from twigs and individual leaf silhouettes. The same mask is used for shadows.
  const g = canvas(384),
    r = rng(willow ? 683 : 745)
  function twig(x, y, a, L, w, gray) {
    const X = x + sin(a) * L,
      Y = y - cos(a) * L
    g.lineCap = 'round'
    g.lineWidth = w
    g.strokeStyle = 'rgb(' + gray + ',' + gray + ',' + (gray - 14) + ')'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(X, Y)
    g.stroke()
    return [X, Y]
  }
  function leaf(x, y, a, L, W, k) {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    g.fillStyle = 'rgb(' + Math.round(k * 0.98) + ',' + k + ',' + Math.round(k * (0.85 + r() * 0.14)) + ')'
    g.beginPath()
    g.moveTo(0, 0)
    g.bezierCurveTo(-W, -0.4 * L, -0.66 * W, -0.68 * L, 0, -L)
    g.bezierCurveTo(0.69 * W, -0.58 * L, W, -0.35 * L, 0, 0)
    g.fill()
    g.restore()
  }
  if (willow) {
    for (let i = 0; i < 19; i++) {
      const x0 = 192 + (r() - 0.5) * 166,
        dx = (r() - 0.5) * 126,
        len = 210 + 148 * r()
      let p = [192, 12]
      for (let j = 1; j <= 17; j++) {
        const t = j / 17,
          x = lerp(192, x0, Math.pow(t, 0.37)) + dx * t,
          y = 8 + len * t
        twig(p[0], p[1], Math.atan2(x - p[0], p[1] - y), hypot(x - p[0], y - p[1]), 1.43, 141)
        for (let s of [-1, 1])
          leaf(x, y, PI + s * (0.3 + 0.79 * r()), 15 + 22 * r(), 4.7 + 4 * r(), Math.round(162 + 89 * r()))
        p = [x, y]
      }
    }
  } else {
    for (let i = 0; i < 17; i++) {
      const a = (r() - 0.5) * 2.77,
        l = 99 + 56 * r()
      let p = [192, 270]
      for (let j = 0; j < 5; j++) {
        const t = (j + 1) / 5
        const A = a * (0.49 + t * 0.4) + 0.34 * (r() - 0.5)
        p = twig(p[0], p[1], A, l / 4.8, 4.9 - t * 3.68, 137)
        for (let s of [-1, 1]) {
          const b = A + s * (r() * 0.68 + 0.32),
            q = twig(...p, b, r() * 30 + 16, 1.56, 139)
          for (let k = 0; k < 6; k++) {
            let x = q[0] + r() * 23 - 11,
              y = q[1] + r() * 24 - 12
            const d = clamp(1 - hypot(x - 192, y - 183) / 204, 0.06, 1)
            leaf(
              x,
              y,
              b + (r() - 0.5) * 2.51,
              15 + 15 * r() + 8 * d,
              8 + 9 * r(),
              Math.round(152 + 71 * r() + 26 * t)
            )
          }
        }
      }
    }
    for (let i = 0; i < 338; i++) {
      const a = r() * TAU,
        t = Math.sqrt(r()) * 119
      leaf(
        192 + cos(a) * t,
        192 + sin(a) * t,
        a - PI * 0.5 + r(),
        15 + 22 * r(),
        10 + 6 * r(),
        Math.round(155 + 89 * r())
      )
    }
  }
  return texture(g, 1, 1, false)
}
function leafMaterial(name, tex) {
  const m = new T.MeshLambertMaterial({ name, vertexColors: true, map: tex, alphaTest: 0.39, side: T.DoubleSide })
  return m
}
export const planterFoliage = () => leafMaterial('玄月桥 · 红叶', leafSpray(false))
function branch(g, from, to, r1, r2, steps = 5, rngSeed = 0, paint = 0x645649) {
  const axis = to.clone().sub(from).normalize()
  const ex = vec(1, 0, 0)
  const u = new T.Vector3().crossVectors(axis, abs(axis.y) > 0.93 ? ex : vup).normalize()
  const v = new T.Vector3().crossVectors(axis, u).normalize()
  const at = (p, t, r) =>
    p
      .clone()
      .addScaledVector(u, cos(t) * r)
      .addScaledVector(v, sin(t) * r)
      .toArray()
  for (let i = 0; i < steps; i++) {
    const t = (i * TAU) / steps,
      f = ((i + 1) * TAU) / steps
    g.face(
      'bark',
      [at(from, t, r1), at(from, f, r1), at(to, f, r2), at(to, t, r2)],
      tint(paint, 0.86 + sin(i * 27 + rngSeed) * 0.13)
    )
  }
}
function crown(g, center, wide, tall, axis, normal, color, style = 'leaf', angle = 0.0) {
  let right = vec(1, 0, 0).applyAxisAngle(vup, angle)
  let up = axis.clone()
  if (abs(up.dot(right)) > 0.9) right.set(0, 0, 1)
  right.crossVectors(up, right).normalize()
  up.normalize()
  const corner = (x, y) =>
    center
      .clone()
      .addScaledVector(up, y * tall)
      .addScaledVector(right, x * wide)
      .toArray()
  const norm = (x, y) =>
    normal
      .clone()
      .addScaledVector(right, 0.32 * x)
      .addScaledVector(up, 0.31 * y)
      .normalize()
      .toArray()
  g.face(
    style,
    [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)],
    color,
    [0, 0, 1, 0, 1, 1, 0, 1],
    [norm(-1, -1), norm(1, -1), norm(1, 1), norm(-1, 1)]
  )
}
// Fan palms by the curved reading room. Each blade shares its inner
// crease with its neighbour and splits towards its tip. Retain the
// drooping outline at the two reduced levels without a round tree card.
function fanPalm(mats, level) {
  const g = new Build(mats),
    r = rng(9411)
  const top = vec(0.019, 0.716, 0)
  const n = [4, 7, 9][level]
  branch(g, vec(0, -0.016, 0), top, 0.027, 0.021, n, 4, 0x886e56)
  if (level === 2)
    for (let j = 0; j < 19; j++) {
      const y = 0.069 + j * 0.033
      g.cyl('bark', 0.026 * y, y, 0, 0.028 - 0.006 * y, 0.013, 0x715a46, 8, 0.025 - 0.006 * y)
    }
  branch(g, vec(0.017, 0.62, 0), top, 0.031, 0.046, n, 7, 0x67563b)
  const count = [11, 18, 31][level]
  for (let i = 0; i < count; i++) {
    const k = (i + 0.38) / count
    const a = i * 2.4 + r() * 0.24
    const ray = dir(a),
      side = dir(a + PI / 2)
    const slope = -0.98 + 2.31 * k
    const length = (0.118 + 0.061 * r()) * (1.07 - 0.35 * k)
    const base = top
      .clone()
      .addScaledVector(ray, 0.11 * cos(slope))
      .addScaledVector(vup, 0.104 * sin(slope) + 0.047 * k)
    const axis = ray.clone().multiplyScalar(cos(slope)).addScaledVector(vup, sin(slope))
    const normal = vec(0, cos(slope), 0).addScaledVector(ray, -sin(slope))
    const leaf = (f, t, d = 0) =>
      base
        .clone()
        .addScaledVector(axis, length * t * cos(f))
        .addScaledVector(side, length * t * sin(f))
        .addScaledVector(normal, d)
        .addScaledVector(vup, -0.034 * t * t * (1 - k))
        .toArray()
    const color = tint(k < 0.13 ? 0xbcb17f : 0xf9ffdf, 0.57 + 0.41 * r())
    const strips = [3, 6, 13][level]
    const left = top.clone().addScaledVector(side, -0.006),
      right = top.clone().addScaledVector(side, 0.006)
    g.face('frond', [left.toArray(), right.toArray(), leaf(0, 0.17)], color)
    for (let j = 0; j < strips; j++) {
      const lo = ((2 * j) / strips - 1) * 1.19,
        hi = lo + 2.38 / strips
      const tip = leaf((lo + hi) / 2, 0.91 + 0.12 * r(), 0.012)
      const l = leaf(lo, 0.67),
        h = leaf(hi, 0.67)
      const joint = base.toArray()
      g.face('frond', [joint, l, tip], color)
      g.face('frond', [joint, tip, h], tint(color, 0.88))
    }
  }
  return g.finish('棕榈').children[0].children
}

function template(mats, kind, seed) {
  const g = new Build(mats),
    r = rng(seed)
  const tall = kind === 'tower',
    willow = kind === 'willow',
    bush = kind === 'bush',
    far = kind === 'far'
  const radius = bush ? 0.48 : tall ? 0.192 : willow ? 0.456 : 0.395

  const count = bush ? 9 : far ? 10 : tall ? 18 : willow ? 15 : 14
  const bend = (r() - 0.5) * 0.099
  const h0 = bush ? 0.01 : willow ? 0.19 : tall ? 0.27 : 0.286
  const trunkY = bush ? 0.3 : tall ? 0.92 : 0.73
  const tip = vec(bend, trunkY, 0)
  if (bush)
    for (let j = 0; j < 5; j++) {
      const a = (j * TAU) / 5
      branch(g, vec(0, -0.16, 0), vec(0.21 * sin(a), 0.52, 0.21 * cos(a)), 0.027, 0.01, 4, j)
    }
  if (!bush) {
    const foot = vec(0, -0.03, 0),
      joint = vec(0.35 * bend, h0, 0)
    branch(g, foot, joint, tall ? 0.022 : 0.032, 0.019, 8, 2)
    branch(g, joint, tip, 0.019, 0.005, 7, 3)
    if (!far)
      for (let i = 0; i < 5; i++)
        branch(g, vec(0, 0.056, 0), dir((i * TAU) / 5).multiplyScalar(0.057), 0.016, 0.008, 5)
  }
  for (let j = 0; j < count; j++) {
    const a = j * 2.39996 + r() * 0.51,
      t = (j + 0.54) / count
    let rho = radius * (0.73 + r() * 0.26)
    if (tall) rho *= 1 - t * 0.84
    else if (t > 0.62) rho *= Math.sqrt(1 - ((t - 0.62) / 0.38) ** 2)
    const high = bush ? 0.245 + t * 0.44 : tall ? 0.28 + t * 0.63 : willow ? 0.43 + t * 0.31 : 0.46 + t * 0.385
    const root = vec(bend * 0.75 * t, lerp(h0, trunkY, t * 0.89), 0)
    const elbow = dir(a)
      .multiplyScalar(rho * 0.49)
      .add(vec(bend * t, high - 0.11, 0))
    const end = dir(a)
      .multiplyScalar(rho * 0.78)
      .add(vec(bend * t, high + (r() - 0.5) * 0.066, 0))
    if (!bush && !far) {
      branch(g, root, elbow, 0.012 * (1 - t * 0.55), 0.007, far ? 3 : 5, j)
      branch(g, elbow, end, 0.0068, 0.003, far ? 3 : 4, j)
    }
    const n = far ? 3 : bush ? 5 : tall ? 5 : 8
    for (let i = 0; i < n; i++) {
      let u = a + (r() - 0.5) * 2.51
      const axis = dir(u, 0.08 + r() * 0.85)
      const dist = r() * (tall ? 0.064 : 0.139)
      const target = end.clone().addScaledVector(axis, dist)
      target.y += 0.13 * (r() - 0.5)
      if (!bush && !far && i % 4 === 1) branch(g, elbow, target, 0.0045, 0.0011, 3, i)
      const normal = target
        .clone()
        .sub(vec(bend * t, high - 0.112, 0))
        .normalize()
      normal.y += 0.14 + r() * 0.29
      normal.normalize()
      const f = (0.61 + target.y * 0.46) * (0.69 + r() * 0.49)
      const col = tint(0xffffff, f)
      const scale = bush ? 0.25 : far ? 0.265 : tall ? 0.126 * (1 - 0.43 * t) : willow ? 0.163 : 0.195
      crown(
        g,
        target,
        scale * (0.73 + 0.51 * r()),
        scale * (0.81 + 0.47 * r()),
        axis,
        normal,
        col,
        'leaf',
        r() * TAU
      )
      if (!far && i < 4) {
        const axis2 = dir(u + 1.57, 0.97)
        crown(g, target, scale * 0.86, scale * 0.96, axis2, normal, col, 'leaf', r() * TAU)
      }
    }
    if (willow) {
      for (let k = 0; k < 5; k++) {
        const t0 = a + 0.72 * (r() - 0.5),
          len = (0.24 + 0.31 * r()) * high
        const outer = dir(t0).multiplyScalar(rho + 0.066 * r())
        outer.y = high + 0.04 - len * 0.5
        const axis = vec(0.15 * cos(a), 1, 0.12 * sin(a)).normalize()
        crown(
          g,
          outer,
          0.084 + r() * 0.052,
          len * 0.65,
          axis,
          dir(t0, 0.43),
          tint(0xffffff, 0.76 + r() * 0.44),
          'strand',
          t0 + 1.24 * r()
        )
      }
    }
  }
  return g.finish(kind).children[0].children
}

// Three instancing levels, reassigned only when the viewpoint moves far enough.
// Nearby foliage has twig and strand geometry; the distant grove keeps its full silhouette.
function sprayAtlas() {
  const g = canvas(512),
    r = rng(847)
  for (let j = 0; j < 118; j++) {
    const a = j * 2.4,
      rad = 188 * Math.sqrt(1 - j / 119),
      x = 256 + rad * cos(a),
      y = 260 + rad * sin(a)
    const lum = clamp(0.58 + 0.34 * r() + 0.31 * (1 - y / 512) - (0.2 * rad) / 188, 0.37, 1)
    for (let i = 0; i < 175; i++) {
      const t = r() * TAU,
        f = 50 * Math.sqrt(r())
      const dx = f * cos(t),
        dy = f * sin(t)
      const k = Math.round(clamp(252 * lum * (0.86 - dy * 0.005 + r() * 0.33), 60, 255))
      g.fillStyle = 'rgb(' + k + ',' + k + ',' + Math.round(k * 0.94) + ')'
      g.beginPath()
      g.ellipse(x + dx, y + dy, 2 + r() * 6, 2 + r() * 4.4, t, 0, TAU)
      g.fill()
    }
  }
  return texture(g, 1, 1, false)
}
function silhouette(mat, tall, bush) {
  const g = new Build(mat),
    radius = bush ? 0.72 : tall ? 0.24 : 0.51,
    H = bush ? 0.48 : tall ? 0.62 : 0.422,
    base = bush ? 0.52 : tall ? 0.57 : 0.655
  if (!bush) {
    const a = vec(0, -0.05, 0),
      b = vec(0, 0.54, 0)
    branch(g, a, b, 0.021, 0.011, 4)
  }
  for (let i = 0; i < 3; i++) {
    const ang = (i * PI) / 3
    const pt = (s, t) => [s * radius * cos(ang), base + t * H, s * radius * sin(ang)]
    const n = (s, t) =>
      vec(0.5 * s * cos(ang), 0.56 + t * 0.5, 0.5 * s * sin(ang))
        .normalize()
        .toArray()
    g.face(
      'spray',
      [pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)],
      0xffffff,
      [0, 0, 1, 0, 1, 1, 0, 1],
      [n(-1, -1), n(1, -1), n(1, 1), n(-1, 1)]
    )
  }
  const p = (s, t) => [s * radius, base, -t * radius]
  g.face('spray', [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], 0xffffff, [0, 0, 1, 0, 1, 1, 0, 1])
  return g.finish('远景林带').children[0].children
}
export function makeGrove(records) {
  const root = new T.Group()
  root.name = '校园与街区 · 乔灌木'
  const mats = {
    bark: new T.MeshLambertMaterial({ name: '枝干', vertexColors: true }),
    leaf: leafMaterial('阔叶树冠', leafSpray(false)),
    frond: new T.MeshLambertMaterial({ name: '掌状叶', vertexColors: true, side: T.DoubleSide }),
    strand: leafMaterial('柳条', leafSpray(true)),
    spray: leafMaterial('远景树冠', sprayAtlas()),
  }
  const colors = [
    [0x698e3a, 0x658743, 0x67823a, 0x638c48, 0x758b40, 0x8c9b42, 0x4d722f, 0x8b9f48],
    [0x446735, 0x3c632c, 0x608a38, 0x4b733c],
    [0x9aaf53, 0x99b559, 0x769347, 0x718d44],
    [0x85944b, 0x718738, 0x607c3a],
    [0xb68f39, 0xad9a3a, 0x995027, 0xa58331, 0x9b612c],
    [0x687c3a, 0x678541, 0x63813e, 0x799245, 0x4c7536, 0x738640],
    [0x7f9a40, 0x75933e, 0x689042, 0x805931, 0x576d2f],
    [0x6f843d, 0x718949, 0x728345],
  ]
  const types = ['oak', 'tower', 'willow', 'bush', 'oak', 'oak', 'bush', 'palm']
  const templates = new Map(),
    cells = new Map()
  const p = new T.Vector3(),
    s = new T.Vector3(),
    q = new T.Quaternion(),
    matrix = new T.Matrix4()
  const color = new T.Color()
  function instancing(tag, kind, L, records) {
    const key = kind + L
    if (!templates.has(key))
      templates.set(
        key,
        kind === 'palm'
          ? fanPalm(mats, L)
          : L === 0
            ? silhouette(mats, kind === 'tower', kind === 'bush')
            : template(mats, L === 1 ? 'far' : kind, 803 + kind.length)
      )
    for (const src of templates.get(key)) {
      const mesh = new T.InstancedMesh(src.geometry, src.material, records.length)
      const tint = src.material !== mats.bark
      let colors
      if (tint) colors = new Float32Array(records.length * 3)
      let storage = new Float32Array(records.length * 16)
      for (let i = 0; i < records.length; i++) {
        const { x, y, z, h, a, aspect, c } = records[i]
        p.set(x, y, z)
        s.set(h * aspect, h, h * aspect)
        q.setFromAxisAngle(vup, a)
        matrix.compose(p, q, s).toArray(storage, 16 * i)
        if (tint)
          color
            .set(c)
            .multiplyScalar(L === 0 ? 1.14 : 1.04)
            .toArray(colors, i * 3)
      }
      mesh.instanceMatrix.array.set(storage)
      if (tint) mesh.instanceColor = new T.InstancedBufferAttribute(colors.slice(), 3)
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.name = tag + ' · ' + ['林带', '树丛', '庭树'][L] + (tint ? ' / 冠' : ' / 干')
      mesh.computeBoundingSphere()
      root.add(mesh)
      mesh.userData.lod = { family: 'trees', level: L, middle: kind !== 'bush' && kind !== 'tower' }
    }
  }
  // The two pruned trees outside A067 are narrower than open-grown
  // specimens. Apply the same multiplier at each viewing distance.
  // Raised planters supply their soil elevation at all three distances.
  for (const [x, z, ty, h, width = 1, colour, y = 0] of records) {
    // A well added along one street must not change the shape or colour
    // of trees lining a different entrance. Use the surveyed position in
    // centimetres so the three viewing distances also agree.
    const rand = rng(Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(z * 100), 19349663) ^ 72178)
    const palette = colors[ty],
      kind = types[ty]
    const key =
      ty === 7
        ? '棕榈'
        : ty === 5
          ? '市区'
          : ty === 6
            ? '灌木'
            : ty === 3
              ? '果园'
              : ty === 1
                ? '杉林'
                : ty === 2
                  ? '垂柳'
                  : '落叶乔木'
    if (!cells.has(key)) cells.set(key, { kind, records: [] })
    cells.get(key).records.push({
      x,
      y,
      z,
      ty,
      h,
      a: rand() * TAU,
      aspect: width * (0.74 + 0.33 * rand()),
      c: colour ?? palette[Math.floor(rand() * palette.length)],
    })
  }
  for (let [key, { kind, records }] of cells) {
    instancing(key, kind, 0, records)
    if (kind !== 'bush' && kind !== 'tower') instancing(key, kind, 1, records)
    instancing(key, kind, 2, records)
  }
  return root
}
