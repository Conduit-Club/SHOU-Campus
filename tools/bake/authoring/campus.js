import { suDoors, atSuyou } from './suyou-plan.js'
import { avenueSelections } from './heritage.js'
import { overview } from '../overview.js'
import { landmarks } from './landmarks.js'
import { nearby } from './neighbors.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { raisedBasins, basinLevel, inCourt, archDoor, lobbyAxis } from './classroom-plan.js'

import { westBuildings, labMoon, westApproach, inTraining } from './west-plan.js'
import { atStation, stationDoors, weatherHedge } from './weather-plan.js'
import { rockPool, poolSurface, mingPlaces } from './ming-plan.js'
import { sitePoint } from './research-plan.js'
import { streetLife } from './street.js'

import { makeLibrary } from './library.js'
import { dryYard } from './aquaculture-a-levels.js'
import { canopyLamps, stairAxis, northWall } from './aquaculture-a-plan.js'
import { archEast } from './aquaculture-plan.js'
import { ribbon, porches } from './faculty-plan.js'
import { atEngineering } from './engineering-plan.js'
import { terraceFloor, inletFloor, bridgePassage, lakeLink, linkWidth, lowerRim } from './plaza-plan.js'
import { librarySite, libraryBase } from './library-plan.js'
import { atlas, makeSurfaceMats, facade } from './fabric.js'
import { dryOpenings, gateOne } from './layout.js'
import { campusOutline } from './campus-limit.js'
import { barriers, poolWater } from './enclosure-plan.js'
import { walkEdges } from './collision.js'
import { returnStair } from './first-plan.js'
import { deckAccess, deckPassages } from './vessel-plan.js'
import { makeBarriers } from './barriers.js'
import { makeBridges } from './bridges.js'

import { makeInstitutes, makeLiving, makeContext } from './blocks.js'
import { makeSports } from './sports.js'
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
  // Share a single reflection pass between the lakes and the shallow pools.
  // Local XY becomes world X,-Z when the water is laid flat.
  const lakeLevel = -1.22
  const mirrorPools = [
    ...raisedBasins.map((ring) => ({ ring, level: basinLevel, near: 18, far: 49 })),
    // The rock garden sits only a few metres from the main water.
    { ring: rockPool, level: poolSurface, near: 3.5, far: 9.5 },
  ]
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
  for (const opening of [...dryOpenings, dryYard])
    lake.holes.push(new T.Path(opening.map(([x, z]) => new T.Vector2(x, -z))))
  const water = new T.Mesh(
    mergeGeometries([
      new T.ShapeGeometry(lake),
      ...mirrorPools.map(({ ring, level }) => {
        const shape = new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z)))
        return new T.ShapeGeometry(shape).translate(0, 0, level - lakeLevel)
      }),
    ]),
    new T.MeshStandardMaterial({ color: 0x276d7d, roughness: 0.24 })
  )
  water.name = '湖面'
  water.userData.role = 'water'
  water.userData.basins = {
    regions: mirrorPools.map(({ ring, level, near, far }) => {
      const { min, max } = new T.Box2().setFromPoints(ring.map(([x, z]) => new T.Vector2(x, z)))
      return [min.x, min.y, max.x, max.y, level, near, far]
    }),
  }
  water.position.y = lakeLevel
  water.rotation.x = -Math.PI / 2

  const bridges = makeBridges(mats)
  const plaza = makeCommons(mats)
  const precincts = landmarks(mats)
  plaza.add(precincts)

  const library = makeLibrary(mats)
  library.rotation.y = librarySite.yaw
  library.position.set(librarySite.x, libraryBase, librarySite.z)

  const institutes = makeInstitutes(mats),
    living = makeLiving(mats)
  const sports = makeSports(mats)

  const city = makeContext(mats, atlas.town),
    extra = makeContext(mats, atlas.assumed, true)
  city.add(nearby(mats))

  // Use one snapshot for the exported walk grid and for the placement
  // of people. A projecting sill is often absent from the roof outline.
  const collision = [library, institutes, living, sports, plaza]
  const edges = walkEdges(collision)
  const enclosures = makeBarriers(mats)
  // Fences already use continuous centre lines. Their low entrances
  // also contribute steps and cheek guards, independently of walkEdges.
  const approaches = [...collision, precincts, enclosures, bridges]
  const { buildings, bridges: bridgeData, town, assumed } = atlas
  const layout = {
    buildings,
    water: [...atlas.water, [poolWater], [rockPool]],
    weatherField: weatherHedge.slice(1, -1),
    mingPlaces,
    avenueSelections: avenueSelections(),
    walkways: [bridgePassage, ...deckPassages()],
    bridges: bridgeData,
    town,
    assumed,
    boundary: campusOutline,
    barriers: barriers.map((b) => b.points),
    guards: approaches.flatMap((m) => m.guards ?? []),
    gateBlocks: approaches.flatMap((m) => m.gateBlocks ?? []),
    landings: approaches.flatMap((m) => m.landings ?? []),
    // The boarding platform is above the narrow waterside walk.
    deck: [
      ...atlas.surfaces.deck,
      [deckAccess],
      [returnStair],
      [inletFloor],
      [terraceFloor],
      [lowerRim],
      [ribbon(lakeLink, linkWidth)],
    ],
    treads: approaches.flatMap((m) => m.treads ?? []),
  }
  const life = streetLife({ mats, layout, edges, paving: [ground, bridges, ...collision, enclosures] }),
    forest = life.forest,
    lights = life.lamps,
    props = life.root

  const pools = lights.map(([x, z]) => [x, z])
  for (const { frame, depth } of suDoors) pools.push([...atSuyou(frame, 0, depth - 0.17), 3.33, 0.71])
  // The door canopies cast light onto the adjoining paving. There
  // is no lamp post, so keep these points out of the halo batch.
  for (const s of [-1, 1]) {
    for (const [u, v] of [
      [15.847, lobbyAxis],
      [archDoor, -14.714],
      [70.76, -0.194],
      [56.059, -0.316],
      [8.624, -25.991],
    ]) {
      pools.push(inCourt(s * u, v))
    }
  }
  pools.push(inCourt(-79.694, 25.28))
  for (const id of [20, 32, 33, 35, 42, 43])
    for (const e of porches.get(id)) {
      const wide = e.w > 5
      pools.push([...sitePoint(e, 0, e.depth + 0.03), wide ? 6.21 : 3.51, wide ? 0.9 : 0.68])
    }
  pools.push(
    [stairAxis, northWall - 1.05, 4.07, 0.83],
    [-174.136, -171.487, 4.19, 0.77],
    [-174.35, -182.121, 4.7, 0.61]
  )
  for (const [x, z] of canopyLamps) pools.push([x, z, 3.111, 0.59])
  for (const door of stationDoors) pools.push([...atStation(...sitePoint(door, 0, 1.337)), 2.75, 0.563])
  pools.push([...sitePoint(archEast, 0, 2.348), 6.24, 0.94])
  for (const v of [17.95, 23.79, 29.63])
    for (const u of [0.84, 6.14]) pools.push([...atEngineering(u, v), 4.45, 0.69])
  for (const [u, v, r] of [
    [60.7, -30.43, 5.81],
    [62.6, -9.71, 2.84],
    [62.6, -50.63, 2.84],
    [47.9, -30.43, 3.28],
    [61.95, 34.25, 3.26],
    [105.7, 41.42, 2.84],
    [-43.08, -21.03, 2.96],
    [-8.14, 34.57, 3.38],
    [-34.4, 49.71, 2.64],
    [-23.24, 49.71, 2.64],
  ])
    pools.push([...inTraining(u, v), r, 0.64])
  const lab = westBuildings.get(56).door
  for (const u of [-6.89, 0, 6.89]) pools.push(sitePoint(lab, u, 5.24))
  // A single downlight in the C gateway. Keep the lawn outside the screen dark.
  pools.push([...sitePoint(labMoon, 0, 1.41), 3.02, 0.6])
  const [, , doorX, doorZ] = westApproach(westBuildings.get(21))
  pools.push([doorX, doorZ - 1.89, 5.16, 0.83])
  for (let [x, z, r, n] of [
    [92, -52, 28, 15],
    [154, -112, 13, 8],
    [-126, 741, 53.5, 27],
    [322, -288, 14, 6],
    [gateOne.x, gateOne.z, 16.9, 6],
  ]) {
    for (let j = 0; j < n; j++) {
      const a = (j * Math.PI * 2) / n
      pools.push([x + r * Math.sin(a), z + r * Math.cos(a)])
    }
  }
  pools.push([35, -3], [22, -31], [10, -43], [-4, -56], [-40, -63], [-58, 15], [-41, 23])
  // Light the stair and gallery from the ceiling, without a halo in
  // the lawn between the two free-standing beds.
  pools.push([1.937, 49.91, 4.24, 0.863], [1.53, 43.27, 3.271, 0.483], [1.53, 56.55, 3.271, 0.483])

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
