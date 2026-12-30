import { Ray, Vector3 } from 'three'
import { sitePoint } from './research-plan.js'

// The walker's default level is a clearance above a stack of flat
// surfaces. A shoe, tyre or bench foot must touch the visible layer
// itself. Sample the supporting triangles once during the campus bake.
export function streetLevel(roots) {
  const grid = new Map()
  const cell = (x) => Math.floor(x / 10)
  const key = (x, z) => x + z * 4096
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3()
  for (const root of roots) {
    root.updateWorldMatrix(true, true)
    root.traverse((mesh) => {
      if (
        !mesh.isMesh ||
        mesh.isInstancedMesh ||
        !/ · (asphalt|paving|pavers|pave|stone|concrete|lobbyFinish|lawn|grass|garden|soil|solid|turf)$/.test(
          mesh.name
        )
      )
        return
      const {
        index,
        attributes: { position },
      } = mesh.geometry
      const turf = / · (grass|lawn|turf)$/.test(mesh.name)
      const bed = / · (garden|soil)$/.test(mesh.name)
      const read = (v, i) =>
        v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(mesh.matrixWorld)
      for (let i = 0; i < (index?.count ?? position.count); i += 3) {
        read(a, i)
        if (a.y > 5.2 || a.y < -2) continue
        read(b, i + 1)
        read(c, i + 2)
        // Flat base turf is the fallback. Omit the city-wide triangles.
        if (a.y === 0 && b.y === 0 && c.y === 0) continue
        if ((b.z - a.z) * (c.x - a.x) <= (b.x - a.x) * (c.z - a.z)) continue
        // Grass can be banked. The garden material is also used for
        // shrubs, so only the level soil below their crowns is relevant.
        const soil = turf || (bed && a.y === b.y && a.y === c.y)
        const face = [a.clone(), b.clone(), c.clone(), soil]
        const right = cell(Math.max(a.x, b.x, c.x)),
          bottom = cell(Math.max(a.z, b.z, c.z))
        for (let z = cell(Math.min(a.z, b.z, c.z)); z <= bottom; z++) {
          for (let x = cell(Math.min(a.x, b.x, c.x)); x <= right; x++) {
            const id = key(x, z)
            if (!grid.has(id)) grid.set(id, [])
            grid.get(id).push(face)
          }
        }
      }
    })
  }
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0)),
    hit = new Vector3()
  function support(x, z, level) {
    ray.origin.set(x, level + 0.085, z)
    let floor = -Infinity
    for (const [a, b, c] of grid.get(key(cell(x), cell(z))) ?? []) {
      if (ray.intersectTriangle(a, b, c, true, hit) && hit.y > floor && hit.y > level - 0.23) floor = hit.y
    }
    return floor === -Infinity ? (Math.abs(level) < 0.14 ? 0 : level) : floor
  }
  // A single placement is reused for both viewing distances. A small
  // joint in the paving can fall between the two feet of a fixture.
  const settle = (records, contacts, origin = 0, limit = Infinity) =>
    records.flatMap(([x, z, yaw, y, k = 1]) => {
      const levels = contacts.map(([u, v]) => support(...sitePoint({ x, z, yaw }, u * k, v * k), y))
      const low = Math.min(...levels)
      // Omit a rigid figure straddling a kerb or a riser.
      if (Math.max(...levels) - low > limit) return []
      return [[x, z, yaw, low + origin * k, k]]
    })
  // Preserve the explicit levels of sunken banks and tall terraces.
  // Other trees may occupy a well, a raised bed or a sloping lawn.
  function onSoil(tree, datum = 0) {
    const [x, z, , , , , base = 0] = tree
    if (base < 0) return tree
    ray.origin.set(x, base ? base + 0.02 : 0.6, z)
    let y = base || datum
    for (const [a, b, c, soil] of grid.get(key(cell(x), cell(z))) ?? []) {
      if (soil && ray.intersectTriangle(a, b, c, true, hit)) y = Math.max(y, hit.y)
    }
    if (y === base) return tree
    const placed = [...tree]
    placed[6] = y
    return placed
  }
  return { settle, onSoil }
}
