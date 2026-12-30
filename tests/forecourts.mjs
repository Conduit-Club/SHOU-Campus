import { atEngineering, engineeringFlags, endWalks } from '../tools/bake/authoring/engineering-plan.js'
import { checkMing } from './ming.mjs'
import { checkChaohaiPlanting, checkAvenue, avenueRoutes, aisleRoutes } from './avenue.mjs'
import { checkTenth } from './tenth.mjs'
import { checkResidenceBays, bayWalks } from './residence-bays.mjs'
import { checkSouthCourts, yardRoutes } from './south-yards.mjs'
import { checkServiceRooms, roomRoutes } from './service-rooms.mjs'
import { checkPavingJoints } from './paving-joints.mjs'
import { checkInnerGrounds, innerRoutes } from './living-courts.mjs'
import { checkBay, bayRoutes } from './ming-bay.mjs'
import { checkSuyou, suyouRoutes } from './suyou.mjs'
import { checkPublicLab, labRoutes } from './public-lab.mjs'
import { checkPractice, practiceRoutes } from './practice.mjs'
import { checkWeather } from './weather.mjs'
import { checkLabPaths, checkShore, waterPaths } from './aquaculture.mjs'
import { checkCanteen, serviceRoutes } from './dining.mjs'
import { checkHumanities, libraryApproaches } from './humanities.mjs'
import { checkLecture, lecturePaths } from './lectures.mjs'
import { checkOffice, officePaths } from './administration.mjs'
import { checkOcean, sciencePaths } from './ocean.mjs'
import {
  informationStairs,
  informationRoutes,
  checkGarage,
  aquaticPaths,
  checkLaboratoryGrade,
} from './laboratories.mjs'
import assert from 'node:assert/strict'
import { checkNewCourts } from './phase-four.mjs'
import { shopEntrances, streetPaths } from './shopfronts.mjs'
import { collectionSites } from '../tools/bake/authoring/collection-points.js'
import { atTraining } from '../tools/bake/authoring/training-plan.js'
import {
  graduateRoutes,
  trainingSteps,
  trainingCircuit,
  twelveCircuit,
  fourteenCircuit,
  fourteenDescent,
  apartmentDoor,
  apartmentSteps,
  residenceCircuit,
  residenceRamps,
} from './housing.mjs'
import { eastWalk, westBend, bustWalk, gardenApproach } from '../tools/bake/authoring/food-plan.js'
import { checkRoots } from './planting.mjs'
import { Matrix4, Quaternion, Ray, Vector3 } from 'three'
import {
  atNorth,
  atBend,
  bendDrive,
  southRow,
  southLoop,
  atSouth,
  southFence,
  southCut,
  sixthReturn,
  southJunction,
  southAt,
  southBays,
} from '../tools/bake/authoring/track-bend-plan.js'
import {
  atMotto,
  courtLevel,
  lookoutLevel,
  flight,
  stairLength,
  lookoutStairs,
  stairPoint,
} from '../tools/bake/authoring/motto-plan.js'
import { inGym } from '../tools/bake/authoring/gym-plan.js'
import { atCentre, grovePath } from '../tools/bake/authoring/activity-plan.js'
import { atSixth, canalHedge, standHedge } from '../tools/bake/authoring/sixth-court-plan.js'
import { onStair } from '../tools/bake/authoring/stand-east-plan.js'
import {
  atFlag,
  inlet,
  dedication,
  toBridge,
  plazaArc,
  lakeLink,
  linkWidth,
} from '../tools/bake/authoring/plaza-plan.js'
import { moonWalk, lifeCourt } from '../tools/bake/authoring/west-plan.js'
import { atPond, pondPoint } from '../tools/bake/authoring/first-plan.js'
import { inCourt, basins } from '../tools/bake/authoring/classroom-plan.js'
import {
  atlas,
  athletics,
  stands,
  crossings,
  onCrossing,
  gateOne,
  atSixthGate,
  fromJunction,
  sideGates,
  shangyuanZebra,
  ganlanWalks,
  theatreSite,
  theatreDoors,
} from '../tools/bake/authoring/layout.js'
import { marineFlags, atCorner } from '../tools/bake/authoring/marine-plan.js'
import { sitePoint, atOcean, atInformation, atBiology } from '../tools/bake/authoring/research-plan.js'
import { courtNineWells, tennisWells, treeWells } from '../tools/bake/authoring/verges.js'
import { trackBays } from '../tools/bake/authoring/parking.js'
import {
  westWells,
  raisedWells,
  westTrackTrees,
  boatPath,
  trackTurn,
} from '../tools/bake/authoring/west-track-plan.js'
import { siteTrees } from '../tools/bake/authoring/enclosure-plan.js'
import { bridgeProfiles } from '../src/engine/navigation/bridges.js'
import { campusOutline } from '../tools/bake/authoring/campus-limit.js'
import { timberRun, timberDeck, atBridge, basin, meadow, jettyLevel } from '../tools/bake/authoring/quay-plan.js'
import { atShuihua, officeWalk } from '../tools/bake/authoring/north-courts.js'
import { arc, TAU, offset, spaced, inside, mix2 } from '../tools/bake/authoring/geometry.js'
import { yuanSlopes } from '../tools/bake/authoring/yuan-plan.js'
import {
  fromFifth,
  fromWest,
  toArch,
  toBridge as toLanding,
  northBanks,
  northField,
} from '../tools/bake/authoring/jing-lawn-plan.js'
import { atFirst } from '../tools/bake/authoring/first-dining-plan.js'
import { onBanyue, atJing } from '../tools/bake/authoring/jing-plan.js'
import { parkHut } from '../tools/bake/authoring/service-plan.js'
import {
  bankHeight,
  fan,
  ford,
  jetties,
  roundWalk,
  seatWells,
  parkTrees,
  pondDistance,
} from '../tools/bake/authoring/park-plan.js'

const softGround = /^(?:uncovered|grass|garden|lawn|turf)$/

// The walker accepts lawns as well as paving. Check the visible material
// along each arrival separately. A plaza under an encroaching bed is a gap.
function floorProbe(nodes, paintOnly = false, includeBase = false) {
  const grid = new Map()
  const tile = (a) => Math.floor(a / 8)
  const key = (x, z) => x * 4096 + z
  for (const node of nodes) {
    const material = node.getName().split(' · ').at(-1)
    if (
      paintOnly
        ? material !== 'paint'
        : !/^(?:solid|paving|pavers|pave|asphalt|concrete|stone|lobbyFinish|grass|garden|lawn|turf)$/.test(
            material
          ) &&
          !(
            material === 'soil' &&
            (includeBase || / · (环湖步道|水湾栈道|北岸草坡|两岸与学海路) · /.test(node.getName()))
          )
    )
      continue
    if (node.getExtension('EXT_mesh_gpu_instancing')) continue
    const maximum =
      node.getName() === '第一餐厅 · pavers'
        ? 4.69
        : /^(东看台 · 弧形楼梯|东体育场 · 东看台|校训墙 · 临湖平台与两侧梯道|元月桥) · (stone|pave|paving|solid|concrete)$/.test(
              node.getName()
            )
          ? 4.46
          : node.getName().startsWith('第一教学楼 · 露台与塔楼 · ')
            ? 1.706
            : node.getName().includes('国旗台')
              ? 1.6
              : 1.36
    const foodYard = /^食品学院 A 楼 · 镜湖北岸 · (paving|turf|stone)$/.test(node.getName())
    const waterfront = /^明湖 · (气象观测场栈台|圆台与叠石浅池|沿岸景石|林间座椅) · /.test(node.getName())
    const shore = /^水产与生命学院 [AB] 楼 · 镜湖北岸 · (paving|pavers|concrete|stone)$/.test(node.getName())
    const minimum =
      /^(第10小区 · 北侧下沉口|第15小区 · 下沉楼梯|海洋信息工程大楼 · 车库坡道|文科大楼 · 车库坡道|海洋科技大楼 · 弯坡|行政楼 · 车库弯道) · /.test(
        node.getName()
      )
        ? -3.5
        : shore ||
            waterfront ||
            material === 'asphalt' ||
            node.getName().startsWith('道路与街坊 · ') ||
            (includeBase && node.getName().startsWith('滩地与草坪 · '))
          ? -1.675
          : includeBase || foodYard || /^(海洋科技大楼|第三餐厅) · /.test(node.getName())
            ? -1
            : / · (下沉楼梯|东端下沉道|看台下沉通道|临水台阶|错层花坛|湖岸木栈道|环湖步道|水湾栈道|弯桥与观景台|缓坡驳岸|北岸草坡|两岸与学海路) · /.test(
                  node.getName()
                )
              ? -3.5
              : node.getName().startsWith('半月桥 · ')
                ? -0.52
                : 0.02
    const graded =
      node.getName() === '第10小区 · 北侧下沉口 · concrete' ||
      shore ||
      waterfront ||
      foodYard ||
      /^(?:公共实验室|苏友楼) · (?:.* · )?paving$/.test(node.getName()) ||
      /^(?:滩地与草坪|道路与街坊) · |^第1[78]小区 · (宿管楼|院内配套) · paving$/.test(node.getName()) ||
      /^(?:第\d+小区|研究生交流与培训中心) · paving$/.test(node.getName()) ||
      / · 西区 56 · (paving|pavers|stone)$/.test(node.getName()) ||
      node.getName().startsWith('镜湖 · 北岸草坡 · ') ||
      /^第[三四]教学楼 · 庭院 · paving$|^三教与四教 · 林荫道与水池 · garden$/.test(node.getName()) ||
      node.getName() === '第一教学楼 · 圆厅 · paving' ||
      node.getName() === '第二教学楼 · 中庭与采光廊 · paving' ||
      /^行政楼 · (车库弯道 · concrete|内院 · paving)$/.test(node.getName()) ||
      /^(海洋信息工程大楼|水生生物科研楼|文科大楼|海洋科技大楼|第三餐厅) · (车库坡道 · concrete|弯坡 · concrete|paving)$/.test(
        node.getName()
      ) ||
      / · 分类投放点 · |第16小区 · 东端下沉道|水华路站 · 路口与中央站台|水上活动中心 · (弯桥与观景台|缓坡驳岸)|南部示范园 · 环湖步道|海绵城市示范园 · (阳光草坪|水湾栈道|北岸草坡)|图文信息中心广场 · 铺地|图文信息中心 · 北门侧坡|图文西平台 · 上行台阶和侧坡|图文广场 · (湖岸木栈道|错层花坛)|桥 · (asphalt|paving)$|朝海桥[东西]幅 · paving$|半月桥 · (南岸小广场|solid)|元月桥 · (两岸与学海路|pave|concrete)|明湖 · 圆台|海洋生物资源与管理学院 · 镜湖北岸/.test(
        node.getName()
      )
    const matrix = new Matrix4().fromArray(node.getWorldMatrix())
    for (const prim of node.getMesh().listPrimitives()) {
      const pos = prim.getAttribute('POSITION')
      const indices = prim.getIndices()?.getArray()
      const vertex = (i) => new Vector3(...pos.getElement(indices?.[i] ?? i, [])).applyMatrix4(matrix)
      for (let j = 0; j < (indices?.length ?? pos.getCount()); j += 3) {
        const a = vertex(j)
        if (a.y < minimum || a.y > maximum) continue
        const b = vertex(j + 1),
          c = vertex(j + 2)
        if (!graded && (Math.abs(b.y - a.y) > 0.001 || Math.abs(c.y - a.y) > 0.001)) {
          // Keep the vertical faces of plinths for the low side rays.
          if (!includeBase || (material !== 'stone' && material !== 'solid')) continue
          if (Math.abs((b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z)) > 1e-6) continue
        }
        const face = { a, b, c, material }
        const right = tile(Math.max(a.x, b.x, c.x))
        const end = tile(Math.max(a.z, b.z, c.z))
        for (let x = tile(Math.min(a.x, b.x, c.x)); x <= right; x++)
          for (let z = tile(Math.min(a.z, b.z, c.z)); z <= end; z++) {
            const index = key(x, z)
            if (!grid.has(index)) grid.set(index, [])
            grid.get(index).push(face)
          }
      }
    }
  }
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0)),
    hit = new Vector3()
  function floor(x, z, ceiling = 1.64) {
    ray.origin.set(x, ceiling, z)
    let height = -Infinity,
      surface = 'uncovered'
    for (const { a, b, c, material } of grid.get(key(tile(x), tile(z))) ?? [])
      if (Math.max(a.y, b.y, c.y) > height && ray.intersectTriangle(a, b, c, true, hit) && hit.y > height) {
        surface = material
        height = hit.y
      }
    return { surface, height }
  }
  // A vertical probe cannot see a missing retaining face behind a rail.
  floor.wall = (start, end, surface = 'stone') => {
    const delta = end.clone().sub(start)
    const limit = delta.lengthSq()
    const side = new Ray(start, delta.normalize())
    for (let x = tile(Math.min(start.x, end.x)); x <= tile(Math.max(start.x, end.x)); x++) {
      for (let z = tile(Math.min(start.z, end.z)); z <= tile(Math.max(start.z, end.z)); z++) {
        for (const { a, b, c, material } of grid.get(key(x, z)) ?? []) {
          if (
            material === surface &&
            side.intersectTriangle(a, b, c, true, hit) &&
            start.distanceToSquared(hit) < limit
          )
            return true
        }
      }
    }
    return false
  }
  return floor
}

// Look in from the lower side just above the paving. A correct
// top surface alone would also pass for a slab floating over the lawn.
function checkFootings(floor) {
  for (const [name, x, z, u, v, material, y = 0.04] of [
    ['Gate 1 planter', 425.18, -358.03, 425.04, -357.89, 'stone'],
    ['Gate 5 planter', 406.35, 310.36, 406.48, 310.23, 'stone'],
    ['Library curved stairs', 38.88, -8.38, 38.79, -8.28, 'solid'],
    ['Court 16 entry', -175.36, 480.296, -175.21, 480.296, 'stone'],
    ['Reading room', 12.43, -51.89, 12.28, -51.74, 'stone'],
    ['Archive', -79.26, 3.95, -79.12, 3.95, 'stone'],
    ['Motto forecourt', 335.03, -273.86, 335.14, -273.97, 'stone', 0.01],
    ['Pool ramp', 553.03, 51.13, 553.14, 51.02, 'stone', 0.01],
    ['Ming Lake ramp', -179.49, 105.96, -179.49, 106.13, 'stone', -0.573],
    ['Timber bridge fascia', -238.23, 544.9, -238.07, 544.78, 'solid'],
  ])
    assert(floor.wall(new Vector3(x, y, z), new Vector3(u, y, v), material), name + ' open at road level')
}

// Test both shoulders. A path can have a free centreline while a raised
// grass strip or missing wedge of paving occupies most of the walking lane.
function checkRoads(layout, floor) {
  const { heightOnBridge } = bridgeProfiles(layout)
  for (const [id, , type, width, line, local] of atlas.roads) {
    if (!local) continue
    const d = Math.min(0.51, width / 3)
    for (const side of type === 'axis' ? [-9.9, 9.9] : [-d, 0, d]) {
      spaced(side ? offset(line, side) : line, 0.12, ([x, z]) => {
        const deck = heightOnBridge(x, z)
        const { surface } = floor(x, z, deck === null ? 1.64 : deck + 0.16)
        if (surface === 'uncovered' && deck !== null) return
        if (softGround.test(surface))
          assert.fail('Route ' + id + ' crosses ' + surface + ' at ' + [x, z].map((t) => t.toFixed(2)))
      })
    }
  }
}

// Walk both pavements and verify the actual lane edge with a vertical
// ray on either side of each seam, including the taper on Tabo Bridge.
function checkSpans(layout, walker, floor) {
  const { bridges } = bridgeProfiles(layout)
  for (const [id, from, to = from] of [
    ['jimei', 6.1],
    ['xiu', 5.7],
    ['ting', 10.6],
    ['yue', 10.6],
    ['ta', 10.6, 8.5],
    ['mu', 8.5],
    ['west', 10.6],
  ]) {
    const bridge = bridges.find((b) => b.id === id)
    const L = bridge.length / 2,
      W = bridge.width / 2
    const pt = (u, v) => sitePoint(bridge, u, v)
    for (let i = 0; i <= 180; i++) {
      const t = i / 180,
        u = (2 * t - 1) * (L - 0.027)
      const edge = (from + (to - from) * t) / 2
      for (const s of [-1, 1]) {
        const name = bridge.name + ' at ' + u.toFixed(2) + ' side ' + s
        assert.equal(floor(...pt(u, s * (edge - 0.086))).surface, 'asphalt', name)
        assert.equal(floor(...pt(u, s * (edge + 0.32))).surface, 'paving', name)
        for (const d of [-0.45, 0, 0.45]) {
          const p = pt(u, s * ((W + edge) / 2 + d))
          const { surface, height } = floor(...p)
          assert.equal(surface, 'paving', name)
          const h = walker.at(...p)
          assert(h !== null && Math.abs(height - h) < 0.019, name + ' height mismatch')
        }
      }
    }
    for (const side of [-1, 1]) {
      const edge = (side < 0 ? from : to) / 2
      for (let d = 0.04; d <= 2.35; d += 0.12) {
        for (const s of [-1, 1])
          for (const r of [-0.41, 0, 0.41]) {
            const p = pt(side * (L + d), s * ((W + edge) / 2 + r))
            assert.notEqual(walker.at(...p), null, bridge.name + ' blocked at ' + p)
            assert(!softGround.test(floor(...p).surface), bridge.name + ' gap at ' + p)
          }
      }
    }
  }
}

// Take a horizontal section through the decoded bridge slightly above
// lake level. A support added in the middle of a clear opening splits
// one of the gaps and changes the number of unobstructed spans.
function checkOpenings(nodes, layout) {
  const { bridges } = bridgeProfiles(layout)
  const level = -1.051
  for (const [key, count] of [
    ['chao-a', 3],
    ['chao-b', 3],
    ['xiu', 1],
    ['jimei', 3],
    ['ting', 3],
    ['west', 3],
    ['yue', 3],
    ['mu', 1],
    ['ta', 1],
    ['yuan', 3],
  ]) {
    const { name, x, z, yaw, length } = bridges.find((b) => b.id === key)
    const intervals = []
    for (const node of nodes.filter((n) => n.getName().startsWith(name + ' · '))) {
      const matrix = new Matrix4().fromArray(node.getWorldMatrix())
      for (const prim of node.getMesh().listPrimitives()) {
        const pos = prim.getAttribute('POSITION')
        const indices = prim.getIndices()?.getArray()
        const vertex = (i) => new Vector3(...pos.getElement(indices?.[i] ?? i, [])).applyMatrix4(matrix)
        for (let j = 0; j < (indices?.length ?? pos.getCount()); j += 3) {
          const triangle = [vertex(j), vertex(j + 1), vertex(j + 2)]
          const line = []
          for (let k = 0; k < 3; k++) {
            const a = triangle[k],
              b = triangle[(k + 1) % 3]
            if (a.y > level === b.y > level) continue
            const p = a.clone().lerp(b, (level - a.y) / (b.y - a.y))
            line.push((p.x - x) * Math.cos(yaw) - (p.z - z) * Math.sin(yaw))
          }
          if (line.length === 2) intervals.push([Math.min(...line), Math.max(...line)])
        }
      }
    }
    let right = -length / 2,
      openings = 0
    for (const [start, end] of intervals.sort((a, b) => a[0] - b[0])) {
      if (start - right > 0.25) openings++
      right = Math.max(right, end)
    }
    assert(right > length / 2 - 0.26, name + ' missing abutment')
    assert.equal(openings, count, name + ' spans')
  }
}

// Walk all the way from the lower court up one side to the viewing
// terrace, then back down the opposite flight. Check both stair edges
// independently of the visual match between instanced boxes and the plan.
function checkLookout(walker, floor) {
  const { count, run, landing } = flight
  const rise = (lookoutLevel - courtLevel) / (count * 2)
  for (const u of [-1.11, 0, 1.11]) {
    const [west, east] = lookoutStairs.map((stair) => {
      const point = (v, h) => [...atMotto(...stairPoint(stair, u, v)), h]
      const steps = [point(-0.62, lookoutLevel)]
      for (let k = 0; k < 2 * count; k++) {
        const h = lookoutLevel - k * rise
        if (k === count) steps.push(point(k * run + landing / 2, h))
        steps.push(point((k + 0.5) * run + (k >= count ? landing : 0), h))
      }
      steps.push(point(stairLength + 0.65, 0.083))
      return steps
    })
    const route = [
      ...west.toReversed(),
      ...[-10, 0, 10].map((x) => [...atMotto(x, -14.86), lookoutLevel]),
      ...east,
    ]
    for (const line of [route, route.toReversed()]) {
      const [[a, b], [c, d]] = line
      assert(walker.teleport(a, b, c, d))
      walker.north()
      for (const [x, z, y] of line) {
        const dx = x - walker.pos.x,
          dz = z - walker.pos.z,
          length = Math.hypot(dx, dz)
        if (length > 0.0001) walker.move(dx / length, -dz / length, length)
        assert(Math.hypot(walker.pos.x - x, walker.pos.z - z) < 0.003, 'Motto stairs blocked at ' + [x, z])
        for (let j = 0; j < 14; j++) walker.move(0, 0, 0)
        assert(Math.abs(walker.pos.y - 1.68 - y) < 0.002, 'Motto stairs height at ' + [x, z])
      }
    }
  }
  for (let u = -10; u <= 10; u += 0.137) {
    const p = atMotto(u, -14.86)
    assert(Math.abs(floor(...p, 4.42).height - lookoutLevel) < 0.005, 'Motto deck seam ' + p)
    assert.equal(walker.at(...p), lookoutLevel, 'Lookout floor at ' + u)
  }
  for (const p of [
    [0, -5.19],
    [1.31, -18.54],
    [0, -3.14],
    [8.27, -10.24],
  ])
    assert.equal(walker.at(...atMotto(...p)), null, 'Lookout rail or planter ' + p)
  for (const d of [-4.6, 0, 4.6]) {
    for (let t = -5.27; t <= 5.27; t += 0.17) {
      const p = atMotto(t, 6.21 + d)
      const { height, surface } = floor(...p)
      assert(height <= 0.145 && ['pave', 'stone'].includes(surface), 'Blocked photo court at ' + p)
      assert.equal(walker.at(...p), courtLevel, 'Motto court level')
    }
  }
}

// Both offset spans and the five treads have to be traversable in a
// single walk, including the part below the surrounding lawn level.
function checkBanyue(walker, floor) {
  for (const a of [-0.62, -0.057, 0, 0.057, 0.62])
    for (const [r, y] of [
      [17.51, 0.101],
      [16.28, 0.18],
      [15.93, 0.259],
      [15.53, 0.338],
      [11.01, 0.338],
      [7.39, 0.338],
    ]) {
      const p = atJing(r * Math.sin(a), -r * Math.cos(a))
      assert(Math.abs(floor(...p).height - y) < 0.002, 'Banyue steps GLB ' + p)
      const h = walker.at(...p)
      assert(h !== null && Math.abs(h - y) < 0.002, 'Banyue steps support ' + p)
    }
  for (const s of [-1, 1])
    for (const u of [7.68, 8.67, 9.24])
      for (const v of [22, 23.23, 24.83, 26.14, 29.93, 30.77]) {
        const p = atJing(u * s, v)
        const hit = floor(...p),
          h = walker.at(...p)
        assert.equal(hit.surface, 'grass', 'Banyue lawn ' + p)
        assert(h !== null && Math.abs(hit.height - h) < 0.002, 'Banyue slope height ' + [...p, h, hit.height])
      }
  const steps = Array.from({ length: 5 }, (_, i) => [-18.38 + (i + 0.5) * 0.482, 1.34, 0.11 - 0.117 * (i + 1)])
  for (const lateral of [-0.76, 0, 0.76]) {
    const path = [
      [-20.41, 1.34],
      [-18.48, 1.34],
      ...steps,
      [-1.48, 1.34],
      [1.48, -1.34],
      [18.35, -1.34],
      [20.14, -1.34],
    ].map(([u, v, y]) => [...onBanyue(u, v + lateral), y])
    for (const points of [path, path.toReversed()]) {
      const [[a, b], [c, d]] = points
      assert(walker.teleport(a, b, c, d))
      walker.north()
      for (const [x, z, y] of points) {
        const dx = x - walker.pos.x,
          dz = z - walker.pos.z,
          length = Math.hypot(dx, dz)
        if (length > 0.0001) walker.move(dx / length, -dz / length, length)
        assert(Math.hypot(x - walker.pos.x, z - walker.pos.z) < 0.002, 'Banyue interrupted at ' + [x, z])
        if (y === undefined) continue
        const rendered = floor(x, z)
        assert.equal(rendered.surface, 'stone', 'Banyue tread at ' + [x, z])
        assert(Math.abs(rendered.height - y) < 0.003, 'Banyue tread height')
        for (let j = 0; j < 14; j++) walker.move(0, 0, 0)
        assert(Math.abs(walker.pos.y - 1.68 - y) < 0.002, 'Banyue walker height')
      }
    }
  }
  for (let u = -15.94; u < 15.32; u += 0.031) {
    const lane = u < -1.78 ? 1.34 : u > 1.78 ? -1.34 : 0
    for (const delta of [-0.91, 0, 0.91]) {
      const p = onBanyue(u, lane + delta)
      const height = walker.at(...p)
      if (height === null) continue // The transverse returns close the corners.
      const hit = floor(...p, height + 0.07)
      assert.equal(hit.surface, 'solid', 'Missing plank ' + p)
      assert(Math.abs(hit.height - height) < 0.009, 'Timber board surface ' + p)
    }
  }
  for (const v of [-15.45, -16.41]) assert.equal(walker.at(...atJing(50.32, v)), null, 'Jing pier end')
  for (const s of [-1, 1]) assert.equal(walker.at(...atJing(50.32 + s * 1.42, -10.55)), null, 'Jing pier rail')
}

// Check the three walking lines on each arm of the fork. An old
// horizontal cap here would leave the visitor below the paving.
function checkNorthLawn(walker, floor) {
  for (const axis of [fromWest, fromFifth, toLanding, toArch]) {
    for (const d of [-0.69, 0, 0.69]) {
      let low = 0
      spaced(d ? offset(axis, d) : axis, 0.157, (p) => {
        if (!inside(p, northField)) return
        const { surface, height } = floor(...p)
        const [x, z] = p
        const u = (x - 125.3 + z + 138) / Math.SQRT2,
          v = (z + 138 - x + 125.3) / Math.SQRT2
        const deck = Math.abs(u + 21.82) < 3.46 && Math.abs(v) < 7.32
        if (deck) assert.match(surface, /^(?:pavers|stone)$/, 'North landing ' + p)
        else assert.equal(surface, 'paving', 'North lawn path ' + p)
        const h = walker.at(...p)
        assert(h !== null && Math.abs(h - height) < 0.002, 'North lawn support ' + [...p, height, h])
        low = Math.min(low, height)
      })
      if (axis === fromWest || axis === fromFifth) assert(low < -0.18, 'Missing dip on the north walk')
    }
  }
  // Both approach lanes widen at the bridge. The lamp must
  // clear the full turn as well as the centreline.
  const crossing = [...toLanding.slice(-3), onBanyue(-20.43, 1.34), ...toArch.slice(0, 3)]
  for (const d of [-0.95, 0, 0.95])
    spaced(offset(crossing, d), 0.083, ([x, z]) => {
      const { height } = floor(x, z)
      const h = walker.at(x, z)
      assert(h !== null && Math.abs(h - height) < 0.002, 'Banyue north turn ' + [x, z, h, height])
    })
  for (const [side, stations] of [
    [0, [8, 12, 20]],
    [1, [8, 14, 23, 32, 41, 50, 54]],
  ]) {
    for (const i of stations) {
      const { p, back, low } = northBanks[side][i]
      assert(low < -0.92, 'Flat lake edge ' + p)
      let last = -Infinity
      for (let q = 1; q < 30; q++) {
        const pt = mix2(p, back, q / 30)
        const { surface, height } = floor(...pt)
        assert.equal(surface, q < 6.9 ? 'soil' : 'lawn', 'Exposed bank ' + pt)
        assert(height > last, 'Bank falls away from water ' + pt)
        const h = walker.at(...pt)
        assert(h !== null && Math.abs(h - height) < 0.002, 'Lake bank support ' + [...pt, h, height])
        last = height
      }
    }
  }
}

function checkTerrace(walker, floor) {
  const check = (u, v) => {
    const p = atJing(u, v)
    const y = walker.at(...p),
      { surface, height } = floor(...p)
    assert(y !== null, 'Jing terrace blocked at ' + [u, v])
    assert(!softGround.test(surface), 'Jing terrace surface ' + [u, v] + ': ' + surface)
    assert(Math.abs(height - y) < 0.023, 'Jing terrace mismatch ' + [u, v] + ': ' + height + ' vs ' + y)
    return Math.round(1000 * y)
  }
  for (const offset of [-0.8, 0, 0.8]) {
    const levels = new Set()
    for (let v = 7.75; v < 17.45; v += 0.037) levels.add(check(offset, v))
    assert.equal(levels.size, 14, 'Two flights from the inner court')
    for (const r of [14.72, 15.88, 16.33, 17.14]) check(offset, -r)
    for (const side of [-1, 1]) {
      for (let v = 18.08; v <= 34; v += 0.12) check(4.77 * side + offset, v)
      for (let j = 0; j <= 132; j++) {
        const a = (side * j * Math.PI) / 132,
          r = 18.63 + offset
        check(r * Math.sin(a), r * Math.cos(a))
      }
    }
  }
  for (let r = 21.52; r < 22.58; r += 0.4)
    for (let a = 2.8; a <= 3.51; a += 0.01) check(r * Math.sin(a), r * Math.cos(a))
  for (const p of [
    [0, 0],
    [0, 24],
    [11, 1],
    [-10, 2],
  ])
    assert.equal(walker.at(...atJing(...p)), null, 'Jing planted bed')
}
// The first dining hall has two independent routes through this bay.
// Probe the exported pavement and the underside passage separately from
// the balcony. The same plan point has to work at both eye levels.
function checkFirstGallery(floor, walker) {
  for (const v of [10.62, 11.13, 11.41, 13.29, 14.95]) {
    for (let u = -4.54; u < 4.14; u += 0.15) {
      const p = atFirst(u, v)
      const base = floor(...p)
      assert(!softGround.test(base.surface) && base.height < 0.084, 'Under the gallery ' + p)
      assert(Math.abs(floor(...p, 5).height - 4.643) < 0.002, 'Missing high landing ' + p)
      assert.equal(walker.at(...p, false, 4.643), 4.643, 'First hall upper level ' + p)
      assert.equal(walker.at(...p), 0.083, 'Lower passage ' + p)
    }
  }
  for (const [u, v, y] of [
    [-22.18, -7.38, 0.223],
    [-21.79, -7.38, 0.363],
    [-21.4, -7.38, 0.503],
    [-15.81, -7.38, 0.643],
    [-10.86, -9.17, 0.643],
    [-11.18, 9.66, 0.643],
  ]) {
    const p = atFirst(u, v)
    assert(Math.abs(floor(...p).height - y) < 0.002, 'First hall surface ' + p)
    assert(Math.abs(walker.at(...p) - y) < 0.00001, 'First hall landing ' + p)
  }
}
function checkGalleryMeshes(nodes, layout) {
  // Test embedment at the end walls as well as clearance underneath.
  // A centreline walk alone misses the narrow daylight at a short span.
  const plan = (id) => atlas.buildings.find((b) => b.id === id).geo
  const seated = (id, p) =>
    assert(
      plan(id).some(([ring]) => inside(p, ring)),
      'Open gallery joint ' + id + ' at ' + p
    )
  for (const [link, west, east] of [
    [140, 149, 143],
    [141, 157, 156],
  ]) {
    const ring = plan(link)[0][0]
    for (const dz of [-3, 0, 3]) {
      const z = (ring[0][1] + ring[1][1]) / 2 + dz
      seated(west, [ring[0][0] + 0.05, z])
      seated(east, [ring[2][0] - 0.05, z])
    }
  }
  for (const u of [15.8, 19, 24, 31.61, 33.26]) {
    const p = atPond(u, 26.604)
    seated(12, p)
    seated(13, p)
  }
  // The high stairs use GPU instances. A ray through only non-instanced
  // triangles would miss a misplaced box or an absent intermediate landing.
  for (const [batchName, count, inFlight] of [
    [
      '教学科研 · 主校园',
      34,
      (x, z) => {
        const [u, v] = pondPoint(x, z)
        return u > 35.53 && u < 47.4 && v > 23.71 && v < 29.85
      },
    ],
    ['宿舍、餐厅与服务设施', 30, (x, z) => x > 87.3 && x < 104 && Math.abs(z - 364) < 0.23],
    // Two groups of fifteen risers, a break and a top landing. The
    // third hall also has a short level return behind the side ramp.
    ['宿舍、餐厅与服务设施', 32, (x, z) => Math.abs(x + 62.545) < 0.02 && z > 330.28 && z < 342.7],
    ['宿舍、餐厅与服务设施', 33, (x, z) => Math.abs(z + 375.665) < 0.02 && x > -8.53 && x < 9.06],
    ['公共空间', 11, (x, z) => x > -276 && x < -274.5 && z > 501 && z < 506],
    // At the motto wall two flights per side share an intermediate landing.
    ['公共空间', 54, (x, z) => Math.hypot(x - 329, z + 286) < 26],
    // Four approaches, each with 3 x 8 risers and two intermediate
    // landings. Each top landing is part of the curved gallery slab.
    ['场馆及运动设施', 104, (x, z) => x > 357 && x < 378 && z > 143 && z < 246],
    // Two entrances off the track, three flights leading to the rear.
    ['场馆及运动设施', 45, (x, z) => x > 398.8 && x < 408 && z > 146 && z < 243],
    // A landing and 20 steps at each of the four ends.
    [
      '场馆及运动设施',
      84,
      (x, z) =>
        (x > 395 && x < 406 && Math.abs(Math.abs(z - 194.5) - 66.08) < 0.5) ||
        (x > 513 && x < 523 && Math.abs(Math.abs(z - 194.5) - 42.08) < 0.5),
    ],
  ]) {
    const rendered = []
    for (const node of nodes.filter((n) => n.getName() === batchName + ' · 线脚与柱梁')) {
      const batch = node.getExtension('EXT_mesh_gpu_instancing')
      const positions = batch.getAttribute('TRANSLATION')
      for (let i = 0; i < positions.getCount(); i++) {
        const [x, y, z] = positions.getElement(i, [])
        if (!inFlight(x, z)) continue
        const [w, h, d] = batch.getAttribute('SCALE').getElement(i, [])
        const [, s, , c] = batch.getAttribute('ROTATION').getElement(i, [])
        rendered.push([x, z, w, d, 2 * Math.atan2(s, c), y + h / 2])
      }
    }
    const treads = layout.treads.filter(([x, z]) => inFlight(x, z))
    assert.equal(treads.length, count, batchName + ' stair and landing count')
    for (const tread of treads)
      assert(
        rendered.some((box) =>
          box.every((v, i) => {
            const delta = v - tread[i]
            // Quaternion compression can put a half turn on either side of ±π.
            return Math.abs(i === 4 ? Math.atan2(Math.sin(delta), Math.cos(delta)) : delta) < 0.001
          })
        ),
        'Gallery GLB mismatch ' + tread
      )
  }
}

function checkEastSteps(walker, floor) {
  // Test all 56 annular treads and both intermediate landings where
  // the chord is shortest and longest. Use the actual GLB, then verify
  // the clear paving below the top landing and outside the bike rails.
  const test = (s, d, y) => {
    const p = stands[1].world(onStair(s, d))
    const { surface, height } = floor(...p, 4.62)
    assert(surface === 'stone' && Math.abs(height - y) < 0.002, 'Curved step surface ' + [p, height, y])
    assert(Math.abs((walker.at(...p) ?? -1) - y) < 0.002, 'Curved step walking height ' + [p, y])
  }
  for (const dir of [-1, 1])
    for (const d of [-1.58, -0.56, 0.56, 1.58]) {
      test(dir * 8.306, d, 2.2665)
      // The inner corner used to extend into the first riser.
      test(dir * 3.05, d, 4.45 - 4.367 / 28)
      const atHead = stands[1].world(onStair(dir * 3.05, d))
      assert(
        Math.abs(walker.at(...atHead, false, 4.45) - (4.45 - 4.367 / 28)) < 0.002,
        'Leaving the east gallery ' + atHead
      )
      for (let j = 0; j < 28; j++)
        test(dir * (3.04 + (j + 0.5) * 0.324 + (j >= 14 ? 1.46 : 0)), d, 4.45 - ((j + 1) * 4.367) / 28)
    }
  for (const z of [192.5, 196.5])
    for (let x = 533.3; x < 539.9; x += 0.085)
      assert.equal(floor(x, z).surface, 'paving', 'Under east landing ' + [x, z])
  for (const z of [180.12, 183.75, 188.13, 191.43])
    for (let x = 536.58; x < 546.15; x += 0.1)
      assert.doesNotMatch(floor(x, z).surface, softGround, 'Bike apron ' + [x, z])
}

function checkLibrary(walker, floor) {
  // Slice both flights across their actual exported treads. Look below
  // the cover of the lower landing, but above the plaza and grass.
  for (const [n, run, z0, z1, start, rise] of [
    [5, 0.34, 21.18, 27.35, 0.083, 0.15],
    [15, 0.329, 32.23, 33.04, 0.083, -0.16],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = -38.21 + (i + 0.5) * run
      const y = start + (i + 1) * rise
      for (const z of [z0, (z0 + z1) / 2, z1]) {
        const h = floor(x, z, rise < 0 ? 0.213 : 1.3).height
        assert(Math.abs(h - y) < 0.002, 'West tread mesh ' + [x, z, h, y])
        assert(Math.abs(walker.at(x, z) - y) < 0.002, 'West tread height ' + [x, z])
      }
    }
  }
  for (const z of [19.03, 19.59, 20.1])
    for (let i = 0; i < 50; i++) {
      const t = (i + 0.5) / 50,
        x = -38.21 + t * 5.89,
        y = 0.083 + t * 0.75
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'Library west slope mesh ' + [x, z])
      assert(Math.abs(walker.at(x, z) - y) < 0.002, 'Library west slope height ' + [x, z])
    }
  for (const p of [
    [-34.32, 31.64],
    [-35.02, 33.58],
    [-31.15, 32.64],
    [-34.61, 23.97],
  ])
    assert.equal(walker.at(...p), null, 'West court retaining wall or tree ' + p)

  for (const z of [-61.81, -61.97]) {
    for (let i = 0; i <= 50; i++) {
      const x = -8.03 + (5.63 * i) / 50
      const y = 0.083 + (0.707 * i) / 50
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'Reading ramp mesh ' + [x, z])
      assert(Math.abs(walker.at(x, z) - y) < 0.002, 'Reading ramp height ' + [x, z])
    }
  }
  // Sample both arms through the changes of grade. The bounding boxes
  // touch where the upper and lower sides of a return share a Z value.
  for (let i = 0; i < 8; i++) {
    const y = 0.083 - (i + 1) * 0.12
    for (const [x, z] of [
      [37.72 + 0.64 * i, -60.27],
      [32.04 + 0.64 * i, -65.95],
      [53.08, -55.045 - 0.45 * i],
      [53.08, -54.82 - 0.45 * (i + 1)],
    ]) {
      const h = walker.at(x, z)
      assert(h !== null && Math.abs(h - y) < 0.002, 'Flower bed tread ' + [x, z, h, y])
      if (x === 53.08 && z === -54.82 - 0.45 * (i + 1)) continue
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'Flower bed mesh ' + [x, z, y])
    }
  }
  for (let x = 28; x < 60; x += 0.3) {
    assert(floor(x, -78.45).height < 0.02, 'Paving between two banks at ' + x)
  }
  for (let x = 29.13; x < 60; x += 0.3)
    assert(Math.abs(floor(x, -73.17).height + 0.873) < 0.002, 'Interrupted boardwalk at ' + x)
  for (const x of [22.06, 22.53, 23]) {
    let z = -31.31
    for (let i = 0; i < 20; i++) {
      const run = i === 19 ? 2.24 : i === 9 ? 1.29 : 0.355
      const y = 0.083 - 0.165 * (i + 1)
      const v = z + run / 2
      const top = floor(x, v).height
      assert(Math.abs(top - y) < 0.002, 'Ground across sunken stair ' + [x, v, top, y])
      assert(Math.abs(walker.at(x, v) - y) < 0.002, 'Mismatch on sunken stair ' + [x, v])
      z += run
    }
  }
  for (const [site, samples] of [
    [
      inlet,
      Array.from({ length: 16 }, (_, i) => [
        23.36 + i * 0.389 + (i > 7 ? 1.691 : 0) + (i === 7 ? 1.04 : 0.1945),
        1.235 - (2.112 * (i + 1)) / 16,
      ]),
    ],
    [
      dedication,
      [
        [7.24, 0.234],
        [4.01, 0.373],
      ],
    ],
    [
      { x: 114.82, z: -74.82, yaw: -Math.PI / 4 },
      [
        [1.615, 1.368],
        [1.08, 1.501],
      ],
    ],
  ])
    for (const [v, y] of samples)
      for (const u of [-0.52, 0, 0.52]) {
        const p = sitePoint(site, u, v)
        const mesh = floor(...p).height
        const h = walker.at(...p)
        assert(
          h !== null && Math.abs(h - y) < 0.002 && Math.abs(mesh - y) < 0.002,
          'Square steps ' + [p, y, h, mesh]
        )
      }
  assert.equal(walker.at(...atFlag(0, 0)), null, 'Square pole')
  for (const side of [-1, 1])
    for (const v of [23.59, 25.89, 27.81])
      assert.equal(walker.at(...sitePoint(inlet, side * 1.605, v)), null, 'Waterside railing')
  for (const u of [-1.04, -0.6, 0, 0.6, 1.04]) {
    for (let v = 23.21; v < 23.42; v += 0.003) {
      const p = sitePoint(inlet, u, v)
      const h = walker.at(...p)
      assert(h !== null && h > 1.1, 'Drop at the curved stair entrance ' + p)
      assert(Math.abs(floor(...p).height - h) < 0.008, 'Stair lip ' + p)
    }
  }
  for (const u of [-4.5, -3, 0, 3, 4.5]) {
    for (let v = 26.49; v < 33.85; v += 0.29) {
      const p = sitePoint(inlet, u, v)
      const h = walker.at(...p, false, -0.877)
      const actual = floor(...p)
      assert(
        h !== null && Math.abs(h - actual.height) < 0.012,
        'Paving over the lower stair ' + [u, v, h, actual.height]
      )
    }
  }
  for (const d of [34.93, 35.58, 36.78]) {
    for (const u of [-4.9, 0, 4.9]) {
      const [x, z] = sitePoint(inlet, u, d)
      assert(Math.abs(floor(x, z, -0.4).height + 0.877) < 0.006, 'Paving missing below span')
      assert(Math.abs(floor(x, z).height - 1.232) < 0.018, 'Upper promenade is open')
      assert.equal(walker.at(x, z, false, -0.877), -0.877, 'Underpass returns to upper level')
    }
  }
  const diag = (3 * Math.PI) / 4
  for (const [name, site, outer, inner, levels] of [
    ['Library fan', { x: 17.7, z: 14.95, yaw: diag }, 32, 26.4, [217, 337, 457, 577, 697, 817, 937, 1057]],
    ['Reading wing', { x: 6.33, z: -49.07, yaw: diag }, 7.11, 2.64, [230, 370, 510, 650, 790]],
    [
      'Library south',
      { x: 18.45624, z: 39.45624, yaw: Math.PI / 4 },
      6.4,
      -3.12,
      [217, 337, 457, 577, 697, 817, 937, 1057],
    ],
    [
      'Library south gallery',
      { x: 2.72, z: 49.91, yaw: Math.PI / 2 },
      3.5,
      -2.12,
      [223, 343, 463, 583, 703, 823, 943, 1063],
    ],
    ['Moon gate', { x: -75.47, z: 5.38, yaw: -Math.PI / 2 }, 6, 1.14, [230, 420]],
  ])
    for (const u of [-0.71, 0, 0.71]) {
      const treads = new Map()
      for (let v = outer; v > inner; v -= 0.035) {
        const p = sitePoint(site, u, v)
        const h = walker.at(...p)
        assert(h !== null, name + ' blocked ' + p)
        if (h <= 0.083) continue
        const mm = Math.round(h * 1000)
        if (!treads.has(mm)) treads.set(mm, [])
        treads.get(mm).push(p)
      }
      assert.deepEqual([...treads.keys()], levels, name + ' height sequence')
      for (const [y, samples] of treads) {
        const [x, z] = samples[Math.floor(samples.length / 2)]
        const { height } = floor(x, z)
        assert(Math.abs(height * 1000 - y) < 2, name + ' mesh at ' + [x, z] + ': ' + height + ' vs ' + y)
      }
    }
}

// Look between the walkable centrelines. A narrow uncovered strip at
// the seam between a forecourt and the street can be easy to step over.
function checkJoints(floor) {
  // Between and behind the teaching wings the blanket apron used to
  // fill the entire court, right across the grass and under the trees.
  for (const p of [
    [185, -306],
    [194, -302],
    [188, -296],
    [183, -266.3],
    [133, -265],
    [148, -313.83],
  ]) {
    assert.match(floor(...p).surface, softGround, 'Lost teaching lawn ' + p)
  }
  const cover = (x, z) => assert.doesNotMatch(floor(x, z).surface, softGround, 'Paving joint ' + [x, z])
  // The inside of each bend is paved right up to the edge of the
  // planting. Check all the way around the curved ends, not just one ray.
  for (const [hedge, sign, half] of [
    [canalHedge, 1, 0.71],
    [standHedge, -1, 1.035],
  ]) {
    for (const gap of [0.149, 0.251, 0.512, 0.896])
      spaced(offset(hedge, sign * (half + gap)), 0.086, ([u, v]) => cover(...atSixth(u, v)), 0.09)
  }
  for (const [u, v] of [
    [28, -7.5],
    [-9.31, 31.6],
    [-39, 12.62],
    [-37.33, 74.33],
  ])
    assert.match(floor(...atSixth(u, v)).surface, softGround, 'Lost bank beside Muhai Bridge ' + [u, v])
  for (const [u, v] of [
    [-15.7, -2.59],
    [-31.9, -14.92],
    [1, 5.6],
  ])
    assert.match(floor(...atNorth(u, v)).surface, softGround, 'Lost lawn by the north bend ' + [u, v])
  for (const [u, v] of [
    [-54.14, 34.17],
    [-43.25, 38.93],
    [-18.37, 67.02],
    [-31.33, 65.15],
    [-33.8, 61.16],
  ])
    assert.match(floor(...atSouth(u, v)).surface, softGround, 'South bend lawn ' + [u, v])
  for (const angle of southBays) for (const r of [83.26, 83.49, 83.82, 86.47, 89.46]) cover(...southAt(angle, r))
  for (const d of [0.119, 0.43, 0.786]) spaced(offset(southFence.slice(0, -1), d), 0.09, (p) => cover(...p))
  for (let u = -2.84; u <= 1.37; u += 0.08) for (const v of [-0.42, 0, 0.42]) cover(...atBend(u, v))
  // Follow the east edge of the entrance fan all the way along
  // the treads and the intermediate landing. The kerb is continuous.
  const end = { x: 17.7, z: 14.95, yaw: (102.4 * Math.PI) / 180 }
  for (let r = 27.66; r < 31.4; r += 0.04) {
    const point = sitePoint(end, -0.095, r)
    const { height, surface } = floor(...point)
    assert(surface === 'stone' && Math.abs(height - 0.48) < 0.01, 'Library fan edging at ' + point)
  }
  for (const [x, z] of [
    [-37.69, 42.16],
    [-37.08, 44.76],
    [-34.65, 23.83],
    [-32.61, 32.59],
    [-53.85, 43.22],
    [-36.74, 48.55],
  ]) {
    assert.equal(floor(x, z).surface, 'garden', 'Planting on the west side of the library at ' + [x, z])
  }
  // Check the parking breaks at the two ends of the archive walk
  // and both sides of the junction with Jimei Road.
  for (const z of [18.29, 29.49])
    for (const side of [-0.45, 0.45]) {
      for (let x = -56.21; x < -46; x += 0.12) cover(x, z + side)
    }
  for (const z of [-64, -52, -37, -23, -16, -5, 4, 12, 21, 29, 49, 69]) {
    for (const x of [-48, -46, -44, -42])
      assert.match(floor(x, z).surface, /^(?:paving|stone)$/, 'Stone aisle at ' + [x, z])
  }
  for (const centre of [-130.18, -95.11]) {
    for (const dx of [-9, 0, 9]) for (let z = -426.69; z <= -415; z += 0.11) cover(centre + dx, z)
  }
  for (let x = -145; x <= -75; x += 0.24) {
    assert.match(floor(x, -427.7).surface, softGround, 'No path through the B014 south lawn ' + x)
    assert.match(floor(x, -430.32).surface, softGround, 'B014 south planting strip ' + x)
  }
  for (const x of [-146, -113.26, -79.71])
    assert.match(floor(x, -420.5).surface, softGround, 'B014 parking has overrun the verge ' + x)
  for (const p of [
    [406.41, 122.87],
    [414.22, 119.45],
    [417.13, 122.64],
  ])
    assert.match(floor(...p).surface, softGround, 'Lawn inside the north bend ' + p)
  // Check the entire strip between the court and the road. Only the
  // interior of each square tree well may interrupt the paving.
  for (const z of [306.95, 307.44, 307.96, 308.27])
    for (let x = -31.36; x < 37.92; x += 0.09) {
      if (!tennisWells.some(([u, v]) => Math.abs(x - u) < 0.615 && Math.abs(z - v) < 0.615)) cover(x, z)
    }
  for (const [x0, x1, rows] of [
    [527.4, 528.84, [150.88, 151.2, 152.23]],
    [506.84, 515.38, [151.2, 152.53, 236.94, 239.6]],
    [393, 396.78, [127.83, 128.42, 129.03, 259.97, 260.58, 261.19]],
    [521.7, 524.7, [151.81, 152.42, 153.03, 235.97, 236.58, 237.19]],
    [387, 413.4, [123.94, 125.26, 126.65]],
    [-64.81, -44.42, [593.99, 594.41, 594.92]],
    [-269.8, -259.62, [-244.08, -243.5, -242.9]],
    [-32.32, 49.27, [310.56, 310.76, 310.97]],
    [-32.32, 53.92, [393.02, 393.11, 393.24]],
    [242.66, 264.22, [425.81, 425.92, 426.13]],
    [252.12, 266.51, [366.19, 366.42, 366.71]],
    [97.48, 106.18, [124.3, 124.44]],
    [123.61, 154.38, [141.55, 141.81, 141.97]],
    [-270.29, -256.41, [-300.72, -300.32, -299.81]],
    [114, 168, [187.85, 188.05, 188.3]],
    [-98, -56.5, [-191.6, -191, -190.45]],
    [-93, 0, [239, 240.18, 241.3, 253.49, 254.41]],
    [7, 24, [-182, -181.72, -181.36]],
  ])
    for (const z of rows) for (let x = x0; x <= x1; x += 0.1) cover(x, z)
  for (const [z0, z1, xs] of [
    [501.43, 518.24, [-32.09, -31.65, -31.28]],
    [425.56, 442.56, [-31.86, -31.31, -30.82]],
    [350.92, 387.52, [266.4, 266.71, 266.94]],
    [406.71, 423.25, [-125.69, -125.61]],
    [557.26, 574.41, [-126.22, -125.88, -125.63]],
    [-142.83, -116.78, [-49.97, -49.61, -49.37]],
  ])
    for (const x of xs) for (let z = z0; z <= z1; z += 0.1) cover(x, z)
  for (const path of [
    [
      [-218.27, 255.98],
      [-201.56, 270.57],
      [-184.29, 282.04],
      [-168.03, 290.19],
      [-154.13, 295.14],
    ],
    [
      [-208.79, -231.72],
      [-194.46, -245.76],
      [-178.57, -258.43],
      [-158.8, -270.64],
      [-144.29, -277.06],
    ],
    [
      [528.31, 153.12],
      [532.9, 166.1],
    ],
    [
      [536.74, 183.14],
      [537.77, 194.76],
      [537.58, 202.16],
      [536.67, 206.68],
      [534.56, 217.46],
      [533.14, 223.62],
      [531.28, 227.58],
      [525, 240.11],
    ],
    [
      [188.91, -494.8],
      [188.49, -485.98],
      [186.49, -425.17],
    ],
    [
      [140.54, 300.81],
      [147.07, 299.17],
      [156.34, 295.27],
    ],
    [
      [394.96, -32.75],
      [393.97, -27.44],
      [393.61, -24.46],
    ],
    [
      [170.59, 31.65],
      [181.02, 42.27],
    ],
  ])
    spaced(path, 0.088, ([x, z]) => cover(x, z))
  for (const [from, to] of [
    [
      [-407.91, 219.36],
      [-375.69, 186.68],
    ],
    [
      [-517.12, 252.33],
      [-493.73, 228.84],
    ],
    [
      [136.34, 70.58],
      [151.34, 55.96],
    ],
    [
      [264.27, -120.84],
      [277.43, -108.16],
    ],
    [
      [183.07, 180.94],
      [186.68, 177.08],
    ],
    [
      [-231.47, -34.58],
      [-226.92, -35.26],
    ],
    [
      [-233.34, -229.82],
      [-229.13, -234.78],
    ],
    [
      [-226.52, -238.21],
      [-222.39, -243.01],
    ],
    [
      [111.25, 667.11],
      [112.87, 666.77],
    ],
    [
      [307.83, -418.22],
      [312.55, -422.96],
    ],
    [
      [325.87, -411.18],
      [328.83, -408.21],
    ],
    [
      [44.98, 633.19],
      [49.43, 633.19],
    ],
    [
      [-124.88, 632.93],
      [-120.6, 632.93],
    ],
  ])
    spaced([from, to], 0.088, ([x, z]) => cover(x, z))
  for (const [x, z0] of [
    [-94.89, 228],
    [-55, 235],
    [-39, 235],
    [2.46, 228],
  ])
    for (let z = z0; z <= 254; z += 0.1) cover(x, z)
  for (const id of [-1910, -1911]) {
    const line = atlas.roads.find((r) => r[0] === id)[4]
    for (const side of [-1.62, 0, 1.62])
      spaced(side ? offset(line, side) : line, 0.11, ([x, z]) => {
        assert.equal(floor(x, z).surface, 'asphalt', 'Lab drive interrupted at ' + [x, z])
      })
  }
  for (const z of [200.18, 219.1, 230]) assert.equal(floor(-48.38, z).surface, 'garden', 'Lab median at ' + z)
  for (const x of [-74.2, -19.8])
    for (const z of [232.27, 248.09]) assert.equal(floor(x, z).surface, 'garden', 'Lab garden ' + [x, z])
  for (const x of [84.61, 134.1, 158.94]) for (let z = 586; z <= 595.7; z += 0.1) cover(x, z)
  for (const x of [71, 78.84, 90.45, 98.8, 107.2, 115.3, 122.6, 128.18, 140.16, 148.04, 154.12, 163.31]) {
    assert.equal(floor(x, 592.82 + (x - 67) * 0.004).surface, 'garden', 'Fieldhouse tree well ' + x)
  }
  for (const [x, z] of [
    [230, -414],
    [235, -410.25],
    [252, -397.5],
    [266, -387],
  ])
    assert.equal(floor(x, z).surface, 'uncovered', 'Former road over agricultural plots ' + [x, z])
  // Paving across both forks, then around (and up to) the long
  // planted splitter between them. Probe the actual inside surface too.
  for (const v of [49.1, 51.6, 55.91, 57.2, 59.12, 63.16, 65, 66.9, 69.53, 71.26]) {
    for (let i = -86; i <= 86; i++) {
      const u = i / 10,
        p = atOcean(u, v)
      const r = Math.hypot(u, Math.max(59.03 - v, v - 65.97, 0))
      if (r < 2.31) assert.equal(floor(...p).surface, 'garden', 'Ocean median ' + p)
      else if (r >= 2.58) cover(...p)
    }
  }
  for (const z of [243, 274]) assert.equal(floor(138, z).surface, 'uncovered', 'Redundant paving at bank ' + z)
}

// Sample the painted strips in the export independently of the mesh
// underneath. A white crossing can otherwise hide a break in the road.
function checkCrossings(walker, floor, street, markings) {
  const paint = floorProbe(markings, true)
  for (const crossing of crossings) {
    const { id, width, length } = crossing
    const n = Math.round(length / 0.88)
    for (const u of [0, width / 2 - 0.13, 0.13 - width / 2]) {
      for (let j = 0; j < n; j++) {
        const p = sitePoint(crossing, u, ((j - (n - 1) / 2) * length) / n)
        assert.equal(paint(...p).surface, 'paint', 'Missing crossing stripe ' + id + ' ' + p)
        assert.equal(floor(...p).surface, 'asphalt', 'Stripe beyond kerb ' + id + ' ' + p)
      }
      for (let v = -length / 2 - 1.12; v <= length / 2 + 1.12; v += 0.17) {
        const p = sitePoint(crossing, u, v)
        assert(!softGround.test(floor(...p).surface), 'Gap at crossing ' + id + ' ' + p)
        assert.notEqual(walker.at(...p), null, 'Blocked crossing ' + id + ' ' + p)
      }
    }
  }
  for (const node of street) {
    const lamp = node.getName() === '道路照明 · light'
    if (!lamp && node.getName() !== '车辆 · solid') continue
    const batch = node.getExtension('EXT_mesh_gpu_instancing')
    const tr = batch.getAttribute('TRANSLATION')
    for (let i = 0; i < tr.getCount(); i++) {
      const [x, , z] = tr.getElement(i, [])
      if (!inside([x, z], campusOutline)) continue
      assert(!onCrossing(x, z, lamp ? 1.17 : 2.38), 'Occupied crossing at ' + [x, z])
      if (lamp) {
        assert.equal(floor(x, z).surface, 'paving', 'Lamp outside sidewalk ' + [x, z])
        const dx = x - 9.832,
          dz = z + 385.494
        assert(
          Math.abs(dx * 0.477 + dz * 0.879) > 6.62 || Math.abs(dx * 0.879 - dz * 0.477) > 10.54,
          'Pole at third canteen east entrance'
        )
      }
    }
  }
}
// Stepping across a kerb and choosing a point on the map use different
// collision paths. A closed hedge must also exclude its interior.
function checkBeds(walker, floor) {
  const blocked = [
    sitePoint(gateOne, 0, -12.3),
    sitePoint(sideGates.five, -8.12, 6.66),
    inCourt(51, 45.93),
    inCourt(-51, 45.93),
    atJing(50, 18.92),
    atJing(50, 21.08),
    [-75.64, 18.3],
    [-77.12, 3.74], // Moon gate jamb.
    [-74.07, 1.36], // Projecting stone base of the window.
    [-35.94, 42.54], // Sill of the curved reading room.
    [-39.656, 37.46], // Window ledge on its west end.
    [23.895, -15.213], // Inner corner of the library stair bed.
    [148.079, -105.653], // Inner face of the ring beside Banyue Bridge.
    [324.22, -294.55], // End of the motto planting.
    [337.56, -281.19],
    [25.31, -9.13],
  ]
  for (const p of blocked) {
    assert.equal(walker.at(...p, true), null, 'Map arrival inside planting or masonry ' + p)
    assert.equal(walker.at(...p), null, 'Walk inside planting or masonry ' + p)
  }
  for (const [u, v] of [athletics.east, athletics.west]) {
    for (const end of [-1, 1]) {
      assert.notEqual(walker.at(u, v + 52.92 * end), null, 'Goal mouth')
      for (const t of [-3.5, 0, 3.5]) {
        assert.equal(walker.at(u + t, v + 54.26 * end), null, 'Back of the net')
        assert.notEqual(walker.at(u + t, v + 55.21 * end), null, 'Behind goal')
      }
    }
  }
  const [x, z] = blocked[0]
  assert(walker.teleport(x, z, x + 12, z))
  assert(Math.hypot(walker.pos.x - x, walker.pos.z - z) > 4.74, 'Still inside the main gate island')
  assert.notEqual(walker.at(walker.pos.x, walker.pos.z, true), null)
  for (const p of [sitePoint(gateOne, -22, 4.02), sitePoint(sideGates.five, -8.12, -16), inCourt(57, 51.45)]) {
    const y = walker.at(...p)
    assert(y !== null && Math.abs(floor(...p).height - y) < 0.002, 'Low kerb height ' + p)
  }
  for (const offset of [-0.42, 0, 0.42])
    for (let u = 42; u < 57; u += 0.12) {
      const p = atJing(u, 19.96 + offset)
      assert.notEqual(walker.at(...p), null, 'Passage through Jing hedge ' + p)
      assert(!softGround.test(floor(...p).surface), 'Jing hedge on path ' + p)
    }
}
// The dry shore must meet the rising timber deck within 5 mm of
// the landward edge, even while the boards are below the lawn.
function checkLink(walker, floor) {
  // The shoreline at the other end of the walk turns away from
  // the timber, leaving the entire outer edge clear of soil.
  for (const r of [40.43, 40.79]) {
    for (const p of plazaArc(r, 227.1, 230.05, 90)) {
      const { height, surface } = floor(...p)
      assert.equal(surface, 'pavers', 'Bank over timber rail ' + p)
      assert(Math.abs(height + 0.877) < 0.002, 'Low deck corner ' + p)
    }
  }
  const [a, b] = lakeLink
  for (const lateral of [-0.55, 0, 0.55, linkWidth / 2 - 0.005]) {
    const [p, q] = offset([a, b], lateral)
    for (let i = 34; i < 316; i++) {
      const t = i / 320,
        point = mix2(p, q, t)
      const { surface, height } = floor(...point)
      const expected = -0.877 + 0.981 * t
      assert.equal(surface, 'pavers', 'Interrupted timber deck ' + point)
      assert(Math.abs(height - expected) < 0.002, 'Deck edge height ' + point)
      if (lateral < 1) {
        const y = walker.at(...point)
        assert(y !== null && Math.abs(y - height) < 0.002, 'Timber deck walk ' + point)
      }
    }
  }
}
function checkParkHeights(walker, floor) {
  const check = (p, expected, label) => {
    const h = walker.at(...p),
      { height } = floor(...p)
    assert(h !== null && Math.abs(height - h) < 0.002, label + ' GLB mismatch ' + [...p, h, height])
    if (expected !== undefined) assert(Math.abs(h - expected) < 0.002, label + ' wrong height ' + [...p, h])
  }
  const front = { x: fan.center[0], z: fan.center[1], yaw: fan.yaw }
  for (const a of [-0.52, 0, 0.52]) {
    for (const [i, r] of [14.06, 14.51, 14.98, 15.45, 16.38].entries()) {
      check(sitePoint(front, r * Math.sin(a), r * Math.cos(a)), 0.084 - 0.129 * i, 'Crescent tread')
    }
  }
  for (const s of [-1, 1]) {
    for (const a of [0.845, 0.88, 0.91, 0.94, 0.97, 1, 1.01]) {
      const p = (r) => sitePoint(front, r * Math.sin(s * a), r * Math.cos(s * a))
      const y = bankHeight(pondDistance(p(18.36)))
      for (const level of [-0.421, y - 0.013]) {
        const point = (r) => new Vector3(p(r)[0], level, p(r)[1])
        assert(floor.wall(point(18.32), point(18.39)), 'Open bank behind the crescent rail ' + [s * a, level])
      }
    }
    for (const r of [49.27, 52.92]) {
      const end = Math.acos((60.5 ** 2 + r * r - 18.36 ** 2) / (2 * 60.5 * r))
      const cap = roundWalk(r, Math.PI + fan.yaw + s * (end + 0.001))
      assert.equal(floor(...cap).surface, 'stone', 'Coping stops short of crescent ' + cap)
      for (const site of jetties) {
        const verge = sitePoint(site, s * 2.34, Math.sqrt(r * r - 2.34 ** 2))
        assert.equal(floor(...verge).surface, 'stone', 'Coping stops short of jetty ' + verge)
      }
    }
    for (const u of [-1.285, 0, 1.285]) {
      for (const t of [0.01, 0.5, 0.99]) {
        check(sitePoint(ford, u, s * (ford.end + (ford.apron - ford.end) * t)), 0.083 - 0.052 * t, 'Ford approach')
      }
      const edge = floor(...sitePoint(ford, u, s * (ford.apron + 0.014)))
      assert.equal(edge.surface, 'paving', 'Missing ford shoulder ' + [s, u])
      assert(Math.abs(edge.height - 0.031) < 0.002, 'Path misses ford ramp')
    }
    for (let k = 0; k <= 6; k++) {
      const p = sitePoint(ford, 0.38, s * (5.58 - ((k + 0.5) * (5.58 - 2.71)) / 6))
      check(p, 0.083 - 0.139 * k, 'Steps to the water')
    }
  }
  const span = (2 * ford.run) / 7
  for (let k = -3; k <= 3; k++) {
    check(sitePoint(ford, 0, k * span), -0.751, 'Stepping stone')
    if (k < 3) check(sitePoint(ford, 0, (k + 0.5) * span), -0.758, 'Stone joint')
  }
  const beneath = (v) => floor(...sitePoint(ford, 0, v), -0.855).height
  assert(Math.abs(beneath(0) + 0.891) < 0.002, 'Missing central pier')
  for (const s of [-1, 1]) assert(beneath((s * span) / 2) < -1.22, 'Channel blocked beneath the stepping stones')
  for (const z of [637.6, 639, 640.4]) {
    check([-196.47, z], -0.211, 'Lakeside timber')
    check([-191.71, z], -0.061, 'Middle timber step')
  }
  for (const z of [692.36, 696.51, 700.49, 711.36, 718.91, 728.38, 738.78, 743.21])
    check([-43.54, z], undefined, 'Sun lawn')
  for (const r of [48.83, 49.28, 49.88, 50.46, 51.73, 52.41, 52.92])
    check(roundWalk(r, 0.715), undefined, 'Sloping shore')
  for (const [x, z, , , , , root] of parkTrees.filter((p) => pondDistance(p) < 53.32)) {
    assert(Math.abs(floor(x, z).height - root) < 0.002, 'Suspended bank tree ' + [x, z])
  }
  for (const [x, z] of seatWells) {
    assert(
      siteTrees.some(([u, v]) => x === u && z === v),
      'Missing tree at ' + [x, z]
    )
    assert.equal(walker.at(x + 0.84, z), null, 'Walk through circular seat ' + [x, z])
  }
}
function checkYuanHeights(walker, floor, layout) {
  const { heightOnBridge } = bridgeProfiles(layout)
  for (const [material, triangles] of yuanSlopes) {
    for (const tri of triangles) {
      const [x, y, z] = tri[0].map((v, i) => (v + tri[1][i] + tri[2][i]) / 3)
      // The sloping ground also exists beneath the ends of the arch.
      const cut = floor(x, z, 0.006)
      assert.equal(cut.surface, material, 'Missing slope under Yuanyue ' + [x, z])
      assert(Math.abs(cut.height - y) < 0.002, 'Yuanyue bank geometry ' + [x, z])
      if (Math.abs(x + 46) < 3.94) continue
      const h = walker.at(x, z)
      if (h !== null) assert(Math.abs(h - y) < 0.002, 'Yuanyue bank support ' + [x, z])
    }
  }
  const roots = siteTrees.filter(([x, z, , , , , y]) => x > -80 && x < 0 && z > 62 && z < 136 && y < 0)
  assert(roots.length > 16, 'Missing shoreline planting at Yuanyue')
  for (const [x, z, , , , , y] of roots)
    assert(Math.abs(floor(x, z).height - y) < 0.002, 'Root on Yuanyue bank ' + [x, z])
  // Sample the middle flight as well as the narrow side strips.
  // Include the crest transitions, where tilted slab ends used to part.
  for (const x of [-48.53, -46, -43.47]) {
    for (let z = 79.67; z < 117.24; z += 0.027) {
      const y = heightOnBridge(x, z)
      const hit = floor(x, z, y + 0.24)
      assert(Math.abs(hit.height - y) < 0.011, 'Yuanyue bridge deck ' + [x, z, hit.height, y])
    }
  }
  for (const x of [-48.88, -46, -43.12]) {
    for (let z = 117.36; z < 186.3; z += 0.1) {
      const slab = floor(x, z)
      assert.match(slab.surface, /^(paving|pavers|stone)$/, 'Yuanyue approach ' + [x, z])
      assert(Math.abs(slab.height - 0.083) < 0.011, 'Lane level ' + [x, z])
    }
    for (let z = 73.16; z < 79.53; z += 0.13)
      assert.match(floor(x, z).surface, /^(paving|stone)$/, 'North stone joint ' + [x, z])
  }
  for (const z of [135.1, 161.6]) {
    assert.equal(floor(-49.22, z).surface, 'stone', 'Missing west kerb')
    assert.match(floor(-50.41, z).surface, softGround, 'Redundant paved verge')
  }
}
function checkCanalHeights(walker, floor) {
  const check = (p, expected, surface) => {
    const h = walker.at(...p)
    const hit = floor(...p)
    assert.equal(hit.surface, surface, 'Surface at ' + p)
    assert(h !== null && Math.abs(hit.height - h) < 0.002, 'Canal GLB height at ' + [...p, h, hit.height])
    if (expected !== undefined) assert(Math.abs(h - expected) < 0.002, 'Level at ' + [...p, h, expected])
  }
  for (const t of [0.24, 0.5, 0.76]) {
    for (let i = 1; i < timberRun.length; i++) {
      const point = ({ left, right }) => mix2(left, right, t)
      for (const u of [0.17, 0.48, 0.81]) {
        check(mix2(point(timberRun[i - 1]), point(timberRun[i]), u), undefined, 'solid')
      }
    }
    for (let x = -238.13; x < -229.72; x += 0.21) check([x, 571.36 + 1.56 * t], jettyLevel, 'solid')
    for (let x = -7.21; x <= 7.2; x += 0.27) check(atBridge(x, 3.82 * (t - 0.5)), 0.105, 'paving')
  }
  for (const path of basin)
    for (const { p, back, low } of path) {
      if (low >= -0.5) continue
      const point = mix2(p, back, 0.46)
      // Probe the bank below the abutment separately. Above it, the
      // rail blocks the walker and the deck supplies a second surface.
      const lower = floor(...point, -0.041)
      assert.equal(lower.surface, 'lawn', 'Cut bank ' + point)
      assert(Math.abs(lower.height - low * 0.54) < 0.002, 'Bank profile at ' + point)
      if (inside(point, timberDeck)) check(point, 0.083, 'solid')
      else if (walker.at(...point) !== null) check(point, low * 0.54, 'lawn')
    }
  for (const tri of meadow) {
    const [x, y, z] = tri[0].map((a, i) => (a + tri[1][i] + tri[2][i]) / 3)
    assert(Math.abs(floor(x, z).height - y) < 0.002, 'Missing meadow profile ' + [x, z])
    if (walker.at(x, z) !== null) check([x, z], y, 'lawn')
  }
  const roots = siteTrees.filter(([x, z, , , , , y]) => x > -235 && x < -155 && z > 512 && z < 583 && y > 0)
  assert(roots.length > 16, 'Missing trees on the slope')
  for (const [x, z, , , , , y] of roots) {
    assert(Math.abs(floor(x, z).height - y) < 0.002, 'Tree root above meadow ' + [x, z])
  }
}

function checkStationWalk(walker, floor) {
  const line = atlas.roads.find(([id]) => id === 386824702)[4].slice(0, officeWalk.length + 6)
  for (const side of [-0.61, 0, 0.61]) {
    const path = side ? offset(line, side) : line
    spaced(path, 0.105, ([x, z]) => {
      assert.equal(floor(x, z).surface, 'paving', 'Broken approach to Gate 3 ' + [x, z])
      assert.notEqual(walker.at(x, z), null, 'Blocked approach to Gate 3 ' + [x, z])
    })
    for (const s of [-1, 1]) {
      for (let i = 0; i < 160; i++) {
        const v = 12 + s * (7.53 + i / 10)
        assert.equal(
          floor(...atShuihua((s > 0 ? -27.02 : -28.03) + side, v)).surface,
          'asphalt',
          'Broken crossing at ' + v
        )
      }
      for (let i = 0; i < 420; i++) {
        const u = -23.89 + i * 0.107,
          p = atShuihua(u, 12 + s * 6.04 + side)
        const h = 0.083 + 0.26 * Math.min(1, (u + 23.91) / 4.8)
        const y = walker.at(...p)
        assert(y !== null && Math.abs(h - y) < 0.002, 'Station walk ' + p)
        assert(Math.abs(floor(...p).height - h) < 0.002, 'Station slab ' + p)
      }
    }
  }
}
// Each covered floor has a shallow bevel at its one entrance. The
// centre of the aisle and the adjacent public walk stay accessible.
function checkCollectionPoints(walker, floor, paths) {
  for (const site of collectionSites) {
    const at = (x, z) => sitePoint(site, x, z)
    const d = site.depth / 2
    for (const side of [-1, 1]) {
      const x = site.span * 0.36 * side
      paths.push([site.name + ' sorting aisle ' + side, at(0, d + 1.5), at(0, 0.24), at(x, 0.24)])
      assert.equal(walker.at(...at(x, d)), null, 'Side of entrance')
      assert.equal(walker.at(...at(x, 0.57 - d)), null, 'Collection bins')
      assert.equal(walker.at(...at(site.span * 0.5 * side, 0)), null, 'Shelter end')
    }
    for (const x of [-1.22, 0, 1.22]) {
      for (let i = 0; i <= 40; i++) {
        const t = i / 40,
          pt = at(x, d + 0.71 - 0.61 * t)
        const expected = 0.083 + 0.06 * t
        const height = walker.at(...pt)
        assert(height !== null && Math.abs(height - expected) < 0.002, 'Shallow entrance ' + pt)
        assert(Math.abs(floor(...pt).height - expected) < 0.002, 'Missing bevel ' + pt)
      }
      assert.equal(floor(...at(x, 0.32)).surface, 'concrete', 'Covered aisle floor')
    }
  }
  for (const x of [65.26, 65.85, 66.24]) paths.push(['Qiuzhi walk ' + x, [x, 477.12], [x, 499.14]])
  for (const x of [174.49, 175.04, 175.58]) paths.push(['First canteen ' + x, [x, 375.81], [x, 394.49]])
  paths.push([
    'Field to north steps',
    [-222.09, 415.75],
    [-221.83, 417.91],
    [-160.56, 417.91],
    [-160.56, 429.09],
    [-212.79, 429.15],
    [-212.79, 434.81],
  ])
  paths.push([
    'Past the basketball courts to the lower return',
    [-157.08, 411.4],
    [-157.08, 417.91],
    [-142.49, 417.91],
    [-142.49, 427.37],
    [-143.86, 430.86],
    [-143.17, 441.61],
    [-153.03, 441.61],
  ])
  for (const p of [
    [-221.98, 423.84],
    [-222.1, 426.9],
    [-220.68, 422.38],
  ]) {
    assert(softGround.test(floor(...p).surface), 'West bend must remain lawn ' + p)
  }
}
function checkTrackApron(walker, floor) {
  // The two legs of the return have different gradients, with a
  // level area between. Look for pavement left over the cut as well.
  for (const offset of [-0.75, 0, 0.75]) {
    for (let i = 1; i < 85; i++) {
      const t = i / 85
      for (const [x, z, y] of [
        [-153.03 + offset, 440.38 - 4.9 * t, 0.083 - 0.6 * t],
        [-153.03 + offset, 435.48 - 1.87 * t, -0.517],
        [-154.26 - 3.31 * t, 434.27 + offset, -0.517 - (0.26 * 3.31 * t) / 3.76],
      ]) {
        const height = walker.at(x, z)
        assert(height !== null && Math.abs(height - y) < 0.002, 'East return walk ' + [x, z])
        assert(Math.abs(floor(x, z).height - y) < 0.002, 'East return paving ' + [x, z])
      }
    }
  }
  for (const x of [-215.83, -215.57, -215.06, -212.79, -210.52, -210.01, -209.75]) {
    for (const [z, y] of [
      [432.64, 0.083],
      [432.87, 0.223],
      [433.26, 0.363],
      [433.64, 0.503],
      [433.96, 0.643],
      [434.8, 0.643],
    ]) {
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'North block exterior mesh ' + [x, z])
      if (Math.abs(x + 212.79) > 3) assert.equal(walker.at(x, z), null, 'North block stair side wall ' + [x, z])
      else assert(Math.abs(walker.at(x, z) - y) < 0.002, 'North block exterior stair ' + [x, z])
    }
  }
  for (const [x, z] of raisedWells) {
    assert(Math.abs(floor(x, z).height - 0.481) < 0.002, 'West apron tree bed')
    assert.equal(walker.at(x + 0.91, z), null, 'Walk through the wall of a tree seat')
  }
  for (const [x, z] of westTrackTrees) {
    assert(
      siteTrees.some(([a, b]) => a === x && b === z),
      'Missing tree beside the west track ' + [x, z]
    )
    assert.match(floor(x, z).surface, softGround, 'Trunk in the sports path ' + [x, z])
  }
  const { x, z, step, count } = trackBays
  for (let i = 0; i < count; i++) {
    const u = x + (i + 0.5 - count / 2) * step
    for (const v of [-2.47, 0, 2.47]) {
      assert.equal(floor(u, z + v).surface, i % 2 ? 'paving' : 'pavers', 'South apron band ' + i)
    }
  }
  for (const [a, b, , , , , root] of siteTrees.filter(([a, b]) => a > -216 && a < -156 && b > 499.5 && b < 503)) {
    const { surface, height } = floor(a, b)
    assert.equal(surface, 'garden', 'Compound 16 planting strip')
    assert(Math.abs(root - height) < 0.002, 'Compound 16 tree root off soil ' + [a, b])
  }
  for (const z of [504.14, 505.51, 506.84])
    for (let x = -215; x < -159.7; x += 0.21) {
      assert.notEqual(walker.at(x, z), null, 'Blocked lane below compound 16 at ' + [x, z])
      assert.equal(floor(x, z).surface, 'paving', 'Broken lane below compound 16 at ' + [x, z])
    }
}
// Read the actual sole, wheel and foot vertices, then centre each contact
// patch in XZ. This catches mistakes in the local model as well as its
// instance transform, independently of the offsets used during the bake.
function checkFifthParking(floor) {
  // Sample both edges of the entire arc, not just the centres of
  // occupied bays. A butt joint at the old axes left triangular gaps.
  for (let angle = 0.06; angle < 0.3714; angle += 0.00039) {
    const at = (radius) => [158.6 + radius * Math.sin(angle), -112.2 - radius * Math.cos(angle)]
    for (let radius = 235.52; radius <= 244; radius += 0.137)
      assert.equal(floor(...at(radius)).surface, 'asphalt', 'Fifth curved parking ' + [angle, radius])
    assert.match(floor(...at(235.1)).surface, softGround, 'Meadow side of the fifth parking bend ' + angle)
  }
  for (let z = -345.24; z < -299.43; z += 0.114) {
    for (let x = 163.36; x < 169.11; x += 0.17)
      assert.equal(floor(x, z).surface, 'asphalt', 'Fifth west parking ' + [x, z])
    assert.match(floor(169.57, z).surface, softGround, 'West edge of fifth meadow ' + z)
  }
}

function checkStreetLevels(floor, street) {
  const families = {
    路椅: ['solid', 2, 0.01],
    道路照明: ['metal', 1, 0.012],
    车辆: ['solid', 4, 0.034],
    校园自行车: ['metal', 2, 0.011],
    校园电动自行车: ['metal', 2, 0.011],
    行人: ['solid', 2, 0.02],
    公交车: ['solid', 4, 0.015],
  }
  const tiers = [new Map(), new Map()]
  let count = 0
  for (const node of street) {
    const [name, key] = node.getName().split(' · ')
    const family = families[name]
    if (!family) continue
    const [material, n, sink] = family
    const level = node.getExtras().lod?.level ?? 1
    if (key !== (level ? material : 'solid')) continue
    const batch = node.getExtension('EXT_mesh_gpu_instancing')
    const pos = batch.getAttribute('TRANSLATION'),
      rot = batch.getAttribute('ROTATION'),
      scale = batch.getAttribute('SCALE')
    const shapes = node
      .getMesh()
      .listPrimitives()
      .map((p) => p.getAttribute('POSITION'))
    const low = Math.min(...shapes.map((p) => p.getMin([])[1]))
    const patches = new Map()
    if (level) {
      for (const vertices of shapes)
        for (let i = 0; i < vertices.getCount(); i++) {
          const [x, y, z] = vertices.getElement(i, [])
          if (y - low > 0.0005) continue
          const id =
            n === 4
              ? 2 * Number(x > 0) + Number(z > 0)
              : n === 1
                ? 0
                : Number((name.endsWith('自行车') ? z : x) > 0)
          const box = patches.get(id) ?? [Infinity, Infinity, -Infinity, -Infinity]
          patches.set(id, [Math.min(box[0], x), Math.min(box[1], z), Math.max(box[2], x), Math.max(box[3], z)])
        }
      assert.equal(patches.size, n, name + ' lost a contact point')
    }
    for (let i = 0; i < pos.getCount(); i++) {
      const [x, y, z] = pos.getElement(i, [])
      const q = new Quaternion().fromArray(rot.getElement(i, []))
      const k = scale ? scale.getElement(i, [])[0] : 1
      if (node.getExtras().lod && name !== '路椅') tiers[level].set([name, x, z].join(), y + low * k)
      for (const [a, b, c, d] of patches.values()) {
        const v = new Vector3((a + c) / 2, low, (b + d) / 2).multiplyScalar(k).applyQuaternion(q)
        const { height, surface } = floor(x + v.x, z + v.z)
        const gap = y + v.y - height
        const label = name + ' ' + [x, z] + ' on ' + surface
        assert(gap <= 0.004 && gap >= -sink, label + ' vertical gap ' + gap)
        if (name === '路椅' || name === '公交车') assert(!softGround.test(surface), label)
        count++
      }
    }
  }
  assert.equal(tiers[0].size, tiers[1].size)
  for (const [id, top] of tiers[1]) assert(Math.abs(top - tiers[0].get(id)) < 0.009, 'Distance tier shift ' + id)
  console.log('Shoe, tyre, lamp and bench contacts checked', count)
}
export function checkForecourts(walker, nodes, places, layout, street, markings, forest) {
  const ground = floorProbe([...nodes, ...street], false, true)
  checkFootings(ground)
  checkStreetLevels(ground, street)
  checkRoots(forest, siteTrees, ground)
  checkLink(walker, ground)
  const floor = floorProbe(nodes)
  checkBeds(walker, floor)
  checkGarage(walker, floor)
  checkLaboratoryGrade(walker, floor)
  checkShore(walker, ground)
  checkLabPaths(walker, ground)
  checkWeather(walker, ground)
  checkPractice(walker, ground)
  checkPublicLab(walker, ground)
  checkSuyou(walker, ground)
  checkBay(walker, ground)
  checkInnerGrounds(walker, ground)
  checkPavingJoints(walker, ground)
  checkServiceRooms(walker, ground)
  checkSouthCourts(walker, ground)
  checkResidenceBays(walker, ground, nodes)
  checkTenth(walker, ground)
  checkAvenue(walker, ground)
  checkChaohaiPlanting(nodes, layout)
  checkMing(walker, ground, layout)
  checkOffice(walker, floor, ground)
  checkLecture(walker, floor, ground)
  checkOcean(walker, floor, ground)
  checkHumanities(walker, floor, ground)
  checkCanteen(walker, floor, ground)
  checkFifthParking(floor)
  checkTrackApron(walker, floor)
  checkStationWalk(walker, floor)
  checkCanalHeights(walker, floor)
  checkYuanHeights(walker, floor, layout)
  checkParkHeights(walker, floor)
  checkJoints(floor)
  for (const [x, z] of [
    [-76.42, -225.71],
    [-80.35, -224.63],
    [-43.38, -194.64],
  ]) {
    assert.equal(floor(x, z).surface, 'turf', 'Tree island at Food A ' + [x, z])
  }
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    for (const [x, z] of [
      [-50.34, -200.12 + 7.43 * t],
      [-49.08 + 7.64 * t, -205.26],
    ]) {
      const y = 0.643 - 0.56 * t
      const ground = floor(x, z)
      assert(
        !softGround.test(ground.surface) && Math.abs(ground.height - y) < 0.003,
        'Food A return surface ' + [x, z]
      )
      assert(Math.abs(walker.at(x, z) - y) < 0.001, 'Food A walking grade ' + [x, z])
    }
  }
  for (const [x, z] of [...treeWells, ...courtNineWells, ...westWells]) {
    assert(
      siteTrees.some(([u, v, kind]) => u === x && v === z && kind <= 4),
      'Unplanted tree well ' + [x, z]
    )
    assert.equal(floor(x, z).surface, 'garden', 'Missing tree well ' + [x, z])
  }
  const misplaced = siteTrees.filter(
    ([x, z]) =>
      inside([x, z], campusOutline) &&
      /^(paving|pavers|asphalt|concrete|solid|stone|lobbyFinish|pave)$/.test(floor(x, z).surface)
  )
  assert.equal(
    misplaced.length,
    0,
    'Trunks in hard surfaces ' +
      JSON.stringify(misplaced.slice(0, 10).map(([x, z]) => [x, z, floor(x, z).surface]))
  )
  checkFirstGallery(floor, walker)
  // Stair and pavement are distinct from the opening in the wall.
  for (const b of layout.buildings.filter((b) => b.kind === 'dorm' && b.eaves && !b.passage)) {
    const front = apartmentDoor(b)
    const at = (u, v) => sitePoint(front, u, v)
    for (const u of [-0.86, 0, 0.86])
      for (const [v, h] of apartmentSteps(b)) {
        const y = floor(...at(u, v)).height
        assert(Math.abs(y - h) < 0.002, 'A' + b.number + ' stair mesh at ' + v)
      }
  }
  checkGalleryMeshes(nodes, layout)
  // The grass and plaza apertures must both survive triangulation.
  for (const x of [402.34, 403.17, 404.55, 405.33])
    for (let z = 138.87; z <= 250.21; z += 0.19) {
      const p = floor(x, z)
      assert(
        Math.abs(p.height + 1.357) < 0.002 && p.surface === 'paving',
        'Covered lower stand aisle at ' + [x, z, p.surface, p.height]
      )
    }
  checkEastSteps(walker, floor)
  checkRoads(layout, floor)
  checkCrossings(walker, floor, street, markings)
  checkSpans(layout, walker, floor)
  checkOpenings(nodes, layout)
  checkLibrary(walker, floor)
  checkBanyue(walker, floor)
  checkNorthLawn(walker, floor)
  checkLookout(walker, floor)
  checkTerrace(walker, floor)
  const road = (id) => atlas.roads.find((row) => row[0] === id)[4]
  const hut = (u, v) => sitePoint(parkHut, u, v)
  // The two short rows point towards the paired side doors. The
  // longer curved one crosses a lawn, not a paved or asphalt road.
  const curved = engineeringFlags.map(({ u, v, yaw }) => [u, v, yaw])
  assert.deepEqual(
    [curved, ...endWalks].map((p) => p.length),
    [46, 18, 20]
  )
  for (const path of [curved, ...endWalks])
    for (let j = 0; j < path.length; j++) {
      const [u, v, yaw = 0] = path[j]
      for (const d of [-0.34, 0, 0.34]) {
        const p = atEngineering(u + d * Math.cos(yaw), v - d * Math.sin(yaw))
        assert.equal(floor(...p).surface, 'stone', 'Engineering flag ' + [j, d])
        assert.notEqual(walker.at(...p), null, 'Obstructed engineering flag ' + [j, d])
      }
      if (j > 0) {
        const [a, b] = path[j - 1]
        assert.match(
          floor(...atEngineering((a + u) / 2, (b + v) / 2)).surface,
          softGround,
          'Surfaced gap at ' + [a, b]
        )
      }
    }
  assert.equal(marineFlags.length, 45)
  for (let i = 0; i < marineFlags.length; i++) {
    const p = marineFlags[i],
      q = marineFlags[i + 1]
    for (const u of [-0.36, 0, 0.36]) {
      const at = sitePoint(p, u, 0)
      assert.equal(floor(...at).surface, 'stone', 'Broken flag near Marine ' + i)
      assert.notEqual(walker.at(...at), null, 'Obstructed flag near Marine ' + i)
    }
    if (q)
      assert.match(floor((p.x + q.x) / 2, (p.z + q.z) / 2).surface, softGround, 'Missing grass between flags ' + i)
  }
  for (const p of [
    [31.98, -140.21],
    [-4.33, -109.27],
    [20.86, -178.45],
  ])
    assert.match(floor(...p).surface, softGround, 'Lost Marine lawn ' + p)
  for (const [x, z] of moonWalk) {
    assert.equal(floor(x, z).surface, 'stone', 'Missing C stepping stone at ' + [x, z])
    assert.notEqual(walker.at(x, z), null, 'Blocked C stepping stone')
  }
  for (let i = 0; i < moonWalk.length - 2; i++) {
    const [x, z] = moonWalk[i],
      [u, v] = moonWalk[i + 1]
    assert(softGround.test(floor((x + u) / 2, (z + v) / 2).surface), 'C flags should cross the lawn')
  }
  for (const [x, z] of siteTrees) assert(!inside([x, z], lifeCourt), 'Tree on the life sciences apron')
  // E's forecourt must reach the west return and the foot of the
  // tower, with no ribbon of lawn separating it from the parking.
  for (const [x, z] of [
    [-359.702, 82.47],
    [-358.86, 85.935],
    [-360.09, 81.125],
    [-369.28, 80.177],
    [-359.477, 78.917],
  ])
    assert.equal(floor(x, z).surface, 'paving', 'Grass seam by E at ' + [x, z])
  for (const x of [-374.31, -368.36, -362.41])
    assert.equal(floor(x, 78.73).surface, 'asphalt', 'Parallel parking by E')
  for (const [x, z] of [
    [-347.27, 84.94],
    [-343.32, 106.59],
    [-355.48, 119.18],
    [-366.47, 123.44],
  ])
    assert(softGround.test(floor(x, z).surface), 'Lost E lawn ' + [x, z])
  for (let i = 0; i < 6; i++) {
    const angle = ((i + 0.5) * Math.PI) / 12
    const pt = (r) => [-359.9 + r * Math.sin(angle), 99.18 + r * Math.cos(angle)]
    assert.equal(walker.at(...pt(17.21)), null, 'E planter ' + i)
    assert(softGround.test(floor(...pt(19.17)).surface), 'Unexpected paving beyond E ' + i)
  }
  const paths = [
    ['Library south between beds', [32.15, 74.91], [32.15, 54.54], [22.1, 43.68]],
    ['South gallery approach', [8.01, 74.29], [8.01, 49.91], [0.9, 49.91]],
    ['East return door', [42.19, 52.4], [37.14, 37.1], [37.14, 31.49], [36.02, 30.77], [36.02, 28.26]],
    ['Library south east return', [42, 74.91], [42, 53.47], [31.09, 52.5]],
    ['Library south west return', [6.09, 74.68], [6.09, 53.87], [25.37, 53.87]],
    ['Reading side return', [-9.1, -63.51], [-9.1, -61.91], [2.2, -61.91], [2.2, -55.88], [8.66, -51.4]],
    ['Archive path to west landing', [-56.13, 29.49], [-45.47, 29.49], [-41.56, 26.69], [-24.39, 26.69]],
    ['West side slope', [-46.04, 18.29], [-42.61, 19.65], [-24.31, 19.65]],
    ['West platform behind the tree', [-27.32, 16.97], [-27.32, 32.51], [-29.53, 32.51]],
    ['Library north walk', [-38.85, -63.64], [5.04, -63.64], [18.71, -61.64]],
    [
      'Library north to main portal',
      [19.71, -62.49],
      [26.51, -46.16],
      [26.51, -17.62],
      [42.36, -9.71],
      [36.51, -3.86],
    ],
    ['Inside the library vestibule', [37.75, -5.1], [35.97, -3.32]],
    ['Sunken stair approach', [32.64, -32.76], [22.53, -32.76], [22.53, -22.13]],
    [
      'Upper terrace to the boards',
      [42.42, -51.83],
      [42.42, -54.65],
      [36.81, -60.27],
      [49.16, -60.27],
      [36.09, -73.34],
      [57.15, -73.34],
    ],
    ['North flower beds', [36.81, -60.27], [31.15, -65.95], [50.57, -65.95]],
    ['Lower promenade', [53.15, -51.83], ...arc(92, -52, 39.04, -1.638, -2.15, 22), [54.28, -73.21]],
    ['Flag east shoulder', [92, -52], ...road(-1898)],
    ['Flag from centre', [92, -52], atFlag(0, 1.01)],
    ['Dedication from the library', sitePoint(dedication, 0, 18), sitePoint(dedication, 0, 2.12)],
    ['Plaza inlet', [92, -52], sitePoint(inlet, 0, 33.2)],
    ['Upper promenade', ...plazaArc(35.81, 143, 268, 104)],
    ['West end of the waterfront', ...plazaArc(39.17, 225, 235.93, 17), [53.02, -73.58]],
    ['Eastern garden behind the flag', ...road(-1891).slice(-3), atFlag(0, -3.16)],
    ['West portal', [-79.41, -29.8], ...road(-1897), [-46, 29.49]],
    ['Life sciences court', [-261.58, 54.71], [-274.49, 52.55], [-305.27, 52.55]],
    ...[-1, 1].flatMap((s) => {
      const v = 52.54 + s * 8.723
      const wing = s < 0 ? 'C' : 'D'
      return [
        [
          'Return at ' + wing,
          [-295.23, 52.54 + s * 6.88],
          [-297.29, v],
          [-305.38, v],
          [-305.38, s < 0 ? 41.03 : 65.39],
        ],
        ['Return to portico from ' + wing, [-297.72, v], [-305.38, v], [-305.38, 52.54]],
        ...[-0.43, 0, 0.43].map((q) => ['Parallel approach at ' + wing + q, [-297.2, v + q], [-305.21, v + q]]),
        ...[1.46, 3.86, 5.67].map((q) => [
          'Forecourt cross strip ' + s * q,
          [-276.94, 52.54 + s * q],
          [-298.1, 52.54 + s * q],
        ]),
        ['Foot of ' + wing + ' stair', [-297.89, v], [-297.89, 52.54]],
      ]
    }),
    ['E entrance', [-354.68, 75.33], [-354.68, 90.29]],
    ['E side ramp', [-350.09, 85.64], [-350.09, 87.54], [-345.87, 87.54], [-345.87, 89.455], [-354.68, 89.455]],
    ...[-0.46, 0.46].flatMap((d) => [
      ['E ramp clearance ' + d, [-345.98, 89.455 + d], [-354.68, 89.455 + d]],
      ['E between the stands ' + d, [-354.68 + d, 75.33], [-354.68 + d, 90.29]],
    ]),
    ['From the bike stands to the return', [-354.68, 85.91], [-350.14, 85.91], [-350.14, 87.32], [-345.87, 87.32]],
    // These are cross sections, not the centre lines of paths. A walk
    // along either pavement used to miss a 9 to 29 cm grass seam.
    ...[
      [14.45, 594.51],
      [15.43, 519.92],
      [15.88, 443.98],
      [-90.96, 594.29],
      [-89.76, 518.84],
      [-89.38, 443.23],
    ].map(([x, z], i) => ['Court ' + (i + 6) + ' apron', [x, z - 2.7], [x, z + 1.58]]),
    ...waterPaths,
    ...practiceRoutes,
    ...suyouRoutes,
    ...bayRoutes,
    ...innerRoutes,
    ...roomRoutes,
    ...yardRoutes,
    ...bayWalks,
    ...labRoutes,
    ...avenueRoutes,
    ...aisleRoutes,
    ['Life Sciences B, clipped court', [-209.2, -142.3], [-182.94, -142.3]],
    [
      'Life Sciences B, outside the inset',
      [-206.95, -133.87],
      [-206.95, -151.39],
      [-183.45, -151.39],
      [-183.45, -136.7],
    ],
    ['Food B, under the west trellis', [-94.94, -147.11], [-94.94, -151.42], [-84.98, -151.42], [-84.98, -149.92]],
    ['Food B, under the east trellis', [-96.91, -145.964], [-73.87, -145.964], [-73.87, -143.57]],
    [
      'Food B, via both trellises',
      [-91.72, -152.98],
      [-91.72, -145.87],
      [-78.31, -145.87],
      [-78.31, -137.13],
      [-78.31, -132.16],
    ],
    ['Food B, eastern aisle', [-73.37, -153.34], [-73.37, -132.11], [-78.363, -132.11]],
    ['Food B, around the low room', [-96.59, -145.918], [-96.59, -135.32], [-100.58, -135.32]],
    [
      'Food B, curved walk',
      [-96.59, -135.32],
      [-90.496, -135.32],
      [-88.81, -135.441],
      [-87.24, -135.772],
      [-86.089, -136.345],
      [-85.04, -137.125],
      [-83.811, -138.647],
      [-82.649, -139.379],
      [-81.636, -139.675],
      [-80.627, -139.749],
      [-78.31, -139.749],
      [-78.31, -137.13],
    ],
    ['Court 12, paved edge', [-186.1, -415.13], [-166.83, -415.13]],
    ['Court 12, east edge', [-161.41, -415.13], [-142.93, -415.13]],
    ['Court 12, outside east fence', [-137.57, -415.16], [-137.57, -374.31]],
    ['South of the B pickup', [-214.52, -382.62], [-200.3, -382.62]],
    ['B pickup, east recess', [-197.17, -405.02], [-201.59, -405.02]],
    ['B pickup, route beside the road', [-200.56, -386.63], [-200.56, -410.54]],
    [
      'B pickup to court 12',
      [-200.66, -405.02],
      [-197.16, -405.02],
      [-197.16, -413.11],
      [-194.63, -416.81],
      [-192.67, -417.29],
      [-164.12, -417.29],
      [-164.12, -406.29],
    ],
    ...[-1, 1].map((side) => [
      'B002 and B003, cross passage ' + side,
      [-164.12, -406.29],
      [-164.12 + side * 15.33, -406.29],
    ]),
    ['Marine court, inner door', [-9.28, -142.52], [0.54, -142.52], [0.54, -136.15]],
    ['Marine court, canopy elbow', [-4.11, -135.61], [4.93, -135.61], [4.93, -145.05]],
    ...informationStairs.flatMap(([name, at, start, end]) =>
      [-0.57, 0.57].map((offset) => [name + ' ' + offset, at(offset, start), at(offset, end)])
    ),
    ...informationRoutes(),
    ['Information doors', atInformation(51.36, 0.71), atInformation(58.52, 0.71), atInformation(58.52, -20.305)],
    [
      'Information side passage',
      ...[
        [-20.81, -21.16],
        [10.43, -21.16],
      ].map((p) => atInformation(...p)),
    ],
    [
      'Training yard to lobby',
      ...[
        [-1.97, -52.95],
        [52.94, -52.95],
        [57.29, -38.23],
        [58.52, -20.305],
      ].map((p) => atInformation(...p)),
    ],
    ...[-11.64, -1.3, 8.3].map((v) => [
      'Aquatic forecourt ' + v,
      atBiology(-72.48 + 0.162 * v, v),
      atBiology(-51.34, v),
    ]),
    ...aquaticPaths(),
    ['Humanities east', [184.17, -455.86], [177.83, -455.86]],
    ['Humanities rear west', [129.92, -505.8], [129.92, -492.62]],
    ['Humanities rear east', [164.96, -505.8], [164.96, -492.62]],
    ['Humanities eastern lane', [182.82, -419.49], [182.43, -395.91], [181.12, -379.43]],
    ...officePaths(),
    ...lecturePaths(),
    [
      'Science tower to the second library',
      atOcean(0.4, 28.93),
      ...road(-1780).slice(2, 5),
      ...road(-2079).slice(0, 2),
      [145.6, -417.9],
      [145.6, -423.12],
    ],
    [
      'Science splitter to the ramp',
      ...[
        [0, 45],
        [-5.61, 52],
        [-6.11, 62.65],
        [-11.84, 62.65],
        [-24.57, 62.65],
      ].map((p) => atOcean(...p)),
    ],
    ...serviceRoutes(),
    ...sciencePaths(),
    ...libraryApproaches(),
    ...[-1780, -1781, -1782, -1783, -2076, -2077, -2079].map((id) => ['Science drive ' + id, ...road(id)]),
    ['Court 3 return', [247.3, 365.48], [247.3, 367.23]],
    ['Court 16 gate', [-140.12, 460.1], [-140.12, 466.11]],
    ['Court 16 west path', [-225.64, 487.15], [-220.04, 487.15]],
    ['Library west joint', [-40.84, 65.8], [-37.12, 65.8]],
    ['Postal counter', [38.57, 655.79], [38.57, 666.17]],
    [
      'Post to parcel',
      [38.57, 665.49],
      [38.57, 663.83],
      [50.97, 663.83],
      [50.97, 667.55],
      [59.6, 667.55],
      [64.7, 673.22],
      [65.98, 673.22],
    ],
    ['Postal side door', [50.46, 667.62], [56.18, 667.62], [60.89, 667.86]],
    ['Parcel return', [65.45, 673.22], [65.45, 681.42], [65.99, 681.42]],
    [
      'Apron behind court 12',
      [-197.11, -413.56],
      [-197.11, -424.34],
      [-181.19, -424.34],
      [-181.19, -421.46],
      [-158.49, -421.46],
    ],
    ...[-177.11, -171.89, -166.53].map((x) => ['North bay ' + x, [x, -420.73], [x, -422.14]]),
    ['Parcel centre corner', [64.28, 659.7], [64.28, 664.02]],
    ['East stair turn', [36.52, -170.4], [36.52, -169.56], [42.63, -169.56], [42.63, -162.17], [40.19, -162.17]],
    ['Classroom corner', atPond(51, 29.34), atPond(58.12, 29.34)],
    ['Water court east edge', atPond(56.06, 38.56), atPond(56.06, 68.94)],
    ['Teaching gallery stair', atPond(45.86, 33.18), atPond(45.86, 29.8)],
    ['Teaching quay', atPond(23.08, 28.91), atPond(23.08, 33.55), atPond(31.61, 33.55), atPond(31.61, 29.05)],
    ['Stone figure west', atPond(16.32, 71), atPond(16.32, 52.38), atPond(9.5, 52.38)],
    ['Stone figure centre', atPond(24.22, 71), atPond(24.22, 52.4)],
    ['Stone figure east', atPond(34.12, 71), atPond(34.12, 56.24)],
    ['Boarding from quayside', [-287.42, 500.27], [-275.45, 500.27]],
    [
      'Promenade to launching court',
      ...atlas.roads.find(([id, , , , line]) => id === 1378255905 && line.at(-1)[1] > 520)[4],
    ],
    ...[-0.59, 0, 0.59].map((d) => [
      'West gate through the planting ' + d,
      ...offset([...southCut].reverse(), d),
      atSouth(-55.77, 36.82),
      atSouth(-61.32, 32.5),
      atSouth(-62.86, 27.01),
      atSouth(-56.75, 27.01),
    ]),
    ...[-1.88, 0, 1.88].map((d) => ['South bays ' + d, ...offset(southRow, d)]),
    ...[-1.67, 0, 1.67].map((d) => [
      'From Zhixing Road around the field ' + d,
      ...offset([[406.57, 296], southJunction, ...southLoop.slice(1)], d),
    ]),
    ...[-1.03, 1.03].map((d) => ['Sixth teaching south return ' + d, ...offset(sixthReturn, d)]),
    ...[-1.5, 1.5].map((d) => [
      'North parking aisle ' + d,
      ...offset([[381.36, 130.01], ...bendDrive.slice(0, -1)], d),
    ]),
    ...[-2.16, -0.74, 0.68].flatMap((u) => [
      ['Approach to the north field gate ' + u, atBend(u, -14.06), atBend(u, -0.72)],
      ['Inside the north field gate ' + u, atBend(u, 0.72), atBend(u, 7.61)],
    ]),
    ...[-4.82, 5.92, 18.65].flatMap((v, i) =>
      [-1.36, 0, 1.36].map((d) => [
        'Sixth court aisle ' + [i, d],
        atSixth(-17.89, v + d),
        atSixth(i === 2 ? 12.02 : 18.95, v + d),
      ])
    ),
    ...[-0.61, 0.61].map((d) => [
      'Muhai approach ' + d,
      ...offset([atSixth(-28.52, -6.54), atSixth(-46.31, 0.91), atSixth(-50.14, 2.63)], d),
    ]),
    [
      'Muhai to activity centre',
      atSixth(-28.52, -6.54),
      atSixth(-46.31, 0.91),
      atSixth(-50.14, 2.63),
      atSixth(-50.14, 43),
      atSixth(-66.04, 51.39),
    ],
    [
      'Sixth court to clinic',
      atSixth(-17.84, 22.73),
      atSixth(0.3, 22.72),
      atSixth(7.54, 25.31),
      atSixth(-3.33, 38.32),
      atSixth(-8.28, 46.61),
    ],
    ['Arcade below the stand', [368.5, 176], [368.5, 213]],
    ['Library to Banyue promenade', ...toBridge, ...road(-1882), [140.12, -124.1]],
    ...[
      -3156,
      386836321,
      376546851,
      376546856,
      376532641,
      376532642,
      ...Array.from({ length: 11 }, (_, i) => -1883 - i),
    ].flatMap((id) =>
      [-0.42, 0, 0.42].map((side) => ['Walk ' + id + ' offset ' + side, ...offset(road(id), side)])
    ),
    ...[-1880, -2058, -1894, -1895, -1896].flatMap((id) =>
      [-0.4, 0, 0.4].map((side) => ['Ming bank ' + id + ' ' + side, ...offset(road(id), side)])
    ),
    ['Library west stair walk', ...road(376532798)],
    ['Square east walk', ...road(376532797)],
    ['Pond loop', ...arc(-126.6, 741, 56.42, 0, TAU, 174)],
    ['Dorms to pond', [-68.1, 658.88], [-68.1, 676.64], [-96.73, 709.13]],
    ['Hut entrance', ...road(-1881), hut(-8.91, 3.11), hut(-0.44, 3.11), hut(-0.44, 2.37)],
    ['Equipment access', hut(-9.36, 2.55), hut(-8.21, -5.43), hut(-5.54, -5.43)],
    ...[
      1378255890, 1378255891, 1378255893, 1378255894, 1378255895, 1378255902, 1378255909, 1378255910, 1378255911,
      1378255896,
    ].map((id) => ['Park path ' + id, ...road(id)]),
    ...[-1910, -1911].map((id) => ['Divided lab approach ' + id, ...road(id)]),
    ['Inner lab doors', [-98.41, 240.25], [-48.41, 240.25], [5.93, 241.25]],
    ...[-57.85, -39.64].map((x) => ['Lab south side ' + x, [x, 275.49], [x, 292.4]]),
    ['Across Xuehai', [-48.89, 266], [-48.61, 300.21], [-47.8, 331.63]],
    [
      'Lab to second dining hall',
      [-57.87, 275.68],
      [-57.87, 292.41],
      [-65.19, 292.41],
      [-65.19, 308.5],
      [-47.45, 308.5],
      [-47.45, 334.28],
      [-49.67, 342.7],
      [-49.67, 360.3],
      [-48.41, 361.86],
      [-47.88, 398.82],
    ],
    ['Haixing to tower', [129.65, 415.5], [129.65, 381.1]],
    ['North of the west court island', [65, 345.29], [81.7, 345.29], [85.75, 349.56]],
    ['South of the west court island', [65, 355.63], [81.7, 355.63], [85.75, 349.56]],
    ['West wing side entrance', [85, 355.73], [85, 364.6]],
    ['Courtside porch', [65.82, 330.61], [74.12, 330.61]],
    ['West landing return', [100.15, 360.57], [100.15, 354.32]],
    [
      'Pool approach along the ramp',
      inGym(-53, -10.41),
      inGym(-21.34, -10.41),
      inGym(-21.34, -48.71),
      inGym(1.78, -48.71),
    ],
    ...[14.08, 22.1, 30.12, 38.14].map((z) => ['West hall ' + z, inGym(-55.1, z), inGym(-42.11, z)]),
    ['Below west overhang', inGym(-44.78, 3.26), inGym(-44.78, 49.78)],
    ...[-21.43, -9.84, 2.22, 13.84].map((z) => ['East hall ' + z, inGym(49.81, z), inGym(46.85, z)]),
    ['Along lower wing', inGym(49.76, -26.37), inGym(49.76, 17.96)],
    ...[-23.6, -17.49, -11.6].map((z) => ['Gym under canopy ' + z, inGym(-13.43, z), inGym(1.43, z)]),
    ['Around the colonnade', inGym(-5.2, 1.18), inGym(-5.2, -32.28), inGym(42.1, -32.28)],
    ['Pool landing to covered stair', inGym(1.15, -48.71), inGym(1.15, 2.06)],
    ['Gym south exit', inGym(1.24, 61.96), inGym(1.24, 56.78)],
    ['Gym annex', inGym(6.75, 53.78), inGym(16.16, 53.78), inGym(16.16, 51.32)],
    ['Pool steps facing the gym', inGym(1.78, -29.19), inGym(1.78, -48.71)],
    ['Pool steps from the side', inGym(-15.85, -30.33), inGym(-15.85, -44.06), inGym(1.78, -44.06)],
    ['Pool doors along the gallery', inGym(1.78, -48.71), inGym(39.765, -48.71), inGym(39.765, -92.49)],
    ['Pool end door', inGym(29.02, -41.18), inGym(29.02, -48.71), inGym(34.32, -48.71)],
    ['Pool rear walk', inGym(-18.39, -92.87), inGym(-18.39, -86.84), inGym(-14.55, -86.84)],
    ...[-0.63, 0, 0.63].map((d) => [
      'Activity east path ' + d,
      ...offset(grovePath, d).map(([u, v]) => atCentre(u, v)),
    ]),
    ...[-8.61, 0.41, 6.27, 17.18].map((u) => [
      'Zhixing to activity centre ' + u,
      atCentre(u, 48.4),
      atCentre(u, 21.57),
      atCentre(10.39, 20.14),
      atCentre(7.35, 11.04),
      atCentre(7.35, 1.44),
    ]),
    ['Activity centre below drum', [297.59, 322.84], [297.59, 311.96]],
    ['Activity centre south east', [349.73, 322.84], [349.73, 306.67]],
    ['Activity centre south west', [333.1, 322.84], [332.73, 313.31], [326.76, 313.17], [326.76, 306.67]],
    [
      'Third canteen crossing',
      [37.71, -341.29],
      [30.12, -354.25],
      [9, -361.98],
      [-6.3, -364.92],
      [-17.78, -366.67],
      [-17.78, -373.36],
    ],
    ['Third canteen west court', [-74.1, -414.44], [-58.62, -414.44], [-58.87, -395.91], [-39.13, -395.91]],
    [
      'Ocean building to third canteen',
      [42, -392.03],
      [34.87, -389.72],
      [25.37, -386.98],
      [22.18, -389.33],
      [19.74, -390.91],
      [10.82, -386.04],
    ],
    ['Third canteen east landing', [28.88, -381.41], [24.12, -390.13], [20.27, -392.01], [10.82, -386.04]],
    ['Third canteen shop', [-59.25, -352.23], [-39.04, -352.23], [-39.04, -360.52]],
    ['Third canteen service', [-32.123, -454.77], [-32.123, -423.13]],
    [
      'Third canteen upper floor',
      [-17.78, -364.16],
      [-17.78, -372.47],
      [-10.42, -372.47],
      [-10.42, -375.65],
      [7.12, -375.65],
    ],
    ['Second canteen south', [-48.55, 395], [-48.55, 349.4], [-56.45, 349.4]],
    ['Second canteen upper', [-47.45, 327.69], [-62.54, 327.69], [-62.54, 341.66]],
    ['Second canteen, court side', ...road(1507641502)],
    ['Second canteen, through walk', ...road(-1912)],
    ...[-52.21, -47.19].map((x) => ['Second canteen side aisle ' + x, [x, 330.91], [x, 390.15]]),
    ['Between the public lab and Chaohai Road', [44.57, 137.18], [44.57, 287.08]],
    ['First canteen east from the residences', atFirst(72.03, 2), atFirst(57.11, 2)],
    ['First canteen delivery yard', atFirst(65.33, -26.47), atFirst(51.42, -25.025)],
    ['First canteen ramp', atFirst(-27.5, 9.66), atFirst(-11.14, 9.66), atFirst(-11.14, 0), atFirst(-2.15, 0)],
    ['First canteen north doors', atFirst(-29.07, -7.38), atFirst(-10.86, -7.38), atFirst(-10.86, -9.17)],
    ['First canteen undercroft', atFirst(-9.56, 10.96), atFirst(2.41, 10.96), atFirst(2.41, 9.91)],
    ['Canteen bike return', [70.11, 356.04], [70.11, 366.1]],
    ['Canteen to the crosswalk', [65.71, 329], [65.33, 365.73], [64.96, 387.25], [65.11, 395.74]],
    ...[68.89, 69.36, 69.83].map((x) => ['Canteen cycle aisle ' + x, [69.54, 339.82], [x, 365.73], [x, 395.55]]),
    ['Court 16 east return', [-143.23, 441.61], [-153.03, 441.61], [-153.03, 434.27], [-157.29, 434.27]],
    ['Court 16 west apron', [-229.21, 445.18], [-229.21, 469.35]],
    [
      'West field south opening',
      [-226.91, 415.75],
      [-222.09, 415.75],
      [-221.83, 417.91],
      [-157.08, 417.91],
      [-157.08, 411.4],
    ],
    ['Basketball court west walk', [-222.08, 317.44], [-222.08, 417.94]],
    ['Lane around court 16', [-157.42, 429.09], ...trackTurn, [-224.02, 471.85]],
    ...[-1.18, 1.18].map((s) => ['West apron to boathouse ' + s, ...offset(boatPath, s)]),
    ['Suyou west', [-43.17, 165.97], [-29.54, 166.17]],
    [
      'Between Life Sciences B and Food B',
      [-167.75, -142.42],
      [-159.72, -137.597],
      [-139.45, -137.597],
      [-135.46, -137.597],
      [-120.816, -137.597],
      [-118.449, -142.19],
      [-106.9, -142.19],
    ],
    [
      'Across the planted avenue',
      [-48.07, -154.26],
      [-39.41, -154.26],
      [-36.08, -154.26],
      [-36.08, -150.55],
      [-30.93, -150.55],
    ],
    [
      'Marine west ramp',
      [-30.93, -150.55],
      [-23.27, -150.55],
      [-23.27, -144.54],
      [-23.27, -140.28],
      [-15.88, -140.28],
    ],
    ['North wing from avenue', [-39.41, -160.82], [-26.98, -160.82]],
    ['South wing from avenue', [-42.11, -121.11], [-26.98, -121.11]],
    ...[-0.72, 0, 0.72].map((side) => [
      'Back of Fifth teaching ' + side,
      ...offset(
        [
          [154.3, -328.3],
          [149.13, -326.81],
          [143.32, -326.15],
        ],
        side
      ),
    ]),
    ['Rear hall from service drive', [109, -300.91], [124.95, -305], [131.55, -302.63]],

    ...[-1.08, 0, 1.08].flatMap((side) => [
      [
        'From the crossing to the Fifth portal ' + side,
        [159.23 + side, -368.14],
        [158.72 + side, -295.8],
        [158.72 + side, -277.62],
      ],
      [
        'Fifth parking bend ' + side,
        ...offset(
          [
            [159.31, -356.3],
            [185.73, -355.02],
            [207.78, -351.7],
            [226, -347.11],
            [245.74, -339.96],
            [251.3, -337.41],
          ],
          side
        ),
      ],
    ]),
    ['Fifth west from Yangpu Road', [113.77, -254.34], [109.87, -266.69]],
    ['IT from Yangpu Road', [207.07, -252.64], [211.29, -264.88]],
    ['AIEN from south', [97.31, -298.04], [93.26, -310.33]],
    ...[-1, 1].map((s) => [
      'From lake around planting ' + s,
      [158.75 + 4.21 * s, -260.48],
      [158.75 + 4.21 * s, -274.64],
      [158.75, -276.42],
      [158.75, -297.15],
    ]),
    ...[-1, 1].map((s) => ['Glass corner ' + s, ...[4.1, -1.56].map((v) => atCorner(s * 5.29, v))]),
    ...[-0.39, 0, 0.39].map((d) => [
      'Marine return beside the walls ' + d,
      ...offset(
        [[30.68, -136.93], [30.68, -133.21], [31, -130.98], [31, -126.75], [31.12, -122.21], atCorner(5.29, 3.76)],
        d
      ),
    ]),
    ['Marine east porch', [44.82, -162.87], [42.03, -161.95], [23.11, -161.95]],
    ['Food B east entrance', [-47.53, -150.06], [-69.75, -150.06]],
    ...[-0.476, 0, 0.476].flatMap((d) => [
      ['Food B palms, north ' + d, [-139.28, -147.569 + d], [-118.894, -147.569 + d], [-118.894, -142.19]],
      ['Food B palms, south ' + d, [-139.33, -137.601 + d], [-119.785, -137.601 + d], [-119.785, -142.19]],
      [
        'Food B avenue ' + d,
        [-48.309, -153.273 + d],
        [-57.41, -153.273 + d],
        [-57.41, -149.935],
        [-68.83, -149.935],
      ],
    ]),
    ['Food B covered cycles', [-121.738, -148.087], [-115.812, -148.087]],
    ...[-2.36, 0, 2.36].map((d) => [
      'Food B, under the gallery ' + d,
      [-118.19, -187.84 + d],
      [-105.41, -187.61 + d],
      [-83.83, -187.21 + d],
    ]),
    ...[-0.67, 0, 0.67].map((d) => [
      'Food B, blue crossing ' + d,
      [-47.719 + d, -179.16],
      [-47.719 + d, -183.589],
      [-49.464 + d, -188.353],
      [-49.464 + d, -193.52],
    ]),
    [
      'Between Life Sciences A and B',
      [-166.514, -197.4],
      [-166.514, -187.75],
      [-174.33, -187.75],
      [-174.136, -171.8],
    ],
    ['Life A courtyard', [-165.52, -188.43], [-123.12, -188.43]],
    ...[-0.7, 0, 0.7].flatMap((d) => [
      ['Engineering A forecourt ' + d, atEngineering(-29.3, 0.17 + d), atEngineering(-20.27, 0.17 + d)],
      ['Engineering B diagonal ' + d, atEngineering(2.92 + d, 74.47), atEngineering(2.92 + d, 51.83)],
      ['Engineering B south ' + d, [15.79 + d, -172.4], [15.79 + d, -198.94]],
      ['Engineering through the arcade ' + d, atEngineering(-1.32, 23.73 + d), atEngineering(29.83, 23.73 + d)],
    ]),
    ['Engineering B ramp', atEngineering(-1.92, 72), atEngineering(-1.92, 52.55), atEngineering(2.92, 52.55)],
    ['Beneath the engineering link', [9.5, -195.74], [9.5, -171.52]],
    ['Food A arch', [-65.27, -205.26], ...bustWalk],
    ['Food A from the avenue', [-50.34, -187.4], [-50.34, -205.26], [-65.25, -205.26]],
    [
      'Below the lecture room',
      [-122.11, -218.5],
      [-113.21, -218.55],
      [-101.58, -225.76],
      [-94.74, -227.42],
      [-89.1, -227.42],
      [-89.1, -218.32],
      [-50.67, -218.32],
    ],
    ['C west bend', ...westBend],
    ['C east bend', ...eastWalk, atEngineering(-26.21, 0.17)],
    ['Engineering garden', ...gardenApproach],
    ...[-59.24, -50.67].flatMap((x) =>
      [-0.72, 0, 0.72].map((d) => ['Food garden ' + [x, d], [x + d, -218.16], [x + d, -205.26]])
    ),
    ['Food C drive', [-48.28, -275.83], [-48.28, -253.24]],
    ['Haixing stage', [91.3, 417.92], [174.68, 417.92]],
  ]
  for (let u = -2.96; u <= 1.51; u += 0.09)
    assert.equal(walker.at(...atBend(u, 0)), null, 'Walked through closed north field gate ' + u)
  const ting = bridgeProfiles(layout).bridges.find((b) => b.id === 'ting')
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      const at = (u, v) => sitePoint(ting, u * s, v * side)
      for (const offset of [-0.44, 0, 0.44])
        paths.push([
          'Tingtao shelter ' + [s, side, offset],
          at(14.86, 7.05),
          at(18.32 + offset, 7.05),
          at(18.32 + offset, 11.91 + offset),
          at(20.31, 11.91 + offset),
        ])
      for (const p of [
        [16.79, 10.37],
        [19.85, 13.45],
        [16.79, 11.91],
        [18.32, 13.45],
      ])
        assert.equal(walker.at(...at(...p)), null, 'Tingtao column or rail ' + p)
    }
  // Check the public footways as well as the short paths inside each gate.
  for (const stair of lookoutStairs) {
    const { s } = stair
    paths.push([
      'Photo court to stairs ' + s,
      atMotto(0, 14.62),
      atMotto(0, 7.54),
      atMotto(s * 16, 8.88),
      atMotto(s * 23.5, 6.81),
      atMotto(s * 23.5, -4),
      atMotto(...stairPoint(stair, 0, stairLength + 0.88)),
    ])
  }
  const one = (u, v) => sitePoint(gateOne, u, v)
  paths.push(
    [
      'West walk from Gate 1 to the motto wall',
      one(-11.04, -5),
      one(-15.53, -15.5),
      one(-14.05, -29.97),
      one(-9.12, -48.62),
      one(-9.04, -80.09),
      atMotto(-8.62, 31.42),
      atMotto(-11.51, 29.98),
      atMotto(-23.27, 28.74),
      atMotto(-21, 13.59),
      atMotto(0, 14.81),
    ],
    [
      'East walk from Gate 1 to the motto wall',
      one(11.04, -5),
      one(12.16, -19.46),
      one(6.43, -46.49),
      one(7.07, -82.84),
      atMotto(12.37, 29.92),
      atMotto(29.21, 29.12),
      atMotto(29.42, 14.12),
      atMotto(0, 15.27),
    ],
    [
      'Lower promenade behind the motto wall',
      ...[
        [-25.42, -7.67],
        [-18.4, -13.77],
        [-11.4, -18.61],
        [-7.62, -19.84],
        [0, -20.37],
        [6, -19.29],
        [10.87, -18.44],
        [15.5, -17.92],
        [20.87, -14.99],
        [24.12, -11.22],
        [25.9, -6.14],
      ].map(([u, v]) => atMotto(u, v)),
    ]
  )
  const two = (u, v) => sitePoint(sideGates.two, u, v)
  const three = (u, v) => sitePoint(sideGates.three, u, v)
  const four = (u, v) => sitePoint(sideGates.four, u, v)
  const five = (u, v) => sitePoint(sideGates.five, u, v)
  for (const s of [-1, 1]) {
    paths.push(
      [
        'Ganlan to canopy ' + s,
        two(s * 6.75, 25.55),
        two(s * 6.61, 21.5),
        two(s * 2.84, 15.21),
        two(s * 2.84, -8.71),
      ],
      [
        'North lobby apron ' + s,
        two(s * 16.18, -5.91),
        two(s * 5.83, -5.91),
        two(s * 5.83, -6.89),
        two(s * 4.97, -8.66),
      ],
      ['From Fuxing lodge ' + s, three(s * 4.34, -10.93), three(s * 4.34, 17.88), three(s * 8.1, 21.13)],
      ['Grade along fourth entrance ' + s, four(s * 3.21, -8.97), four(s * 3.21, 14.39)]
    )
  }
  paths.push(
    ['Wind and rain hall to gate', four(-13.99, -6.21), four(-3.59, -4.96), four(-3.74, 2.28)],
    [
      'Under the fourth gate canopy',
      four(5.89, -4.8),
      four(5.89, 7.51),
      four(9.9, 11.59),
      four(12.67, 13.48),
      four(26.71, 13.56),
    ],
    [
      'Public side of the fourth gate lodge',
      four(-19.4, 1.18),
      four(-13.02, 6.23),
      four(-8.44, 9.56),
      four(-4.21, 11.17),
      four(2.74, 11.17),
      four(3.21, 15.43),
      four(6.63, 18.61),
      four(9.43, 20.37),
    ],
    [
      'Between the shops and Shangyuan',
      four(3.21, 15.43),
      four(6.63, 18.61),
      four(9.43, 20.37),
      four(13.71, 22.12),
      four(18.81, 27.79),
    ],
    [
      'Shangyuan to the bus station',
      ...[
        [27.2, -9.53],
        [27.2, 9.79],
        [32.41, 10.93],
        [38.47, 11.96],
        [52.26, 12.54],
        [58.61, 12.96],
        [85.24, 14.18],
      ].map(([u, v]) => fromJunction(u, v)),
    ],
    ['Bus station corner to the platform', fromJunction(54.33, 11.98), fromJunction(54.33, 27.17)],
    [
      'Across the bus station drive',
      ...[
        [27.2, 9.79],
        [23.69, 11.15],
        [19.82, 14.62],
        [14.9, 19.54],
        [10.56, 20.92],
        [7.43, 23.29],
        [6.78, 24],
        [-13.57, 24],
      ].map(([u, v]) => fromJunction(u, v)),
    ],
    [
      'Approach from the Gate 3 name stone',
      three(8.44, 30.7),
      three(6.3, 19.9),
      three(4.34, 17.88),
      three(4.34, -10.93),
    ],
    ['Far side of the junction', fromJunction(6.78, 24), fromJunction(5.46, 31.29), fromJunction(4.8, 41.62)]
  )
  for (const { u, near, far } of ganlanWalks) {
    for (const k of [-1.79, 0, 1.79])
      paths.push(['Ganlan refuge ' + u + ' ' + k, two(u + k, near - 7.82), two(u + k, far + 7.69)])
    paths.push([
      'Gate 2 to Ganlan ' + u,
      two(Math.sign(u) * 5.24, 14.91),
      two(Math.sign(u) * 10.61, 22.33),
      two(u, near - 7.35),
    ])
  }
  paths.push(['Far side of Ganlan Road', two(-26.42, 73.47), two(23.84, 73.47)])
  paths.push(['Across the former median', two(0, 22.31), two(2.41, 74.49)])
  const { u: zebraU, v: zebraV } = shangyuanZebra
  paths.push(
    ['Gate 5 from Zhixing', five(-0.68, -39.98), five(-0.43, -3.43), five(0, -0.67)],
    ['From the arcade to Gate 5', five(-32, 7.42), five(-16.19, 7.42), five(-14.48, 2.89), five(0, 2.89)],
    ['Shangyuan to the curve', five(zebraU, zebraV + 8), five(zebraU, 16.68), five(0, 13.36), five(0, 1.98)],
    ['Between the two crossings', five(-4.32, 7.51), five(4.21, 7.51), five(6.42, 13.59), five(zebraU, 17.34)]
  )
  const six = atSixthGate
  for (const d of [-0.41, 0.41]) {
    paths.push(
      [
        'Main gate west approach ' + d,
        one(-13.12 + d, 40.27),
        one(-12.91 + d, 26.52),
        one(-12.83 + d, 14.32),
        one(-9.61 + d, 9.18),
      ],
      ['Main gate east approach ' + d, one(10.36 + d, 40.27), one(10.67 + d, 26.52), one(9.61 + d, 9.18)],
      [
        'Forecourt to gym through grove ' + d,
        six(8.79, 6.7),
        six(8.79, -5.94 + d),
        six(11.96 + d, -5.94 + d),
        six(12.67 + d, -8.46),
        six(12.95 + d, -29.17),
        six(13.61 + d, -38.42),
        six(17.24 + d, -43.6),
        six(21.75 + d, -47.91),
        six(44.66, -47.91),
        inGym(-55, -10.41),
        inGym(-28.47, -10.41),
        inGym(-28.47, -13.22),
      ],
      [
        'Forecourt to crescent ' + d,
        six(-8.79, 6.7),
        six(-8.79, -5.91 + d),
        six(-14.67, -5.91 + d),
        six(-21.73, -8.31 + d),
        six(-19.28, -11.98 + d),
        six(-9.03, -31.68 + d),
        [524.3, 152.42],
      ],
      ['Inside Gate 6 to gym crossing ' + d, six(-8.56, -38.42 + d), six(13.61, -38.42 + d)],
      ['East stand across verge ' + d, six(-4.1, -26.94 + d), six(-12.72, -26.94 + d), six(-14.97, -31.99)]
    )
  }
  for (const s of [-1, 1]) {
    paths.push(
      ['Outer pedestrian lane ' + s, six(s * 8.79, 24.3), six(s * 8.79, -6.04)],
      ['Tactile walk ' + s, six(s * 7.65, 24.3), six(s * 7.65, 6.42), six(s * 7.03, 5.32), six(s * 7.03, -5.96)]
    )
    assert.equal(walker.at(...six(s * 7.86, 0)), null, 'Gate 6 divider')
  }
  // Each numbered building must have a paved line from the saved
  // pedestrian view to within one stride of the threshold. Landscape
  // and panorama targets can legitimately look across water or grass.
  const arrivals = new Set([
    'heart',
    'entrance',
    'librarySouth',
    'readingGallery',
    'readingReturn',
    'libraryWest',
    'libraryNorth',
    'archive',
    'living',
    'lifeB',
    'aine',
    'it',
    'c5',
    'c6',
    'sixthGallery',
    'clinic',
    'standWest',
    'standEast',
    'sharedRound',
    'sharedLane',
    'sharedSouth',
    'a22',
    'humanitiesWest',
    'humanitiesRear',
    'thirdRamp',
    'infoYard',
    'aquaticNorth',
    'oceanRamp',
    'trainingSlope',
    'b26',
    'fourteenSteps',
    'b24',
    'b25',
    'a79',
    'firstSteps',
    'firstEast',
    'marineSteps',
    'marineEast',
    'north16',
    'stadiumStair',
    'class',
    'hall',
    'north',
    'west',
    'admin',
    'b14',
    'firstCourt',
    'firstTurn',
    'secondShore',
    'secondStair',
    'secondLink',
    'secondBlue',
    'thirdArch',
    'fourthArch',
    'thirdSide',
    'fourthSide',
    'thirdMoon',
    'adminCourt',
    'adminRamp',
    'gym',
    'new',
    'marine',
    'garden',
    'ship',
    'wharf',
    'sports',
    'basket',
    'two',
    'three',
    'four',
    'five',
    'junction',
    'motto',
    'crosswalk',
  ])
  for (const { id, title, walk } of places) {
    if (!walk || (!arrivals.has(id) && !/^b\d+$/.test(id))) continue
    const [x, z, u, v] = walk
    const t = 1.68 / Math.hypot(u - x, v - z)
    paths.push([title, [x, z], [u + t * (x - u), v + t * (z - v)]])
    if (id === 'c5')
      for (const side of [-0.58, 0.58])
        paths.push([
          'Five portal ' + side,
          ...offset(
            [
              [x, z],
              [u, v],
            ],
            side
          ),
        ])
  }
  for (const [x, z, w, d] of basins) {
    const sign = Math.sign(x)
    for (const offset of [0.31, 1.03]) {
      const loop = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ].map(([i, j]) => inCourt(x + i * (w / 2 + offset), z + j * (d / 2 + offset)))
      paths.push(['Teaching fountain ' + sign + ' at ' + offset, ...loop])
    }
  }
  for (const s of [-1, 1]) {
    paths.push([
      'Gate 1 booth ' + s,
      ...[
        [11.04, -5],
        [11.04, 1.47],
        [9.61, 9.18],
      ].map(([x, z]) => sitePoint(gateOne, s * x, z)),
    ])
    paths.push([
      'Theatre ring walk ' + s,
      ...[
        [31, 65.46],
        [22.47, 43.24],
        [20.63, 37.5],
        [14.46, 36.84],
        [9.4, 31.8],
      ].map(([x, z]) => sitePoint(theatreSite, x * s, z)),
    ])
  }
  for (const entry of theatreDoors) {
    const at = (x, z) => sitePoint(theatreSite, ...sitePoint(entry, x, z))
    paths.push(['Theatre wing ' + [entry.s, entry.i], at(0, 8.51), at(0, 1.09)])
  }
  for (const yaw of [-1.935, 1.298]) {
    const at = (u, v) => sitePoint({ x: -126.6, z: 741, yaw }, u, v)
    for (const u of [-1, 0, 1]) paths.push(['Jetty ' + yaw + ' ' + u, at(u, 56.41), at(u, 43.1)])
    for (const sign of [-1, 1]) {
      assert.equal(walker.at(...at(sign * 2.21, 46.35)), null, 'Jetty guard')
      assert.equal(walker.at(...at(sign * 3.61, 46.35)), null, 'Water beside jetty')
    }
    assert.equal(walker.at(...at(0, 42.24)), null, 'Jetty end')
    assert.equal(walker.at(...at(0, 41.29)), null, 'Water beyond jetty')
  }
  for (const pt of [
    [-126.6, 791.65],
    [-177.4, 741],
    [-76.4, 741],
  ]) {
    const { surface, height } = floor(...pt)
    assert.equal(surface, 'garden', 'Planted shoreline bed ' + pt)
    assert(height < -0.23 && Math.abs(walker.at(...pt) - height) < 0.002, 'Bank below the ring ' + pt)
  }
  for (const [x, z] of [
    [-5.25, -149.56],
    [8.54, -139.46],
    [-6.4, -135.61],
    [-0.84, -131.77],
    [-128.87, -142.27],
    [-92.08, -141.87],
    [-96.476, -149.79],
    [-87.76, -132.47],
    [-78.14, -151.76],
    [-74.961, -137.684],
    [-152.72, -145.63],
    [-152.87, -143.74],
    [-150.13, -144.11],
    [-149.38, -142.42],
  ]) {
    assert.equal(floor(x, z).surface, 'garden', 'Faculty court bed ' + [x, z])
    assert.equal(walker.at(x, z), null, 'Faculty court planter ' + [x, z])
  }
  for (const [x, z] of [
    [-107.18, -191.91],
    [-103.64, -181.196],
    [-88.93, -149],
    [-93.751, -153.84],
    [-85.883, -148.316],
    [-80.873, -143.476],
    [-76.645, -137.13],
    [-108.96, -148.73],
    [-108.96, -135.65],
    [3.46, -136.98],
    [-4.61, -136.98],
    [8.4, -131],
    [-97.964, -142.2],
    [-182.1, -134.72],
    [-181.95, -141.52],
    [-150.93, -142.42],
  ])
    assert.equal(walker.at(x, z), null, 'Walked through a post or court wall ' + [x, z])
  for (const [x, z] of [
    [10, -131.21],
    [-99.86, -142.2],
    [-94.22, -132.49],
    [-182.1, -133.44],
    [-180.55, -141.76],
  ])
    assert.equal(walker.at(x, z, true), null, 'Spawn inside a stair bay or entrance return ' + [x, z])
  for (const side of [-1, 1]) {
    for (const [dx, z, top] of [
      [1.16, -411.57, 0.223],
      [1.16, -411.25, 0.363],
      [1.16, -410.79, 0.503],
      [0, -409.33, 0.503],
      [12.1, -406.29, 0.503],
      [5.36, -403.62, 0.503],
      [6.74, -403.14, 0.503],
      // Across the edge of the sill and along the aisle, each
      // 36 cm tread should be fully supported at the same height.
      [14.065, -405.68, 0.608],
      [14.395, -405.68, 0.503],
      [14.755, -405.68, 0.363],
      [15.115, -405.68, 0.223],
      [14.065, -406.29, 0.503],
      [14.395, -406.29, 0.503],
      [14.755, -406.29, 0.363],
      [15.115, -406.29, 0.223],
    ]) {
      const x = -164.12 + side * dx
      assert(Math.abs(floor(x, z).height - top) < 0.003, 'Court 12 surface ' + [x, z])
      assert(Math.abs((walker.at(x, z) ?? -1) - top) < 0.001, 'Court 12 walking height ' + [x, z])
    }
  }
  for (const [x, z, level] of [
    [-105.07, -449.02, 0.908],
    [-151.975, -405.64, 0.608],
    [-176.265, -405.64, 0.608],
  ]) {
    assert(Math.abs(floor(x, z).height - level) < 0.002, 'Graduate threshold surface ' + [x, z])
    assert(Math.abs((walker.at(x, z) ?? -1) - level) < 0.002, 'Graduate threshold step ' + [x, z])
  }
  assert.equal(walker.at(41.35, 664.917), null, 'Postal box')
  assert.equal(walker.at(69.08, -29.08), null, 'Dedication stone')
  for (const [i, ramp] of residenceRamps(layout).entries()) {
    for (const side of [-0.25, 0, 0.25]) {
      const route = residenceCircuit(ramp, side)
      for (const [x, z, h] of route.slice(1, -1))
        assert(Math.abs(floor(x, z).height - h) < 0.002, 'Dorm ramp mesh ' + [i, side, x, z])
      paths.push(['Dorm ramp ' + i + ' ' + side, ...route])
    }
  }
  for (const [name, ...samples] of shopEntrances(layout)) {
    for (const [x, z, h] of samples)
      assert(Math.abs(floor(x, z).height - h) < 0.002, name + ' surface at ' + [x, z])
    paths.push([name, ...samples])
  }
  checkNewCourts(layout, walker, floor, ground, paths)
  paths.push(...streetPaths())
  for (const [label, ...route] of graduateRoutes()) {
    for (const [x, z, y] of route)
      if (y !== undefined) assert(Math.abs(floor(x, z).height - y) < 0.002, label + ' tread ' + [x, z, y])
    paths.push([label, ...route])
  }
  for (const x of [-187.67, -258.07]) {
    for (const [u, v] of [
      [-22, 1.12],
      [-16.13, -6.44],
      [1.15, -7.14],
      [0.61, 5.12],
    ]) {
      const hit = floor(x + u, -336.84 + v)
      assert.equal(hit.surface, 'lawn', 'Court lawn ' + [x, u, v])
      assert(Math.abs(hit.height - 0.074) < 0.002, 'Court soil level ' + [x, u, v])
    }
    for (const v of [-4.46, -1.37, 1.19, 4.88])
      assert.equal(walker.at(x - 25.66, -336.84 + v), null, 'West fence ' + [x, v])
    for (const v of [-11.42, -12.83, -14.29])
      assert.equal(walker.at(x + 26.77, -336.84 + v), null, 'Closed iron gate ' + [x, v])
  }
  for (let i = 0; i < 6; i++)
    for (const p of trainingSteps(i))
      assert(Math.abs(floor(...p).height - 0.083 - 0.147 * (i + 1)) < 0.002, 'Training step mesh ' + i)
  for (const side of [-0.211, 0, 0.211]) {
    const north = fourteenCircuit(side)
    for (const [x, z, h] of north.slice(2))
      assert(Math.abs(floor(x, z).height - h) < 0.002, 'Court 15 ramp mesh ' + [x, z])
    paths.push(['Court 15 east ramp ' + side, ...north])
    const entry = twelveCircuit(side)
    for (const [x, z, h] of entry.slice(1))
      assert(Math.abs(floor(x, z).height - h) < 0.002, 'Court 12 ramp mesh ' + [x, z])
    paths.push(['Court 12 east ramp ' + side, ...entry])
    const route = trainingCircuit(side)
    for (const [x, z, h] of route.slice(2, -1))
      assert(Math.abs(floor(x, z).height - h) < 0.002, 'Training ramp mesh ' + [x, z])
    paths.push(['Training ramp ' + side, ...route])
  }
  for (const side of [-1, 1]) {
    // End at each outer post from the corridor and check under the
    // entire return of the canopy, including beside the last tread.
    const at = (u, z) => [-164.12 + side * u, z]
    for (const u of [3.71, 5.083, 6.74, 7.63])
      assert(
        Math.abs(floor(...at(u, -402.52)).height - 0.503) < 0.002,
        'Foot of court 12 return window ' + [side, u]
      )
    paths.push(['Court 12 to shelter ' + side, at(0, -406.29), at(19.93, -406.29), at(19.93, -412.1)])
    for (const x of [1.84, 5.91, 10.26, 16.1, 21.24])
      assert.match(floor(...at(x, -387.36)).surface, softGround, 'Lawn south of B2/B3 ' + [side, x])
    for (const u of [11.02, 14.92, 17.31, 19.97])
      assert(Math.abs(floor(...at(u, -412.61)).height - 0.077) < 0.002, 'Sheltered paving ' + [side, u])
    for (const u of [12.52, 16.75, 20.03])
      assert.equal(walker.at(...at(u, -413.91)), null, 'Bike bay bypass ' + [side, u])
  }
  paths.push([
    'Training north approach',
    atTraining(19.43, -18.55),
    atTraining(19.43, -8.396),
    atTraining(21.31, -8.396),
    atTraining(21.31, -3.87),
  ])
  for (const p of [
    [-18, 10.12],
    [0.32, 10.18],
    [13.7, 11.42],
    [24.46, 3.58],
    [-24.61, -1.96],
  ])
    assert.match(floor(...atTraining(...p)).surface, softGround, 'Missing lawn at B001 ' + p)
  // The ground floor recedes by the depth of a pier. The slab
  // ends at the feet of the piers with the continuous lawn beyond.
  for (const [left, v, n] of [
    [-18.3, 7.72, 10],
    [-14.27, -7.75, 6],
  ]) {
    const side = Math.sign(v)
    for (let j = 0; j < n; j++) {
      const u = left + (j + 0.5) * 3.66
      // Check the visible mesh all the way to the sill. The walker
      // needs clearance from the projecting window frame.
      for (const inset of [0.04, 0.76, 1.29, 1.69]) {
        const p = atTraining(u, v - side * inset)
        assert(Math.abs(floor(...p).height - 0.114) < 0.002, 'Training colonnade paving ' + [u, v])
        if (inset < 1.5) assert(Math.abs(walker.at(...p) - 0.114) < 0.002, 'Training colonnade footing ' + [u, v])
      }
      assert.match(floor(...atTraining(u, v + side * 0.63)).surface, softGround, 'Edge of training lawn ' + [u, v])
    }
  }
  for (const p of [
    [16.34, -12.86],
    [21.28, -13.88],
  ])
    assert(Math.abs(floor(...atTraining(...p)).height - 0.071) < 0.002, 'Training cycle pad ' + p)
  for (const [x, z, run] of [
    [-105.07, -453.48, 0.32],
    [-130.415, -448.66, 0.31],
    [-90.235, -448.66, 0.31],
  ]) {
    for (const side of [-0.93, 0, 0.93]) {
      for (let i = 0; i < 6; i++) {
        const p = [x + side, z + (0.5 - i) * run],
          expected = 0.803 - 0.12 * i
        assert(Math.abs(floor(...p).height - expected) < 0.002, 'B014 north riser ' + p)
        assert(Math.abs(walker.at(...p) - expected) < 0.002, 'B014 walking height ' + p)
      }
    }
  }
  for (const side of [-0.58, 0, 0.58]) {
    const descent = fourteenDescent(side)
    paths.push(['East stair ' + side, ...descent])
    for (const [x, z, y] of descent.slice(1)) {
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'East stair surface ' + [x, z, y])
      assert(Math.abs(ground(x, z).height - y) < 0.002, 'Ground in east stair ' + [x, z, y])
    }
  }
  for (const p of [
    [-66.02, -440.21],
    [-63.54, -436.27],
    [-68.24, -443.55],
    [-71.21, -446.03],
    [-71.78, -442.65],
    [-73.01, -444.71],
  ])
    assert.equal(walker.at(...p), null, 'B014 stair guard ' + p)
  for (const [x, z, u, v, y] of [
    [-64.78, -441.71, -66.19, -441.71, -0.677],
    [-67.91, -444.78, -67.91, -446.17, -1.61],
    [-72.61, -444.37, -73.23, -444.37, -2.42],
  ])
    assert(ground.wall(new Vector3(x, y, z), new Vector3(u, y, v), 'solid'), 'Retaining wall open at ' + [u, v, y])
  checkCollectionPoints(walker, floor, paths)
  const gaps = new Map()
  for (const [name, ...path] of paths)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      const n = Math.ceil(Math.hypot(x - u, z - v) / 0.09)
      for (let j = 0; j <= n; j++) {
        const a = x + ((u - x) * j) / n,
          b = z + ((v - z) * j) / n
        const { surface } = floor(a, b)
        const issue = walker.at(a, b) === null ? 'obstructed' : softGround.test(surface) ? surface : ''
        if (issue && !gaps.has(name)) gaps.set(name, issue + ' at ' + [a.toFixed(2), b.toFixed(2)])
      }
    }
  assert.equal(gaps.size, 0, 'Approaches: ' + JSON.stringify(Object.fromEntries(gaps)))
  console.log('Continuous entrance paths in exported surfaces:', paths.length)
}
