import * as T from 'three'
import { TAU, atan2 } from '../math.js'

export function createRenderer(canvas, high = true) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  })
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.info.autoReset = false
  return renderer
}
export async function createWorld(renderer, daySrc, eveningSrc, high = true) {
  const scene = new T.Scene()
  const loader = new T.TextureLoader()
  const images = await Promise.all([loader.loadAsync(daySrc), loader.loadAsync(eveningSrc)])
  for (const sky of images) {
    sky.mapping = T.EquirectangularReflectionMapping
    sky.wrapS = T.RepeatWrapping
    sky.colorSpace = T.SRGBColorSpace
  }
  const env = {
    night: { value: 0 },
    campusProbe: { value: null },
    showProbe: { value: 0 },
    panorama: { value: images[0] },
    sunRotation: { value: 0 },
    dusk: { value: 0 },
    horizonColor: { value: new T.Color(0xc9dfed) },
  }

  const sky = new T.Mesh(
    new T.SphereGeometry(940, 48, 28),
    new T.ShaderMaterial({
      uniforms: env,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
      fragmentShader: `
      varying vec3 vDir;
      uniform sampler2D panorama;
      uniform float sunRotation;
      uniform float night;uniform float dusk;
      uniform vec3 horizonColor;
      void main(){
        vec3 d=normalize(vDir);
        vec2 pos=vec2(atan(d.z,d.x)*.15915494+.5+sunRotation,asin(clamp(d.y,-1.,1.))*.31830989+.5);
        vec3 raw=textureLod(panorama,pos,0.).rgb;
        vec3 sky=raw*vec3(1.1,1.48,1.84)+vec3(.048,.116,.174);
        float horizon=1.-smoothstep(.0,.32,d.y);
        vec3 warm=mix(raw*vec3(.26,.38,.75)+vec3(.026,.061,.135),raw*vec3(1.9,.85,.4)+vec3(.18,.066,.04),horizon);
        vec3 c=mix(sky,warm,dusk);
        vec3 blue=vec3(.003,.009,.028)+raw*vec3(.028,.051,.084)+vec3(.059,.079,.11)*horizon;
        c=mix(c,blue,night);

        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor=mix(linearToOutputTexel(vec4(horizonColor,1.)),gl_FragColor,smoothstep(-.007,.155,d.y));
      }`,
    })
  )
  sky.frustumCulled = false
  sky.renderOrder = 1000
  sky.name = '天空'
  scene.add(sky)
  const hemi = new T.HemisphereLight(0xe4efff, 0xe7cfb1, 1.33)
  const sun = new T.DirectionalLight(0xfff0d9, 2.43)
  sun.castShadow = true
  const shadow = sun.shadow
  const extent = 930
  shadow.mapSize.setScalar(Math.min(high ? 3072 : 1536, renderer.capabilities.maxTextureSize))
  Object.assign(shadow.camera, { near: 5, far: 4900, left: -extent, right: extent, top: extent, bottom: -extent })
  shadow.camera.updateProjectionMatrix()
  shadow.normalBias = 0.041
  shadow.bias = -0.000062
  sun.target.position.set(-24, 0, 29)
  scene.add(hemi, sun, sun.target)
  const bounce = new T.DirectionalLight(0xcce2ff, 0.44)
  bounce.position.set(-0.65, 0.45, -0.98)
  scene.add(bounce)
  const sunVector = new T.Vector3()
  const setLight = (evening = false, dir = null) => {
    const skyMap = images[evening ? 1 : 0]
    const light = dir || (evening ? [0.88, 0.26, -0.52] : [0.91, 0.94, 0.44])
    sunVector.set(...light).normalize()
    sun.position.copy(sun.target.position).addScaledVector(sunVector, 2450)
    env.panorama.value = skyMap
    env.sunRotation.value = (evening ? 0.52 : 0.14) - atan2(sunVector.z, sunVector.x) / TAU - 0.5
    env.dusk.value = evening ? 1 : 0
    sun.intensity = evening ? 1.96 : 2.59
    sun.color.set(evening ? 0xffae68 : 0xffeed7)
    hemi.color.set(evening ? 0xa5b6fb : 0xdeecff)
    hemi.groundColor.set(evening ? 0xc79784 : 0xe7d7c8)
    hemi.intensity = evening ? 0.79 : 1.39
    bounce.intensity = evening ? 0.24 : 0.47
    env.horizonColor.value.setHex(evening ? 0xc48d82 : 0xcadfeb)
    scene.fog = new T.Fog(env.horizonColor.value, evening ? 108 : 146, evening ? 431 : 508)
    renderer.shadowMap.needsUpdate = true
  }
  setLight()
  return { scene, sky, hemi, sun, sunVector, setLight, env, images }
}
