import { InstancedMesh, type Camera } from 'three'

type Batch = {
  mesh: InstancedMesh
  transforms: Float32Array
  colors?: Float32Array
  family: 'trees' | 'street'
  level: number
  middle: boolean
  reach: number
}
export type Obstacle = [number, number, number]

// Independent selectors for trunk, canopy and branch primitives share the same
// distance rule. At a tier boundary exactly one model is active for each instance.
export class Population {
  private batches: Batch[] = []
  private last: [number, number, number] = [Infinity, Infinity, Infinity]
  private mode = -1
  private changed = true
  private hasDetail = false
  register(mesh: InstancedMesh) {
    const { family, level, middle, reach } = mesh.userData.lod
    const info: Batch = {
      mesh,
      family,
      level,
      middle,
      reach,
      transforms: Float32Array.from(mesh.instanceMatrix.array),
      colors: mesh.instanceColor ? Float32Array.from(mesh.instanceColor.array) : undefined,
    }
    this.batches.push(info)
    this.changed = true
    const obstacles: Obstacle[] = []
    const bicycle = family === 'street' && mesh.name.includes('校园自行车')
    if (
      level === 0 &&
      ((family === 'trees' && info.colors && !mesh.name.includes('灌木')) ||
        (family === 'street' && mesh.name.includes('车辆')) ||
        bicycle)
    ) {
      for (let i = 0; i < info.transforms.length; i += 16) {
        if (bicycle) {
          // Follow the wheelbase along local Z without blocking the aisle
          // between racks. Only the low-detail batch registers obstacles.
          const m = info.transforms
          for (const t of [-0.5, 0, 0.5]) {
            obstacles.push([m[i + 12] + t * m[i + 8], m[i + 14] + t * m[i + 10], 0.47])
          }
          continue
        }
        obstacles.push([
          info.transforms[i + 12],
          info.transforms[i + 14],
          family === 'trees' ? 0.33 + 0.021 * info.transforms[i + 5] : 1.32,
        ])
      }
    }
    return obstacles
  }
  visibleCount() {
    return this.batches.reduce((acc, b) => ((acc[b.level] += b.mesh.visible ? b.mesh.count : 0), acc), [0, 0, 0])
  }
  update(camera: Camera, quality: number, detailVisible: boolean) {
    if (this.hasDetail !== detailVisible) {
      this.hasDetail = detailVisible
      this.changed = true
    }
    const p = camera.position
    if (
      !this.changed &&
      this.mode === quality &&
      Math.hypot(p.x - this.last[0], p.y - this.last[1], p.z - this.last[2]) <
        Math.max(8, Math.min(90, p.y * 0.16))
    )
      return false
    this.changed = false
    this.last = [p.x, p.y, p.z]
    this.mode = quality
    const near = [38, 65, 105][quality] ** 2,
      mid = [155, 278, 450][quality] ** 2
    for (const batch of this.batches) {
      const { mesh, family, level, transforms: a, colors: c, middle, reach } = batch
      const buf = mesh.instanceMatrix.array,
        colors = mesh.instanceColor?.array
      const trees = family === 'trees'
      const detail = (reach * [0.37, 0.66, 1][quality]) ** 2
      let count = 0
      for (let i = 0, n = 0; i < a.length; i += 16, n += 3) {
        const distance =
          (a[i + 12] - p.x) ** 2 + (a[i + 14] - p.z) ** 2 + (p.y - (trees ? a[i + 5] * 0.6 : 0)) ** 2
        const tier = trees
          ? this.hasDetail
            ? distance < near
              ? 2
              : middle && distance < mid
                ? 1
                : 0
            : 0
          : distance < detail
            ? 1
            : 0
        if (level !== tier || (!trees && distance > 2400 ** 2)) continue
        for (let j = 0; j < 16; j++) buf[16 * count + j] = a[i + j]
        if (c && colors) for (let j = 0; j < 3; j++) colors[3 * count + j] = c[n + j]
        count++
      }
      mesh.visible = count > 0
      mesh.count = count
      if (!count) continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, count * 16)
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) {
        mesh.instanceColor.clearUpdateRanges()
        mesh.instanceColor.addUpdateRange(0, count * 3)
        mesh.instanceColor.needsUpdate = true
      }
    }
    return true
  }
}
