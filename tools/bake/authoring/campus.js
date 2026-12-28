import { overview } from '../overview.js'
import { heritage } from './heritage.js'
import { landmarks } from './landmarks.js'
import { nearby } from './neighbors.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { raisedBasins, basinLevel } from './classroom-plan.js'

import { streetLife } from './street.js'

import { makeLibrary } from './library.js'
import { ribbon } from './faculty-plan.js'
import { terraceFloor, inletFloor, bridgePassage, lakeLink, lowerRim } from './plaza-plan.js'
import { librarySite, libraryBase } from './library-plan.js'
import { atlas, makeSurfaceMats, facade } from './fabric.js'
import { dryOpenings, gateOne } from './layout.js'
import { campusOutline } from './campus-limit.js'
import { siteTrees, barriers, poolWater } from './enclosure-plan.js'
import { walkEdges } from './collision.js'
import { returnStair } from './first-plan.js'
import { deckAccess } from './service-plan.js'
import { makeBarriers } from './barriers.js'
import { makeBridges } from './bridges.js'

import { makeInstitutes, makeLiving, makeContext } from './blocks.js'
import { makeSports } from './sports.js'
import { makeGrove } from './trees.js'
import { makeCommons, makeTerrain, shadeGround } from './terrain.js'
import { Build, spaced } from './geometry.js'

function siteBoundary() {
  const line = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.9,
    toneMapped: false,
    depthWrite: false,
  })
  line.userData.noShadow = true
  line.name = '校区边界参考线'
  const g = new Build({ line })
  const pts = campusOutline.slice(0, -1)
  g.strip('line', pts, 4.2, 0.38, 0x164e59, true)
  spaced(
    campusOutline,
    14.6,
    ([x, z], a) =>
      g.frame(x, z, a, () => {
        g.face(
          'line',
          [
            [-1.09, 0.41, 4.7],
            [1.09, 0.41, 4.7],
            [1.09, 0.41, -4.7],
            [-1.09, 0.41, -4.7],
          ],
          0xf4f6b8
        )
      }),
    5
  )
  const result = g.finish('校区范围示意')
  result.userData.role = 'boundary'
  return result
}

import { materials } from './materials.js'
export function campus() {
  const mats = materials()
  makeSurfaceMats(mats)

  for (const [i, name] of [
    'cityBays',
    'brickBays',
    'paleBalcony',
    'brickDorm',
    'stoneBays',
    'shops',
    'cityLight',
    'phaseWindow',
  ].entries())
    facade(mats, name, i)

  const ground = makeTerrain(mats)
  // One water mesh, including the three shallow teaching courtyards.
  // Local XY becomes world X,-Z when the water is laid flat.
  const lakeLevel = -1.22
  const courtShapes = raisedBasins.map((ring) => new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z))))
  // Both library flights and the track aisle reach below lake level. Cut the reflection
  // to the same outlines as the stone paving and the grass.
  const lake = new T.Shape(
    [
      [-2575, -2525],
      [2575, -2525],
      [2575, 2525],
      [-2575, 2525],
    ].map(([x, y]) => new T.Vector2(x, y))
  )
  for (const opening of dryOpenings) lake.holes.push(new T.Path(opening.map(([x, z]) => new T.Vector2(x, -z))))
  const water = new T.Mesh(
    mergeGeometries([
      new T.ShapeGeometry(lake),
      new T.ShapeGeometry(courtShapes).translate(0, 0, basinLevel - lakeLevel),
    ]),
    new T.MeshStandardMaterial({ color: 0x276d7d, roughness: 0.24 })
  )
  water.name = '湖面'
  water.userData.role = 'water'
  water.userData.basins = {
    level: basinLevel,
    regions: raisedBasins.map((ring) => {
      const { min, max } = new T.Box2().setFromPoints(ring.map(([x, z]) => new T.Vector2(x, z)))
      return [min.x, min.y, max.x, max.y]
    }),
  }
  water.position.y = lakeLevel
  water.rotation.x = -Math.PI / 2

  const bridges = makeBridges(mats)
  const plaza = makeCommons(mats)
  plaza.add(landmarks(mats), heritage(mats))

  const library = makeLibrary(mats)
  library.rotation.y = librarySite.yaw
  library.position.set(librarySite.x, libraryBase, librarySite.z)

  const institutes = makeInstitutes(mats),
    living = makeLiving(mats)
  const sports = makeSports(mats)

  const city = makeContext(mats, atlas.town),
    extra = makeContext(mats, atlas.assumed, true)
  city.add(nearby(mats))

  const forest = makeGrove(siteTrees)

  // Use one snapshot for the exported walk grid and for the placement
  // of people. A projecting sill is often absent from the roof outline.
  const collision = [library, institutes, living, sports, plaza]
  const edges = walkEdges(collision)
  const enclosures = makeBarriers(mats)
  // Fences already use continuous centre lines. Their low entrances
  // also contribute steps and cheek guards, independently of walkEdges.
  const approaches = [...collision, enclosures]
  const { buildings, bridges: bridgeData, town, assumed } = atlas
  const layout = {
    buildings,
    water: [...atlas.water, [poolWater]],
    walkways: [bridgePassage],
    bridges: bridgeData,
    town,
    assumed,
    boundary: campusOutline,
    barriers: barriers.map((b) => b.points),
    guards: approaches.flatMap((m) => m.guards ?? []),
    gateBlocks: [...institutes.gateBlocks, ...enclosures.gateBlocks, ...living.gateBlocks, ...plaza.gateBlocks],
    landings: approaches.flatMap((m) => m.landings ?? []),
    // The boarding platform is above the narrow waterside walk.
    deck: [
      ...atlas.surfaces.deck,
      [deckAccess],
      [returnStair],
      [inletFloor],
      [terraceFloor],
      [lowerRim],
      [ribbon(lakeLink, 2.52)],
    ],
    treads: approaches.flatMap((m) => m.treads ?? []),
  }
  const life = streetLife({ mats, layout, edges, forest }),
    lights = life.lamps,
    props = life.root

  const pools = [...lights]
  for (let [x, z, r, n] of [
    [92, -52, 28, 15],
    [154, -112, 13, 8],
    [-126, 741, 53.5, 27],
    [322, -288, 14, 6],
    [gateOne.x, gateOne.z, 16.9, 6],
  ]) {
    for (let j = 0; j < n; j++) {
      const a = (j * Math.PI * 2) / n
      pools.push([x + r * Math.sin(a), z + r * Math.cos(a), 1])
    }
  }
  pools.push([35, -3], [22, -31], [10, -43], [-4, -56], [-40, -63], [-58, 15], [-41, 23], [19, 60])

  const boundary = siteBoundary()
  const crowns = new T.Group(),
    detail = new T.Group()
  for (const mesh of [...forest.children]) {
    ;(mesh.userData.lod.level === 0 ? crowns : detail).add(mesh)
  }
  const stripes = ground.getObjectByName('城区路面标线')
  ground.remove(stripes)
  const parts = {
    land: [ground, water, boundary, enclosures],
    markings: [stripes],
    landmark: [library],
    bridges: [bridges],
    plaza: [plaza],
    academics: [institutes],
    housing: [living],
    sports: [sports],
    district: [city],
    blocks: [extra],
    foliage: [crowns],
    canopy: [detail],
    street: [props],
  }
  parts.overview = [overview(parts)]
  return {
    mats,
    life,
    shadow: shadeGround(pools),
    layout,
    parts,
    edges,
  }
}
