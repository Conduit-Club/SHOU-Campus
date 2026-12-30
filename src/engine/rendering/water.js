import * as T from 'three'
import { Water } from 'three/addons/objects/Water.js'
const { PI } = Math

export const waterY = -1.22
export function makeWater(world, geometry, normal, high = true, basins) {
  normal.flipY = false
  normal.wrapS = normal.wrapT = T.RepeatWrapping
  normal.anisotropy = 2
  const water = new Water(geometry, {
    textureWidth: high ? 1536 : 768,
    textureHeight: high ? 1024 : 512,
    waterNormals: normal,
    sunDirection: world.sunVector,
    waterColor: 0x288697,
    sunColor: 0xfff0d6,
    fog: true,
    clipBias: 0.0001,
  })
  water.name = '明湖 · 实时平面反射'
  water.position.y = waterY
  water.rotation.x = -PI / 2
  water.renderOrder = 5
  const m = water.material
  m.uniforms.sunDirection.value = world.sunVector
  m.uniforms.dusk = world.env.dusk
  m.uniforms.planeView = { value: 0 }
  m.fragmentShader =
    'uniform float dusk, planeView;\n' +
    m.fragmentShader.replace(
      /vec4 noise = getNoise[\s\S]+?gl_FragColor = vec4\( outgoingLight, alpha \);/,
      `
    vec2 p=worldPosition.xz;
    vec2 a=texture2D(normalSampler,p*vec2(.046,.073)+vec2(.011,-.019)*time).rg-.5;
    vec2 b=texture2D(normalSampler,vec2(.69*p.x-.72*p.y,.72*p.x+.69*p.y)*.026+vec2(-.006,.009)*time).gr-.5;
    vec2 c=texture2D(normalSampler,p*vec2(.112,.24)+vec2(.013,.014)*time).rg-.5;
    vec2 ripple=a*.23+b*.16+c*.18;
    vec3 normalW=normalize(vec3(ripple.x,1.,ripple.y));
    vec3 V=normalize(eye-worldPosition.xyz);
    float dist=length(eye-worldPosition.xyz);
    float grazing=1.-clamp(dot(V,normalW),0.,1.);
    vec2 uv=mirrorCoord.xy/mirrorCoord.w;
    vec2 distortion=ripple*vec2(.042,.17)*(.52+min(1.,16./max(1.,dist)));
    vec3 image=texture2D(mirrorSampler,clamp(uv+distortion,.001,.999)).rgb;
    float shadow=getShadowMask();
    vec3 N=normalize(normalW*vec3(1.7,1.,1.7));
    float light=max(dot(N,sunDirection),0.);
    float spec=max(0.,dot(reflect(-sunDirection,N),V));
    float sparkle=pow(spec,430.)*1.8+pow(spec,40.)*.115;
    float sheen=.16+.54*pow(grazing,2.12);
    bool shallow = worldPosition.y > ${(waterY + 0.1).toFixed(2)};
    vec3 tint=mix(shallow?vec3(.121,.16,.082):vec3(.032,.109,.105),vec3(.006,.025,.054),dusk);
    vec3 depth=tint*(.62+.4*light)*(.47+.53*shadow);
    vec3 sky=vec3(.071,.208,.254)*(1.-.78*dusk);
    image=mix(image,sky,planeView);
    vec3 outgoingLight=mix(depth,image*vec3(.72,.89,.92),sheen)+sparkle*sunColor*shadow*(1.-.95*dusk);
    vec3 deepMap=vec3(.025,.096,.117)*(.79+.33*shadow+.11*sin(p.x*.038+p.y*.082))*(1.-.57*dusk);
    outgoingLight=mix(outgoingLight,deepMap,planeView*.86);
    if(isOrthographic)outgoingLight=vec3(.016,.121,.154)*(.77+.31*shadow+.085*sin(p.x*.053+p.y*.094))*(1.-.34*dusk);
    outgoingLight+=vec3(.03,.052,.065)*(ripple.x+ripple.y)*(1.-.55*dusk);
    gl_FragColor=vec4(outgoingLight,1.);
  `
    )
  // Nothing above the lake moves between frames except the camera. Reuse its reflection at rest.
  water.reflect = true
  const reflect = water.onBeforeRender,
    key = new T.Matrix4(),
    proj = new T.Matrix4()
  let dirty = true
  water.invalidate = () => {
    dirty = true
  }
  water.onBeforeRender = function (r, scene, cam, ...rest) {
    const ortho = cam.isOrthographicCamera === true || !water.reflect || cam.position.y > 430
    m.uniforms.planeView.value = ortho ? 1 : 0
    if (ortho) {
      m.uniforms.eye.value.copy(cam.position)
      dirty = true
      return
    }
    if (!dirty && cam.matrixWorld.equals(key) && cam.projectionMatrix.equals(proj)) return
    key.copy(cam.matrixWorld)
    proj.copy(cam.projectionMatrix)
    // A single planar pass is shared by all water. At eye level use the
    // nearby pool as the mirror, blending back to the lake at distance.
    // Only the reflection camera moves. The water vertices stay put.
    const matrix = this.matrixWorld.elements
    const y = matrix[13]
    if (basins) {
      const { x, z } = cam.position
      let influence = 0
      for (const [l, t, h, b, level = basins.level, near = 18, far = 49] of basins.regions) {
        const distance = Math.hypot(Math.max(l - x, 0, x - h), Math.max(t - z, 0, z - b), cam.position.y - level)
        const weight = 1 - T.MathUtils.smoothstep(distance, near, far)
        if (weight <= influence) continue
        influence = weight
        matrix[13] = T.MathUtils.lerp(y, level, weight)
      }
    }
    try {
      reflect.call(this, r, scene, cam, ...rest)
    } finally {
      matrix[13] = y
    }
    dirty = false
  }
  water.close = () => {
    m.uniforms.mirrorSampler.value?.renderTarget?.dispose()
    normal.dispose()
  }
  return water
}
