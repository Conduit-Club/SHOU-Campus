import * as T from 'three'

// Bake chest-height wall intersections once; bridges and curved openings remain usable
// even while the nearby render tiles are waiting to load.
export function walkEdges(objects) {
  const lines = []
  function segment(x, z, u, v) {
    if ((x - u) ** 2 + (z - v) ** 2 > 1e-8) lines.push(x, 0, z, u, 0, v)
  }
  function scan(root) {
    root.updateMatrixWorld(true)
    const t = new T.Matrix4(),
      v = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
    root.traverse((obj) => {
      if (!obj.isMesh) return
      // The upper flag steps straddle the fixed cut. The pole has a
      // footprint and the two faces are already registered as treads.
      if (obj.name === '图文广场 · 国旗台 · stone') return
      // The stair sides have explicit guards. Each annular tread is a
      // landing, so its riser must not produce a wall across the flight.
      if (obj.name === '东看台 · 弧形楼梯 · stone') return
      // The lower court drops by 1.40 m, so its vaulted canopy
      // crosses the world cut. Each upright already has a gateBlock.
      if (obj.name.startsWith('水产与生命学院 · 自行车棚 · ')) return
      const geom = obj.geometry
      if (!geom.boundingBox) geom.computeBoundingBox()
      const pos = geom.attributes.position,
        idx = geom.index?.array,
        bb = geom.boundingBox
      const n = obj.isInstancedMesh ? obj.count : 1
      for (let j = 0; j < n; j++) {
        if (obj.stepInstances?.has(j)) continue
        if (obj.isInstancedMesh) {
          obj.getMatrixAt(j, t)
          t.premultiply(obj.matrixWorld)
        } else t.copy(obj.matrixWorld)
        const y = t.elements[13],
          sy = t.elements[5],
          cut = 1.37
        if (y + sy * bb.min.y > cut || y + sy * bb.max.y < cut) continue
        for (let i = 0; i < (idx?.length || pos.count); i += 3) {
          for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx[i + k] : i + k).applyMatrix4(t)
          let x = null,
            z = 0
          for (let k = 0; k < 3; k++) {
            const A = v[k],
              B = v[(k + 1) % 3]
            if (A.y > cut === B.y > cut) continue
            const f = (cut - A.y) / (B.y - A.y),
              X = A.x + f * (B.x - A.x),
              Z = A.z + f * (B.z - A.z)
            if (x === null) {
              x = X
              z = Z
            } else {
              segment(x, z, X, Z)
              break
            }
          }
        }
      }
    })
  }

  for (const obj of objects) scan(obj)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(lines, 3))
  const wire = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x146875 }))
  wire.name = '步行碰撞 · 墙体截线'
  return wire
}
