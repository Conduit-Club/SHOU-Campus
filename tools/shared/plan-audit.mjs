import assert from 'node:assert/strict'
import clipping from 'polygon-clipping'
import { Matrix4, Quaternion, Vector3 } from 'three'

// Evaluate edge-aligned envelopes of the convex hull. The axis of the
// minimum rectangle is independent of the winding and the order of wings.
export function envelope(rings) {
  const pts = rings.flat().sort(([x, z], [u, v]) => x - u || z - v)
  function chain(points) {
    const out = []
    for (const [x, z] of points) {
      while (out.length > 1) {
        const [a, b] = out.at(-2),
          [c, d] = out.at(-1)
        if ((c - a) * (z - b) > (d - b) * (x - a)) break
        out.pop()
      }
      out.push([x, z])
    }
    return out.slice(0, -1)
  }
  const hull = chain(pts).concat(chain(pts.reverse()))
  assert(hull.length >= 3, 'Degenerate building outline')
  let chosen
  for (const [i, [x, z]] of hull.entries()) {
    const [a, b] = hull.at(i - 1)
    const yaw = Math.atan2(z - b, x - a),
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    const us = hull.map(([u, v]) => c * u + s * v),
      vs = hull.map(([u, v]) => c * v - s * u)
    const u0 = Math.min(...us),
      v0 = Math.min(...vs)
    const w = Math.max(...us) - u0,
      d = Math.max(...vs) - v0
    const u = u0 + w / 2,
      v = v0 + d / 2
    const bearing = ((yaw * 180) / Math.PI + (w >= d ? 270 : 180)) % 180
    if (!chosen || w * d < chosen.area - 1e-6)
      chosen = {
        x: u * c - v * s,
        z: u * s + v * c,
        area: w * d,
        length: Math.max(w, d),
        width: Math.min(w, d),
        bearing,
      }
  }
  return chosen
}

// Scan between half-open edge pairs at cell centres. Holes use even-odd
// parity within a polygon. Separate components are unioned in the mask.
function scan(rings, paint) {
  let low = Infinity,
    high = -Infinity
  for (const ring of rings)
    for (const p of ring) {
      low = Math.min(low, p.z)
      high = Math.max(high, p.z)
    }
  const xs = []
  for (let row = Math.ceil(low); row < high; row++) {
    xs.length = 0
    for (const ring of rings) {
      let a = ring[ring.length - 1]
      for (const b of ring) {
        if (a.z > row !== b.z > row) xs.push(a.x + ((b.x - a.x) * (row - a.z)) / (b.z - a.z))
        a = b
      }
    }
    xs.sort((a, b) => a - b)
    for (let i = 1; i < xs.length; i += 2) paint(row, Math.ceil(xs[i - 1]), Math.ceil(xs[i]))
  }
}

const scale = 4
const grid = (x, z) => ({ x: x * scale - 0.5, z: z * scale - 0.5 })

// Use actual instance, node and parent transforms. Ignore ground-level
// geometry so paving cannot conceal an absent roof or a displaced wing.
function project(node, paint) {
  const mesh = node.getMesh()
  if (!mesh) return
  const world = new Matrix4().fromArray(node.getWorldMatrix())
  const ext = node.getExtension('EXT_mesh_gpu_instancing')
  const translations = ext?.getAttribute('TRANSLATION'),
    rotations = ext?.getAttribute('ROTATION'),
    sizes = ext?.getAttribute('SCALE')
  const pos = new Vector3(),
    q = new Quaternion(),
    size = new Vector3(1, 1, 1),
    matrix = new Matrix4()
  const tmp = [],
    tri = [null, null, null],
    rings = [tri]
  for (const primitive of mesh.listPrimitives()) {
    if (primitive.getMode() !== 4) continue
    const vertices = primitive.getAttribute('POSITION'),
      indices = primitive.getIndices()?.getArray()
    const points = Array.from({ length: vertices.getCount() }, () => new Vector3())
    const count = (translations ?? rotations ?? sizes)?.getCount() ?? 1
    for (let i = 0; i < count; i++) {
      if (translations) pos.fromArray(translations.getElement(i, tmp))
      if (rotations) q.fromArray(rotations.getElement(i, tmp))
      if (sizes) size.fromArray(sizes.getElement(i, tmp))
      matrix.compose(pos, q, size).premultiply(world)
      for (let j = 0; j < points.length; j++) {
        const p = points[j].fromArray(vertices.getElement(j, tmp)).applyMatrix4(matrix)
        p.x = p.x * scale - 0.5
        p.z = p.z * scale - 0.5
      }
      for (let k = 0; k < (indices?.length ?? points.length); k += 3) {
        const a = points[indices ? indices[k] : k],
          b = points[indices ? indices[k + 1] : k + 1],
          c = points[indices ? indices[k + 2] : k + 2]
        if (
          Math.max(a.y, b.y, c.y) < 2.8 ||
          Math.abs((b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z)) < 1e-6
        )
          continue
        tri[0] = a
        tri[1] = b
        tri[2] = c
        scan(rings, paint)
      }
    }
  }
}

function frame(points) {
  const xs = points.map((p) => p.x),
    zs = points.map((p) => p.z)
  const left = Math.floor(Math.min(...xs)),
    top = Math.floor(Math.min(...zs))
  const w = Math.ceil(Math.max(...xs)) - left + 1,
    h = Math.ceil(Math.max(...zs)) - top + 1
  const mask = new Uint8Array(w * h)
  function paint(row, a, b) {
    if (row < top || row >= top + h || b <= left || a >= left + w) return
    const start = (row - top) * w
    mask.fill(1, start + Math.max(0, a - left), start + Math.min(w, b - left))
  }
  return { mask, left, top, w, paint }
}

const surfaces = new Set(['academics', 'housing', 'plaza', 'landmark', 'sports', 'bridges', 'overview'])
export function planAudit(buildings) {
  const plans = buildings.map((b) => b.geo.map((pg) => pg.map((ring) => ring.map(([x, z]) => grid(x, z)))))
  const all = plans.flat(3)
  const detail = frame(all),
    distance = frame(all)
  function add(id, root) {
    if (!surfaces.has(id)) return
    const target = id === 'overview' ? distance : detail
    for (const node of root.listNodes()) project(node, target.paint)
  }
  function measure(b, index) {
    const plan = plans[index],
      shape = frame(plan.flat(2))
    for (const pg of plan) scan(pg, shape.paint)
    let total = 0,
      fine = 0,
      far = 0
    for (let i = 0; i < shape.mask.length; i++) {
      if (!shape.mask[i]) continue
      const x = shape.left + (i % shape.w),
        z = shape.top + Math.floor(i / shape.w)
      const p = (z - detail.top) * detail.w + x - detail.left
      total++
      fine += detail.mask[p]
      far += distance.mask[p]
    }
    assert(total > 0, 'Empty plan ' + b.id)
    const bounds = envelope(b.geo.map((pg) => pg[0]))
    return { ...bounds, b, fine: (100 * fine) / total, far: (100 * far) / total }
  }
  return { add, rows: () => buildings.map(measure).sort((a, b) => a.b.id - b.b.id) }
}

function title(b) {
  const labels = { lodge: '宿管楼', annex: '配套用房', link: '架空连廊', shelter: '龙舟棚' }
  const numbers = b.number ? 'A' + b.number : b.northUnits?.map((n) => 'B' + n).join('、')
  return [b.name, numbers, labels[b.kind]].filter(Boolean).join(' · ')
}

// The precision of the stored vertices preserves shared edges and narrow
// gaps. The accuracy of the underlying survey is much lower.
function geographic([x, z]) {
  return [121.8921 + x / 95620, 30.8858 - z / 110870]
}

function reference(x, z) {
  const [lon, lat] = geographic([x, z]).map((n) => n.toFixed(5))
  return `https://livingatlas.arcgis.com/wayback/#mapCenter=${lon}%2C${lat}%2C19&mode=explore&active=12718`
}

// Some L-shaped buildings consist of touching, rotated rectangles.
// Snap a rectilinear plan in its own axes before union to avoid tiny
// gaps between nominally coincident walls. Keep mixed angles intact.
function mergedPlan({ b, x, z }) {
  const [[u, v], [a, d]] = b.geo[0][0]
  const angle = Math.atan2(d - v, a - u)
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const local = ([i, j]) => [(i - x) * c + (j - z) * s, (j - z) * c - (i - x) * s]
  const world = ([i, j]) => [x + (i * c - j * s) / 10000, z + (j * c + i * s) / 10000]
  const parts = b.geo.map((pg) => pg.map((ring) => ring.map((p) => local(p).map((n) => Math.round(n * 10000)))))
  for (const ring of parts.flat()) {
    if (ring.some(([i, j], k) => i !== ring.at(k - 1)[0] && j !== ring.at(k - 1)[1]))
      return clipping.union(...b.geo)
  }
  return clipping.union(...parts).map((pg) => pg.map((ring) => ring.map(world)))
}

export function footprintLayer(rows) {
  const features = rows.map((row) => {
    const { b, length, width, bearing } = row
    const position = (p) => geographic(p).map((n) => +n.toFixed(8))
    // South-positive Z is inverted in latitude, reversing ring winding.
    const coordinates = mergedPlan(row).map((pg) => pg.map((ring) => ring.toReversed().map(position)))
    assert(coordinates.length, 'Empty map geometry ' + b.id)
    return {
      type: 'Feature',
      id: b.id,
      properties: {
        name: title(b),
        kind: b.kind,
        length_m: +length.toFixed(2),
        width_m: +width.toFixed(2),
        bearing_deg: +bearing.toFixed(2) % 180,
        base_m: b.base ?? 0,
        height_m: +b.h.toFixed(3),
      },
      geometry: { type: 'MultiPolygon', coordinates },
    }
  })
  return { type: 'FeatureCollection', name: '上海海洋大学临港校区 · 模型轮廓（近似位置）', features }
}

export function planReport(rows) {
  const lines = [
    '# 临港校区建筑点位与比例',
    '',
    '由 `pixi run audit-models` 从导航轮廓和发布用 GLB 生成。详见[核对方法与影像时相](../docs/SURVEY.md)。',
    '',
    '共 ' + rows.length + ' 条记录，含院落、连廊与临时用房。同一座楼可能分段记录，同一条记录也可能包括多翼。',
    '',
    '点建筑名称可在 Esri Wayback 中查看附近的卫星图。定位按模型中心换算，校区影像拍摄于 2025-05-22。较晚的施工和改造可能尚未显示。可用[模型轮廓图层](exterior.geojson)与自己的 WGS84 底图对照。',
    '',
    '中心与长宽取平面轮廓的最小面积外接矩形，单位为米。X 向东，Z 向南。长轴自正北顺时针计至 180° 以内。顶高取建模参数，不含另建的附属设备。',
    '',
    '近景、远景列表示相应 GLB 在轮廓内的投影覆盖率。取 0.25 米格网中心，忽略最高点低于 2.8 米的三角形。相邻屋顶可能重叠，百分比仅供检查漏模和错位，不能衡量实地定位精度。',
    '',
    '| 编号 | 建筑或分段 | 中心 X | 中心 Z | 长 × 宽 | 长宽比 | 长轴 | 顶高 | 近景 | 远景 |',
    '| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ]
  const m = (n) => n.toFixed(1)
  for (const { b, x, z, length, width, bearing, fine, far } of rows) {
    const axis = m((Math.round(bearing * 10) / 10) % 180) + '°'
    const values = [
      b.id,
      `[${title(b)}](${reference(x, z)})`,
      m(x),
      m(z),
      m(length) + ' × ' + m(width),
      (length / width).toFixed(2),
      axis,
      m(b.h),
      fine.toFixed(2) + '%',
      far.toFixed(2) + '%',
    ]
    lines.push('| ' + values.join(' | ') + ' |')
  }
  return lines.join('\n') + '\n'
}
