import * as T from 'three'
import { createWorld } from './light.js'
import { shaderOptions, surfaceOptions } from './surface.js'
import { makeWater } from './water.js'
import { sunlight } from './sun.js'
import { Population } from './instances'
import { lampHalos } from './lamps.js'
import { asset } from '../../content/catalog'
import { fetchModel, disposeTree } from '../assets/models'
import { compactDevice } from './performance'
import { bounds } from '../math.js'

// Distances are measured from the eye to the edge of each district. The base
// tier remains resident. A replacement is made visible only after decoding.
const sectors = {
  landmark: [3, 0, 110, 855],
  academics: [65, -225, 386, 865],
  housing: [60, 295, 347, 674],
  sports: [197, 163, 465, 659],
  bridges: [14, 48, 368, 510],
  plaza: [32, 54, 505, 620],
  district: [0, 0, 1630, 686],
  blocks: [0, 0, 1660, 675],
}
const permanent = new Set(['land', 'overview', 'foliage'])
const detailed = Object.keys(sectors)
// The living layer also contains the west-bank laboratories, service
// buildings and temporary compounds, well outside the residence clusters.
// Use their actual outlines for close visits, even on the lowest tier.
const livingKinds = new Set([
  'service',
  'research',
  'temporary',
  'newdorm',
  'grad',
  'dorm',
  'lodge',
  'annex',
  'retail',
  'fieldhouse',
  'dining',
  'union',
])
function wantsDetail(key, eye, tier, wasActive, mode, focus, living) {
  if (mode === 'plan') return false
  const h = wasActive ? 1.16 : 1
  const margin = h * (tier === 2 ? 1.25 : tier === 0 ? 0.72 : 1)
  const distanceTo = (cx, cz) => Math.hypot(focus.x - cx, focus.z - cz)
  // Portrait framing pulls the camera back by up to 1.63x. Keep the
  // selected building in detail while it still fills the narrow viewport.
  const range = () => Math.hypot(distanceTo(eye.x, eye.z), eye.y)
  if (key === 'housing' && range() < 290 * h) {
    const gap = 86 * margin
    if (
      living.some(
        ({ xmin, xmax, zmin, zmax }) =>
          focus.x >= xmin - gap && focus.x <= xmax + gap && focus.z >= zmin - gap && focus.z <= zmax + gap
      )
    )
      return true
  }
  const urban = focus.x > 495 || focus.x < -285 || focus.z < -475 || focus.z > 710
  if (key === 'district' || key === 'blocks')
    return (urban || (!compactDevice && eye.y > 490)) && eye.y < 1280 * margin
  if (compactDevice || tier < 2) {
    if (key === 'sports') {
      // The two tracks sit on opposite sides of the campus. Measure a
      // dedicated field view from its target, not the district centre.
      const offset = Math.min(
        distanceTo(459, 194),
        distanceTo(570, 42),
        distanceTo(-274, 367),
        distanceTo(68, 522),
        distanceTo(8, 350)
      )
      if (offset > 248 * margin) return false
      if (offset < 94 * margin && range() < 480 * h) return true
    }
    if (
      key === 'housing' &&
      Math.min(distanceTo(110, 460), distanceTo(-145, -348), distanceTo(328, 417)) > 286 * margin
    )
      return false
    if (key === 'bridges' && eye.y > 132 * margin) return false
    if (key === 'plaza' && eye.y > 333 * margin) return false
    if (key === 'landmark' && distanceTo(6, 23) > 392 * margin) return false
  }

  const [x, z, r, threshold] = sectors[key]
  const distance = Math.hypot(Math.max(0, Math.hypot(eye.x - x, eye.z - z) - r), eye.y)
  return distance < threshold * [0.52, 0.78, 1][tier] * (wasActive ? 1.17 : 1)
}
async function readLayout(signal) {
  const response = await fetch(asset('navigation/footprints.json'), { signal })
  if (!response.ok) throw Error('无法载入校园图层')
  return response.json()
}
export async function loadCampus(renderer, policy, options, signal, changed, progress, warning) {
  const library = new Map(),
    proxies = new Map(),
    wanted = new Set(),
    missed = new Set()
  const population = new Population()
  const pending = new Set()
  let disposed = false,
    paused = false,
    nav,
    halo,
    boundary,
    clock = 0
  let loaded = 0,
    refreshAt = 0
  const forestPoints = [],
    vehiclePoints = []
  const loader = new T.TextureLoader()
  const ready = async (name) => {
    const data = await fetchModel('campus', name, signal)
    if (disposed || signal.aborted) {
      data.dispose()
      signal.throwIfAborted()
      return
    }
    library.set(name, data)
    loaded++
    progress(loaded, 3)
  }
  const [world, layout, shading, waves] = await Promise.all([
    createWorld(renderer, asset('media/sky/sky-day.jpg'), asset('media/sky/sky-evening.jpg'), policy.tier === 2),
    readLayout(signal),
    loader.loadAsync(asset('media/shading.png')),
    loader.loadAsync(asset('media/waves.png')),
    ...Array.from(permanent, ready),
  ])
  signal.throwIfAborted()
  const { scene, env, sky } = world
  const living = layout.buildings.filter((b) => livingKinds.has(b.kind)).map((b) => bounds(b.geo.flat(2)))
  Object.assign(world, { shading, layout, options })
  shading.flipY = false
  env.trees = { value: 1 }
  env.street = { value: 1 }
  const land = library.get('land')
  const plane =
    land.root.getObjectByProperty('name', '湖面') ??
    land.root.children[0].children.find((n) => n.userData.role === 'water')
  if (!plane?.geometry) throw Error('地表模型缺少湖面')
  plane.removeFromParent()
  plane.material.dispose()
  const water = makeWater(world, plane.geometry, waves, policy.tier === 2, plane.userData.basins)
  world.water = water
  scene.add(water)
  const sun = sunlight(world, renderer)
  const chart = new T.Color(0xd8e8e5)
  function layerOn(key) {
    if (key === 'district') return options.city
    if (key === 'blocks') return options.city && options.extra
    if (key === 'street') return options.props
    if (key === 'foliage' || key === 'canopy') return options.forest
    return true
  }
  function attach(key, model) {
    shaderOptions(model, world)
    model.root.traverse((o) => {
      if (o.userData.proxy) proxies.set(o.userData.proxy, o)
      if (o.userData.role === 'boundary') boundary = o
      if (o.isInstancedMesh && o.userData.lod) {
        const discs = population.register(o)
        if (discs.length) {
          const isTree = o.userData.lod.family === 'trees'
          if (nav) nav.walker.setObstacles(discs, isTree ? 'forest' : 'props')
          else for (const disc of discs) (isTree ? forestPoints : vehiclePoints).push(disc)
        }
      }
    })
    if (key === 'street') {
      halo = lampHalos(world, model.node.userData.lamps)
      model.root.add(halo)
    }
    scene.add(model.root)
    model.last = performance.now()
    surfaceOptions(model, options.time)
  }
  for (const [key, m] of library) attach(key, m)
  function sync() {
    let changed = false
    for (const [key, m] of library) {
      const active = layerOn(key) && (permanent.has(key) || wanted.has(key))
      if (m.root.visible !== active) changed = true
      m.root.visible = active
      if (active) m.last = clock
    }
    for (const [key, m] of proxies) {
      const on = layerOn(key) && !library.get(key)?.root.visible
      if (m.visible !== on) changed = true
      m.visible = on
    }
    if (boundary) boundary.visible = options.boundary
    if (halo) halo.visible = options.time !== 'day'
    if (changed) sun.invalidate()
  }
  function refresh() {
    env.trees.value = +options.forest
    env.street.value = +options.props
    for (const m of library.values()) surfaceOptions(m, options.time)
    sun.apply(options)
    sync()
    changed()
  }
  function retire() {
    if (!compactDevice || library.size <= 9) return
    const dormant = [...library.entries()]
      .filter(([key]) => detailed.includes(key) && !wanted.has(key))
      .sort((a, b) => a[1].last - b[1].last)
    while (library.size > 9 && dormant.length) {
      const [key, model] = dormant.shift()
      library.delete(key)
      model.dispose()
    }
  }
  async function stream(key) {
    pending.add(key)
    try {
      const model = await fetchModel('campus', key, signal)
      if (disposed) {
        model.dispose()
        return
      }
      if (key === 'collision') {
        const shape = model.node.children.find((o) => o.isLineSegments)
        if (!shape?.geometry) throw Error('碰撞模型不可用')
        nav.walker.loadEdges(shape.geometry.attributes.position)
        model.dispose()
      } else {
        attach(key, model)
        library.set(key, model)
        sync()
        sun.invalidate()
        retire()
      }
    } catch (e) {
      if (!signal.aborted && !disposed) {
        missed.add(key)
        console.warn('校园细节暂不可用', key, e)
        warning('部分细节加载失败，已保留远景。')
      }
    } finally {
      pending.delete(key)
      if (!disposed) changed()
    }
  }
  function request(eye, mode, moving) {
    if (paused || disposed) return
    const tier = policy.tier
    const target = nav.focus()
    const overview = mode === 'plan' && nav.plan.zoom < 1.42
    const previous = new Set(wanted)
    wanted.clear()
    for (const key of detailed) {
      if (!layerOn(key)) continue
      const inPlan = mode === 'plan' && !overview && nav.plan.zoom > (tier === 0 ? 2.6 : 1.42)
      if (inPlan || wantsDetail(key, eye, tier, previous.has(key), mode, target, living)) wanted.add(key)
    }
    const far = Math.max(eye.y, 0)
    if (options.forest && mode !== 'plan' && far < [120, 238, 455][tier]) wanted.add('canopy')
    if (options.props && !overview && far < [94, 158, 490][tier]) wanted.add('street')
    if (!overview && far < [58, 102, 460][tier]) wanted.add('markings')
    sync()
    if (!moving) retire()
    if (moving && !nav.playing && !nav.spinning) return
    const more = [...wanted].filter((k) => !library.has(k) && !missed.has(k) && !pending.has(k))
    const weight = (key) => {
      if (key === 'landmark') return 0
      if (key === 'canopy') return 2
      if (key === 'street') return far < 40 ? 1.3 : 5
      if (key === 'markings') return 9
      if (key === 'blocks') return 9
      if (key === 'district') return Math.abs(target.x) > 670 || Math.abs(target.z) > 830 ? 0.3 : 7
      const [x, z] = sectors[key]
      return 1 + Math.hypot(target.x - x, target.z - z) / 160
    }
    more.sort((a, b) => weight(a) - weight(b))
    if (!nav.walker.count && !missed.has('collision') && !pending.has('collision')) {
      if (mode === 'walk') more.unshift('collision')
      else if (!compactDevice) more.push('collision')
    }
    const max = compactDevice ? 1 : 2
    while (more.length && pending.size < max) void stream(more.shift())
  }
  function paint(cam, target, t, moving, finish, capture = false) {
    clock = performance.now()
    if (!capture && (!moving || clock >= refreshAt)) {
      request(cam.position, nav.mode, moving)
      refreshAt = clock + 220
    }
    const y = Math.max(0, cam.position.y),
      plan = cam.isOrthographicCamera
    scene.fog.near = plan ? 4500 : Math.min(247 + y * 1.48, 2840)
    scene.fog.far = plan ? 6200 : Math.min(1130 + y * 2.71, 4220)
    scene.fog.color.copy(env.horizonColor.value)
    sky.visible = !plan
    scene.background = plan ? chart : null
    water.reflect = options.reflection && policy.tier > 0 && (!moving || capture)
    water.material.uniforms.time.value = t
    sun.shadows(cam, target, false)
    if (
      (options.props || options.forest) &&
      population.update(cam, policy.tier, !!library.get('canopy')?.root.visible) &&
      !moving
    )
      renderer.shadowMap.needsUpdate = true
    renderer.info.reset()
    if (finish) finish.paint(scene, cam, !plan && !moving && policy.tier === 2)
    else renderer.render(scene, cam)
  }
  function dispose() {
    disposed = true
    for (const model of library.values()) model.dispose()
    library.clear()
    world.sun.shadow.dispose()
    world.images.forEach((t) => t.dispose())
    shading.dispose()
    water.close()
    disposeTree(scene)
  }
  refresh()
  return Object.assign(world, {
    connect(controller) {
      nav = controller
      nav.walker.setObstacles(forestPoints, 'forest')
      nav.walker.setObstacles(vehiclePoints, 'props')
    },
    paint,
    dispose,
    refresh,
    pause(value) {
      paused = value
    },
    retry() {
      missed.clear()
      changed()
    },
    report() {
      return {
        models: [...library.keys()],
        active: [...library].filter(([, m]) => m.root.visible).map(([key]) => key),
        proxies: [...proxies].filter(([, m]) => m.visible).map(([key]) => key),
        pending: [...pending],
        missing: [...missed],
        tiers: population.visibleCount(),
        wallSegments: nav?.walker.count ?? 0,
      }
    },
  })
}
