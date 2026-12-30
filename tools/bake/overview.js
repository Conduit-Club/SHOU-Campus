import * as T from 'three'

// Build an independent distance tier from the authored silhouettes, not another
// campus plan. Keep the actual roofs, glazed wings and structure. At this range
// expansion joints and small mullions are sub-pixel.
const minArea = {
  landmark: 0.63,
  bridges: 0.29,
  plaza: 1.4,
  academics: 3.1,
  sports: 1.32,
  housing: 4.1,
  district: 56,
  blocks: 88,
}
// Curved roofs are tessellated into small triangles. Culling each one
// like a window mullion can erase a whole canopy or open the roof edge.
function faceLimit(id, name, threshold) {
  if (name.startsWith('图文广场 · 国旗台 · ')) return 0.003
  // The north lawn replaces an opening in the base turf. Every
  // clipped piece is part of the ground, down to the waterline.
  if (name.startsWith('镜湖 · 北岸草坡 · ')) return 0
  // Both terraces are real openings in the plaza. Preserve the small
  // triangles against the returns and over the submerged inlet.
  if (/^图文广场 · (临水台阶|错层花坛|镜湖岸栏) · (stone|paving)$/.test(name)) return 0.014
  if (/^[东西]体育场 · 升旗台 · /.test(name) || name.startsWith('六号门 · ')) return 0.015
  if (name.startsWith('西体育场 · 龙舟棚 · ')) return 0.06
  if (id === 'district' || id === 'blocks') return threshold
  if (/ · (roof|skylight|tile)$/.test(name)) return 0.15
  // The short chords of E's curved window wall subdivide its flat
  // terrace as finely as the tiled brow. Keep both sides of the well.
  if (/ · 弧形窗 · (stone|concrete)$/.test(name)) return 0.15
  if (name.startsWith('学术文化中心 · 海剧场 · ')) return 0.38
  return threshold
}
export function overview(parts) {
  const root = new T.Group(),
    paints = new Map(),
    box = new T.Matrix4(),
    world = new T.Matrix4()
  root.name = '远景'
  const p = new T.Vector3(),
    q = new T.Vector3(),
    r = new T.Vector3(),
    mat3 = new T.Matrix3(),
    normal = new T.Vector3(),
    color = new T.Color()
  for (const [id, threshold] of Object.entries(minArea)) {
    const layer = new T.Group()
    layer.userData.proxy = id
    layer.name = '远景 · ' + id
    const sections = new Map()
    for (const part of parts[id]) {
      part.updateMatrixWorld(true)
      part.traverse((m) => {
        if (!m.isMesh || m.material.transparent) return
        const source = m.material
        const { position, normal: n, color: rgb, uv } = m.geometry.attributes
        const index = m.geometry.index
        const area = faceLimit(id, m.name, threshold)
        // The facade atlas carries most of the architectural detail at city scale.
        const key = source.userData.windowMap ? source.name : 'massing'
        if (!paints.has(key)) {
          const paint = new T.MeshStandardMaterial({
            vertexColors: true,
            side: T.DoubleSide,
            name: 'overview-' + key,
            roughness: 0.88,
          })
          if (source.userData.windowMap) {
            paint.map = source.map
            paint.emissiveMap = source.emissiveMap
            paint.emissiveIntensity = 1
            paint.emissive.copy(source.emissive)
            paint.userData.windowMap = true
          }
          paints.set(key, paint)
        }
        const paint = paints.get(key)
        const total = m.isInstancedMesh ? m.count : 1
        for (let i = 0; i < total; i++) {
          color.set(0xffffff)
          if (m.isInstancedMesh) {
            m.getMatrixAt(i, box)
            world.multiplyMatrices(m.matrixWorld, box)
            if (m.instanceColor) m.getColorAt(i, color)
          } else world.copy(m.matrixWorld)
          if (id === 'landmark' && key === 'massing' && source.name.includes('glass')) color.multiplyScalar(1.18)
          mat3.getNormalMatrix(world)
          const num = index ? index.count : position.count
          const get = (j) => (index ? index.getX(j) : j)
          for (let k = 0; k < num; k += 3) {
            const a = get(k),
              b = get(k + 1),
              c = get(k + 2)
            p.fromBufferAttribute(position, a).applyMatrix4(world)
            q.fromBufferAttribute(position, b).applyMatrix4(world)
            r.fromBufferAttribute(position, c).applyMatrix4(world)
            q.sub(p)
            r.sub(p)
            if (q.cross(r).lengthSq() < 4 * area * area) continue
            if (!sections.has(paint)) sections.set(paint, { positions: [], colors: [], normals: [], tex: [] })
            const s = sections.get(paint)
            for (const j of [a, b, c]) {
              normal.fromBufferAttribute(n, j).applyNormalMatrix(mat3)
              p.fromBufferAttribute(position, j).applyMatrix4(world)
              s.positions.push(Math.round(p.x * 40) / 40, Math.round(p.y * 1000) / 1000, Math.round(p.z * 40) / 40)
              s.normals.push(normal.x, normal.y, normal.z)
              s.colors.push(
                color.r * (rgb ? rgb.getX(j) : 1),
                color.g * (rgb ? rgb.getY(j) : 1),
                color.b * (rgb ? rgb.getZ(j) : 1)
              )
              if (paint.map) s.tex.push(uv.getX(j), uv.getY(j))
            }
          }
        }
      })
    }
    for (const [mat, s] of sections) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(s.positions, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(s.colors, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(s.normals, 3))
      if (mat.map) g.setAttribute('uv', new T.Float32BufferAttribute(s.tex, 2))
      const m = new T.Mesh(g, mat)
      m.name = id + '-' + mat.name
      m.castShadow = m.receiveShadow = true
      layer.add(m)
    }
    root.add(layer)
  }
  return root
}
