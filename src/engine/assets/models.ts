import * as T from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'meshoptimizer/decoder'
import { asset } from '../../content/catalog'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
export type Surface = T.MeshStandardMaterial | T.MeshBasicMaterial | T.MeshLambertMaterial
export type LoadedModel = {
  root: T.Group
  node: T.Object3D
  materials: Map<string, Surface[]>
  cameras: T.Camera[]
  dispose: () => void
}
export function disposeTree(root: T.Object3D) {
  const textures = new Set<T.Texture>(),
    geometries = new Set<T.BufferGeometry>(),
    mats = new Set<T.Material>()
  root.traverse((node) => {
    if (node instanceof T.InstancedMesh) node.dispose()
    if (!(node instanceof T.Mesh || node instanceof T.Line || node instanceof T.Points)) return
    geometries.add(node.geometry)
    if (node.customDepthMaterial) mats.add(node.customDepthMaterial)
    for (const m of Array.isArray(node.material) ? node.material : [node.material]) mats.add(m)
  })
  for (const m of mats) {
    for (const val of Object.values(m)) if (val instanceof T.Texture) textures.add(val)
    m.dispose()
  }
  for (const texture of textures) {
    texture.dispose()
    texture.image?.close?.()
  }
  for (const g of geometries) g.dispose()
  root.removeFromParent()
}
function reviveMaterial(material: Surface) {
  const data = material.userData
  if (data.radiance) material.color.fromArray(data.radiance)
  if (data.depthWrite !== undefined) material.depthWrite = !!data.depthWrite
  if (material.map) material.map.anisotropy = 4
  if (material instanceof T.MeshStandardMaterial && data.bump && material.map) {
    material.bumpMap = material.map
    material.bumpScale = data.bump
  }
  if (!data.lambert) return material
  const lambert = new T.MeshLambertMaterial({
    name: material.name,
    vertexColors: material.vertexColors,
    map: material.map,
    side: material.side,
    alphaTest: material.alphaTest,
    color: material.color,
  })
  lambert.userData = data
  if (lambert.map) {
    lambert.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')
      )
    }
    lambert.customProgramCacheKey = () => 'foliage'
  }
  material.dispose()
  return lambert
}
function revive(gltf: GLTF, id: string): LoadedModel {
  const { scene: root, cameras } = gltf
  const node = root.children.find((o) => o.userData.id === id)
  if (!node || node.userData.scheme !== 1) throw Error('模型清单与文件不匹配 ' + id)
  // The renderer's default shadow-depth material is shared between scenes. Keep
  // its map uniforms within the owning GLB so a disposed ImageBitmap can never
  // be reused when switching from a room to the campus (particularly after resize).
  const depthByMaterial = new Map<Surface, T.MeshDepthMaterial>()
  const seen = new Map<Surface, Surface>(),
    materials = new Map<string, Surface[]>()
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      const original = o.material as Surface
      if (!seen.has(original)) {
        const mat = reviveMaterial(original)
        seen.set(original, mat)
        const key = String(mat.userData.slot || mat.name)
        const list = materials.get(key) ?? []
        list.push(mat)
        materials.set(key, list)
      }
      o.material = seen.get(original)!
      o.castShadow = !!o.userData.cast
      o.receiveShadow = !o.material.isMeshBasicMaterial
      if (o.castShadow) {
        let depth = depthByMaterial.get(original)
        if (!depth) {
          depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
          depthByMaterial.set(original, depth)
        }
        o.customDepthMaterial = depth
      }
      if (o instanceof T.InstancedMesh) o.computeBoundingSphere()
      else o.geometry.computeBoundingSphere()
    }
  })
  root.updateMatrixWorld(true)
  // No skeletal animation in these assets. Don't traverse matrix hierarchies each frame.
  root.traverse((o) => {
    o.matrixAutoUpdate = false
  })
  return {
    root,
    node,
    cameras,
    materials,
    dispose() {
      disposeTree(root)
    },
  }
}
export async function fetchModel(
  category: 'campus' | 'rooms',
  id: string,
  signal: AbortSignal
): Promise<LoadedModel> {
  const response = await fetch(asset('models/' + category + '/' + id + '.glb'), { signal })
  if (!response.ok) throw Error('无法载入模型 ' + id + ' · ' + response.status)
  const bytes = await response.arrayBuffer()
  signal.throwIfAborted()
  if (new DataView(bytes).getUint32(0, true) !== 0x46546c67) throw Error('模型文件格式异常 ' + id)
  const model = await loader.parseAsync(bytes, '')
  try {
    signal.throwIfAborted()
    return revive(model, id)
  } catch (e) {
    disposeTree(model.scene)
    throw e
  }
}
