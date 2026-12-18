import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
const V = (...a) => new T.Vector3(...a)
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
function floorShading(room) {
  const { width: w, depth: d, height: h, mats, contacts, glows } = room
  const s = Math.min(58, 1080 / Math.max(w, d)),
    W = Math.ceil(w * s),
    H = Math.ceil(d * s)
  const g = canvas(W, H),
    layer = canvas(W, H)
  g.fillStyle = '#fff'
  g.fillRect(0, 0, W, H)
  function shadow(pass, opacity, blur) {
    layer.clearRect(0, 0, W, H)
    layer.fillStyle = '#000'
    layer.strokeStyle = '#000'
    layer.lineWidth = 0.11 * s
    layer.strokeRect(0, 0, W, H)
    for (const [x, z, a, b, yaw, strength] of contacts) {
      layer.save()
      layer.globalAlpha = strength
      layer.translate((x + w * 0.5) * s, (z + d * 0.5) * s)
      layer.rotate(-yaw)
      layer.fillRect(-a * 0.5 * s, -b * 0.5 * s, a * s, b * s)
      layer.restore()
    }
    g.filter = 'blur(' + Math.max(0.62, blur * s) + 'px)'
    g.globalAlpha = opacity
    g.drawImage(layer.canvas, 0, 0)
    g.filter = 'none'
    g.globalAlpha = 1
  }
  shadow(0, 0.57, 0.39)
  shadow(1, 0.49, 0.082)
  for (let [x, z, r] of glows) {
    const a = (x + w / 2) * s,
      b = (z + d / 2) * s,
      grad = g.createRadialGradient(a, b, 0.1, a, b, r * s)
    grad.addColorStop(0, 'rgba(255,255,255,.29)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(a - r * s, b - r * s, r * s * 2, r * s * 2)
  }
  const field = new T.CanvasTexture(g.canvas)
  field.flipY = false
  field.minFilter = T.LinearMipMapLinearFilter
  room.maps.push(field)
  for (const [key, mat] of Object.entries(mats)) {
    if (mat.isMeshBasicMaterial || key === 'glass') continue
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.space = { value: V(w, h, d) }
      shader.uniforms.foot = { value: field }
      shader.vertexShader =
        'varying vec3 roomP;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        vec4 pLocal=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          pLocal=instanceMatrix*pLocal;
        #endif
        roomP=(modelMatrix*pLocal).xyz;
      `
        )
      shader.fragmentShader =
        'varying vec3 roomP;uniform vec3 space;uniform sampler2D foot;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec2 nearWall=max(vec2(.0),space.xz*.5-abs(roomP.xz));
        float v=min(nearWall.x,nearWall.y);
        float h=max(roomP.y,0.);
        float gap=abs(space.y-roomP.y);
        float ao=(1.-.25*exp(-h*3.2))*(1.-.31*exp(-gap*3.))*(1.-.18*exp(-max(nearWall.x,nearWall.y)*1.8));
        float vertical=1.-abs((vec4(normal,0.)*viewMatrix).y);
        float side=1.-exp(-v*2.4);
        float wall=mix(.62+.38*side,ao,vertical);
        float field=texture2D(foot,roomP.xz/space.xz+.5).r;
        float contact=mix(1.,.31+.69*field,1.-smoothstep(.01,.78,h));
        float variation=.92+.08*cos(roomP.x*.78)*cos(roomP.z*.58);
        outgoingLight*=wall*contact*(variation*.46+.54);
        #include <opaque_fragment>
      `
        )
    }
    mat.customProgramCacheKey = () => 'shou-room-ao'
  }
}
function assembleInterior(room, high) {
  const scene = new T.Scene()
  const { width: w, depth: d, height: h, theme } = room
  const warm = theme === 'warm',
    cool = theme === 'water'
  scene.background = new T.Color(0xe9e7e2)
  const sky = new T.HemisphereLight(warm ? 0xffe8cc : 0xfafcff, warm ? 0xd6a180 : 0xd3c6bd, warm ? 1.91 : 2.16)
  const key = new T.DirectionalLight(cool ? 0xe8f4ff : warm ? 0xffdfb5 : 0xfff3e1, warm ? 1.04 : 1.21)
  const fill = new T.DirectionalLight(warm ? 0xffceb1 : 0xe0efff, 0.55)
  const s = Math.max(w, d, h)
  key.position.set(0.41 * s, s, 0.42 * s)
  fill.position.set(-0.85, 0.35, -0.71)
  key.castShadow = true
  const shadow = key.shadow
  Object.assign(shadow.camera, {
    near: 0.12,
    far: s * 3.5,
    left: -s * 0.71,
    right: s * 0.71,
    bottom: -s * 0.71,
    top: s * 0.71,
  })
  shadow.camera.updateProjectionMatrix()
  shadow.bias = -0.00014
  shadow.normalBias = 0.009
  shadow.mapSize.setScalar(high ? 2048 : 1024)
  scene.add(sky, key, fill, room.root, ...room.lights)
  let mirror
  if (room.floorMirror && high) {
    const { x, z, y, w: W, d: D, strength, water } = room.floorMirror
    mirror = new Reflector(new T.PlaneGeometry(W, D), {
      textureWidth: 1024,
      textureHeight: 768,
      color: 0xffffff,
      clipBias: 0.0003,
      multisample: 0,
    })
    mirror.position.set(x, y, z)
    if (room.floorMirror.plane === 'left') mirror.rotation.y = Math.PI / 2
    else mirror.rotation.x = -Math.PI / 2
    const mat = mirror.material
    mat.transparent = true
    mat.depthWrite = false
    mirror.renderOrder = 5
    mat.uniforms.tick = { value: 0 }
    mat.uniforms.wet = { value: water ? 1 : 0 }
    mat.uniforms.alpha = { value: strength }
    mat.fragmentShader = `
      uniform sampler2D tDiffuse; uniform float tick,wet,alpha;
      varying vec4 vUv;
      void main(){
        vec2 uv=vUv.xy/vUv.w;
        vec2 d=sin(uv.yx*vec2(411.,225.)+tick*vec2(1.2,1.3))*.001+cos(uv*vec2(731.,81.)-tick*.9)*.001;
        uv+=d*wet+sin(uv.yx*vec2(88.,248.)+tick)*.002*wet;
        vec3 sampleRGB=texture2D(tDiffuse,uv).rgb;
        for(int i=0;i<7;i++){
          float a=float(i)*2.399;
          sampleRGB+=texture2D(tDiffuse,uv+vec2(cos(a),sin(a))*vec2(.002,.004)*sqrt(float(i)+1.)).rgb;
        }
        gl_FragColor=vec4(sampleRGB*.125,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
    mat.needsUpdate = true
    scene.add(mirror)
  }
  function dispose() {
    room.release()
    for (const t of room.maps) t.dispose()
    if (mirror) {
      mirror.geometry.dispose()
      mirror.dispose()
    }
    shadow.dispose()
  }
  function update(sec) {
    if (mirror) mirror.material.uniforms.tick.value = sec
  }
  return { room, scene, update, dispose, mirror }
}

export function renderRoom(m, data, camera, time = 0, hq = true) {
  const { renderer, finish } = m
  const previous = renderer.toneMappingExposure
  renderer.toneMappingExposure = data.room.exposure || 1.09
  data.update(time)
  renderer.info.reset()
  const plan = camera.isOrthographicCamera,
    background = data.scene.background
  if (plan) {
    data.scene.background = new T.Color(0x25454c)
    if (data.mirror) data.mirror.visible = false
  }
  try {
    if (finish) finish.paint(data.scene, camera, !plan && hq)
    else renderer.render(data.scene, camera)
  } finally {
    renderer.toneMappingExposure = previous
    data.scene.background = background
    if (data.mirror) data.mirror.visible = true
  }
}

// Spatial sampling data lives in the room GLB, alongside its camera nodes.
function floorAt(meta, surface) {
  if (!surface) return () => 0
  const { width, depth } = meta,
    { dx, dz, ranges } = surface
  const grid = new Int16Array(dx * dz)
  for (let i = 0; i < ranges.length; i++) grid.fill(ranges[i][1], ranges[i][0], ranges[i + 1]?.[0] ?? grid.length)
  return (x, z) => {
    const i = Math.floor((x / width + 0.5) * dx),
      j = Math.floor((z / depth + 0.5) * dz)
    return i < 0 || j < 0 || i >= dx || j >= dz ? -32768 : grid[j * dx + i]
  }
}
export function roomScene(model, high) {
  const m = model.node.userData
  const elevation = floorAt(m, m.floor)
  const balcony = floorAt(m, m.balcony)
  const mats = Object.fromEntries(
    [...model.materials].flatMap(([name, items]) => items.map((mat, i) => [i ? name + i : name, mat]))
  )
  const room = {
    ...m,
    root: model.root,
    release: model.dispose,
    mats,
    maps: [],
    floorMirror: m.mirror,
    level: (x, z) => elevation(x, z) * 0.001,
    clear: (x, z) => elevation(x, z) > -32768,
    balcony: m.balcony
      ? { valid: (x, z) => balcony(x, z) > -32768, level: (x, z) => balcony(x, z) * 0.001 }
      : null,
    pois: m.points.map((p, i) => {
      const cam = model.cameras[i]
      if (!cam) throw Error('缺少室内相机 ' + m.id)
      return { ...p, eye: cam.position.toArray(), fov: cam.fov }
    }),
    lights: m.lights.map(([x, y, z, c, w, d, k]) => {
      const result = new T.PointLight(c, w, d, k)
      result.position.set(x, y, z)
      return result
    }),
  }
  floorShading(room)
  return assembleInterior(room, high)
}
