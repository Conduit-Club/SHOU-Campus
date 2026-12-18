import * as T from 'three'
import { Build, rng, TAU, sin, cos } from '../geometry.js'
import { canvas, texture, noiseField } from '../materials.js'
export const pair = [-1, 1],
  metal = 0x67737b,
  brass = 0xbc8952,
  ink = 0x292e32,
  plaster = 0xeee9e0,
  oak = 0xca8f51
export const rect = (x, z, w, d) => [
  [x - w / 2, z - d / 2],
  [x - w / 2, z + d / 2],
  [x + w / 2, z + d / 2],
  [x + w / 2, z - d / 2],
]
const V = (...a) => new T.Vector3(...a)
const commonTextures = new Map()

function grain(type) {
  if (commonTextures.has(type)) return commonTextures.get(type)
  const n = 512,
    ctx = canvas(n),
    r = rng(512),
    noise = noiseField(17, 64),
    img = ctx.createImageData(n, n),
    a = img.data
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i += 4) {
      const xx = x + 13 * noise(x / 32, y / 128) + 1.1 * noise(x / 4, y / 32)
      let f = 235 + (r() - 0.5) * 9
      if (type === 'oak' || type === 'boards')
        f +=
          18 * (noise(xx * 0.5, y / 32) - 0.5) +
          22 * (noise(xx * 0.125, y / 128) - 0.5) +
          5 * cos(xx * 1.9) +
          3 * sin(xx * 0.8)
      if (type === 'carpet')
        f += 24 * (r() - 0.5) + 12 * Math.sin(x * 1.6 + y * 0.87) + 17 * noise(x / 8, y / 8) - 10
      if (type === 'stone' || type === 'tile') {
        const cloud =
          noise(x * 0.015625, y * 0.015625) * 0.72 +
          noise(x * 0.125, y * 0.125) * 0.2 +
          noise(x * 0.5, y * 0.5) * 0.08
        f += 14 * (cloud - 0.5) - 12 * Math.exp(-145 * Math.abs(cloud - 0.42))
      }
      if (type === 'plaster') f += 11 * (r() - 0.5) + 4 * noise(x / 8, y / 8)
      a[i] = a[i + 1] = a[i + 2] = f
      a[i + 3] = 255
    }
  ctx.putImageData(img, 0, 0)
  if (type === 'boards') {
    for (let i = 0; i < 16; i++) {
      const h = Math.round(r() * n)
      ctx.fillStyle = 'rgba(74,39,23,' + r() * 0.18 + ')'
      ctx.fillRect(i * 32, 0, 32, n)
      ctx.fillStyle = 'rgba(54,27,17,.29)'
      ctx.fillRect(32 * i, 0, 1.24, n)
      ctx.fillRect(i * 32, h, 32, 0.88)
    }
  }
  if (type === 'tile' || type === 'stone') {
    const size = type === 'tile' ? 32 : 128
    for (let i = 0; i < n; i += size) {
      ctx.fillStyle = type === 'tile' ? 'rgba(46,65,77,.4)' : 'rgba(63,62,50,.25)'
      ctx.fillRect(0, i, n, 1)
      ctx.fillRect(i, 0, 1, n)
    }
  }
  const unit = { oak: 1.6, boards: 2.4, stone: 3.2, tile: 2, carpet: 1.33, plaster: 2.6 }
  const tex = texture(ctx, unit[type], type === 'oak' ? 2.9 : unit[type])
  tex.anisotropy = 6
  commonTextures.set(type, tex)
  return tex
}
function panes() {
  if (commonTextures.has('glazing')) return commonTextures.get('glazing')
  const g = canvas(512, 256),
    r = rng(392)
  const grad = g.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#88badc')
  grad.addColorStop(0.68, '#f3f6f8')
  grad.addColorStop(1, '#d1dedd')
  g.fillStyle = grad
  g.fillRect(0, 0, 512, 256)
  g.filter = 'blur(3px)'
  for (let j = 0; j < 140; j++) {
    const x = r() * 540 - 10,
      y = 198 + 23 * cos(x / 57) + r() * 78
    g.fillStyle = r() < 0.5 ? '#849c7a' : '#abbc87'
    g.beginPath()
    g.arc(x, y, 11 + r() * 17, 0, TAU)
    g.fill()
  }
  g.filter = 'none'
  g.fillStyle = '#f6fcff59'
  g.fillRect(0, 0, 512, 256)
  const tex = texture(g, 1, 1, false)
  commonTextures.set('glazing', tex)
  return tex
}
function palette() {
  const m = {}
  function add(k, name, props = {}, noShadow = false) {
    const mat = new T.MeshStandardMaterial({ name, vertexColors: true, roughness: 0.71, ...props })
    mat.userData.noShadow = noShadow
    m[k] = mat
  }
  add('paint', '哑光烤漆')
  add('shell', '墙面', { map: grain('plaster'), roughness: 0.94 }, true)
  add('panel', '墙裙木饰面', { map: grain('oak'), roughness: 0.58 }, true)
  add('wood', '木作', { map: grain('oak'), roughness: 0.55 })
  add('floor', '拼木地板', { map: grain('boards'), roughness: 0.36 }, true)
  add('stone', '石材地坪', { map: grain('stone'), roughness: 0.44 }, true)
  add('rug', '织物地面', { map: grain('carpet'), roughness: 1 }, true)
  add('tile', '池壁面砖', { map: grain('tile'), roughness: 0.43 }, true)
  add('steel', '拉丝金属', { roughness: 0.32, metalness: 0.44 })
  add('soft', '布艺', { map: grain('carpet'), roughness: 0.98 })
  add('gloss', '釉面', { roughness: 0.22, metalness: 0.12 })
  add('dark', '屏幕暗部', { roughness: 0.26, metalness: 0.23 })
  add('trim', '软装线脚', {}, true)
  add('sheet', '薄片', { side: T.DoubleSide })
  add('ceiling', '吊顶', { side: T.DoubleSide, roughness: 0.94 }, true)
  const basic = (k, name, props) => {
    m[k] = new T.MeshBasicMaterial({ name, vertexColors: true, side: T.DoubleSide, ...props })
    m[k].userData.noShadow = true
  }
  basic('led', '柔光灯具', { color: new T.Color(2.4, 2.4, 2.4) })
  basic('lit', '发光面', { color: new T.Color(1.42, 1.42, 1.42) })
  basic('pane', '漫射日光', { color: new T.Color(1.57, 1.61, 1.73), map: panes() })
  add(
    'glass',
    '玻璃',
    { transparent: true, opacity: 0.21, roughness: 0.12, side: T.DoubleSide, depthWrite: false },
    true
  )
  return m
}
// The authoring coordinates are local metres. +Z faces a viewer standing at
// the rear looking toward the front wall. All room-specific geometry stays local.
export class Studio extends Build {
  constructor(width, depth, height, theme = 'day') {
    super(palette())
    this.width = width
    this.depth = depth
    this.height = height
    this.theme = theme
    this.part = '结构'
    this.contacts = []
    this.glows = []
    this.maps = []
    this.lights = []
    this.objects = []
    this.instances = new Map()
    this.blocks = []
    this.pois = []
    this.seed = rng(8801)
    this.limit = [-width / 2 + 0.36, width / 2 - 0.36, -depth / 2 + 0.38, depth / 2 - 0.38]
    this.level = () => 0
    this.floorMirror = null
    this.animators = []
  }
  block(x, z, w, d, shade = 0.87, pad = 0.14) {
    const [X, _, Z] = this.world(x, 0, z)
    this.blocks.push({ x: X, z: Z, w: w * 0.5 + pad, d: d * 0.5 + pad, a: this.rot })
    if (shade) this.contacts.push([X, Z, w, d, this.rot, shade])
  }
  contact(x, z, w, d, k = 0.9) {
    const [X, _, Z] = this.world(x, 0, z)
    this.contacts.push([X, Z, w, d, this.rot, k])
  }
  place(name, x, y, z, u, v, w, fov = 63) {
    this.pois.push({ name, eye: [x, y, z], aim: [u, v, w], fov })
  }
  light(x, y, z, power, reach, color = 0xffebcf) {
    const p = new T.PointLight(color, power, reach, 1.75)
    p.position.set(...this.world(x, y, z))
    this.lights.push(p)
    this.glows.push([x, z, reach * 0.46])
    return p
  }
  span(p, q, fn) {
    this.frame((p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5, Math.atan2(p[1] - q[1], q[0] - p[0]), () =>
      fn(Math.hypot(p[0] - q[0], p[1] - q[1]))
    )
  }
  uv(m, x, y, z, w, h, c = 0xffffff) {
    this.face(
      m,
      [
        [x - w / 2, y, z],
        [x + w / 2, y, z],
        [x + w / 2, y + h, z],
        [x - w / 2, y + h, z],
      ],
      c,
      [0, 0, 1, 0, 1, 1, 0, 1]
    )
  }
  picture(id, w, h, draw, lit = false) {
    if (this.mats[id]) return
    const g = canvas(w, h)
    draw(g, w, h)
    const map = texture(g, 1, 1, false)
    this.maps.push(map)
    this.mats[id] = lit
      ? new T.MeshBasicMaterial({ name: id, map, vertexColors: true })
      : new T.MeshStandardMaterial({ name: id, map, vertexColors: true, roughness: 0.74 })
    this.mats[id].userData.noShadow = true
  }
  mirror(x, z, y, w, d, strength = 0.19, water = false) {
    this.floorMirror = { x, z, y, w, d, strength, water }
  }
  model(k, build, x, y, z, yaw = 0, s = 1) {
    if (!this.instances.has(k)) {
      const g = new Build(this.mats)
      g.part = k
      build(g)
      this.instances.set(k, { root: g.finish(k), mats: [] })
    }
    const pos = V(...this.world(x, y, z))
    const q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw + this.rot)
    const scale = Array.isArray(s) ? V(...s) : V(s, s, s)
    this.instances.get(k).mats.push(new T.Matrix4().compose(pos, q, scale))
  }
  complete(name) {
    const root = this.finish(name)
    for (const [k, r] of this.instances) {
      const group = new T.Group()
      group.name = k
      r.root.traverse((m) => {
        if (!m.isMesh) return
        const batch = new T.InstancedMesh(m.geometry, m.material, r.mats.length)
        r.mats.forEach((mat, i) => batch.setMatrixAt(i, mat))
        batch.receiveShadow = true
        batch.castShadow = m.castShadow
        batch.name = m.name
        batch.computeBoundingSphere()
        group.add(batch)
      })
      root.add(group)
    }
    for (let o of this.objects) root.add(o)
    this.root = root
    return this
  }
}
