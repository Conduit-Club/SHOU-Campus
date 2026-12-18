import * as T from 'three'

// Two inexpensive screen passes. The first estimates short-range visibility from linear
// view-space depth. The second filters across small depth differences before tone mapping.
export function createFinish(renderer) {
  const gl = renderer.getContext()
  if (!renderer.extensions.has('EXT_color_buffer_float')) return null
  const counts = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)
  const msaa = Math.min(2, counts[0] || 0, renderer.capabilities.maxSamples)
  if (!msaa) return null
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  depth.minFilter = depth.magFilter = T.NearestFilter
  const beauty = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: msaa,
    depthBuffer: true,
    depthTexture: depth,
  })
  const dark = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, format: T.RedFormat })
  const uniforms = {
    inverseProjection: { value: new T.Matrix4() },
    px: { value: new T.Vector2(1, 1) },
    focalLength: { value: 1 },
    depthIn: { value: depth },
    beautyIn: { value: beauty.texture },
    maskIn: { value: dark.texture },
    strength: { value: 0.96 },
  }
  const common = `
    varying vec2 localUv;
    uniform mat4 inverseProjection;
    uniform vec2 px;
    uniform sampler2D depthIn;
    uniform float focalLength;
    vec3 positionAt(vec2 p){
      float depth=textureLod(depthIn,p,0.).r;
      vec4 v=inverseProjection*vec4(p*2.-1.,depth*2.-1.,1.);
      return v.xyz/v.w;
    }
    float distanceAt(vec2 p){
      float z=textureLod(depthIn,p,0.).r*2.-1.;
      return -(inverseProjection[2][2]*z+inverseProjection[3][2])/(inverseProjection[2][3]*z+inverseProjection[3][3]);
    }
  `
  const vertexShader = `
    varying vec2 localUv;
    void main(){
      localUv=uv;
      gl_Position=vec4(position.xy,0.,1.);
    }
  `
  const mask = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms,
    vertexShader,
    fragmentShader:
      common +
      `
    float noise(vec2 p){
      return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
    }
    void main(){
      vec3 p=positionAt(localUv);
      float d=-p.z;
      if(d>509.){gl_FragColor=vec4(1.);return;}
      vec3 r=positionAt(localUv+vec2(px.x,0.))-p;
      vec3 l=p-positionAt(localUv-vec2(px.x,0.));
      vec3 u=positionAt(localUv+vec2(0.,px.y))-p;
      vec3 b=p-positionAt(localUv-vec2(0.,px.y));
      vec3 dx=abs(r.z)<abs(l.z)?r:l;
      vec3 dy=abs(u.z)<abs(b.z)?u:b;
      vec3 N=normalize(cross(dx,dy));
      float radius=clamp(.82+d*.0125,.8,5.6);
      float maxTap=clamp(radius*focalLength/d,5.5,75.);
      float phase=noise(gl_FragCoord.xy)*6.283185;
      vec2 dir=vec2(cos(phase),sin(phase));
      const mat2 spiral=mat2(-.737369,.67549,-.67549,-.737369);
      float occ=0.;
      float bias=.0028+.000103*d;
      for(int i=0;i<16;i++){
        float t=(float(i)+.72)/16.;
        float rad=1.4+maxTap*t*t;
        vec2 uv=localUv+round(dir*rad)*px;
        vec3 v=positionAt(uv)-p;
        float d2=dot(v,v);
        float cosAngle=max(0.,(dot(N,v)-bias)*inversesqrt(d2+.000005)-.058);
        float falloff=1.-smoothstep(.008,1.,d2/(radius*radius));
        occ+=cosAngle*falloff;
        dir=spiral*dir;
      }
      float ao=1.-min(.68,occ*.156)*(1.-smoothstep(271.,491.,d));
      gl_FragColor=vec4(ao);
    }`,
  })
  const final = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader,
    fragmentShader:
      common +
      `
    uniform sampler2D beautyIn,maskIn;
    uniform float strength;
    void main(){
      float ao=0.,total=.00001;
      if(strength>.001) {
      float d=distanceAt(localUv);
      float cutoff=.045+.0028*d;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 at=localUv+vec2(float(i),float(j))*px*1.29;
        float depth=distanceAt(at);
        float r=abs(depth-d)/cutoff;
        float w=(1./(1.+r*r))*(i==0&&j==0?2.:1.);
        ao+=textureLod(maskIn,at,0.).r*w;total+=w;
      }
      }
      vec3 rgb=texture2D(beautyIn,localUv).rgb;
      float light=dot(vec3(.23,.68,.09),rgb);
      float visibility=mix(1.,ao/total,strength*(1.-smoothstep(.54,1.26,light)));
      rgb=rgb*visibility;
      vec2 v=localUv-.5;
      rgb*=1.018-.105*dot(v,v);
      gl_FragColor=vec4(rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const stage = new T.Scene(),
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), mask)
  quad.frustumCulled = false
  stage.add(quad)
  const res = new T.Vector2()
  function paint(world, camera, detailed = true) {
    renderer.getDrawingBufferSize(res)
    const w = res.x,
      h = res.y
    if (w !== beauty.width || h !== beauty.height) {
      beauty.setSize(w, h)
      dark.setSize(w, h)
      uniforms.px.value.set(1 / w, 1 / h)
    }
    uniforms.focalLength.value = h * camera.projectionMatrix.elements[5] * 0.5
    uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse)
    renderer.setRenderTarget(beauty)
    renderer.render(world, camera)
    // Keep one render target and output color space while moving. Rendering
    // directly to the canvas would compile a second shader for every material.
    uniforms.strength.value = detailed ? 0.96 : 0
    if (detailed) {
      renderer.setRenderTarget(dark)
      quad.material = mask
      renderer.render(stage, cam)
    }
    renderer.setRenderTarget(null)
    quad.material = final
    renderer.render(stage, cam)
  }
  return {
    paint,
    dispose() {
      depth.dispose()
      beauty.dispose()
      dark.dispose()
      quad.geometry.dispose()
      mask.dispose()
      final.dispose()
    },
  }
}
