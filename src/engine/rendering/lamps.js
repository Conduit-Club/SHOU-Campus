import * as T from 'three'
export function lampHalos(world, lamps) {
  const g = new T.BufferGeometry()
  const pts = lamps
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      pts.flatMap(([x, z, y]) => [x, y, z]),
      3
    )
  )
  const size = new T.Vector2()
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { dusk: world.env.dusk, pixels: { value: 790 } },
    vertexShader: `
      uniform float pixels;
      varying float fade;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*vec4(p.xy,min(p.z+.32,-.01),1.);
        fade=1.-smoothstep(230.,760.,-p.z);
        gl_PointSize=clamp(3.38*pixels*projectionMatrix[1][1]/max(.5,-p.z),5.,210.);

      }`,
    fragmentShader: `
      uniform float dusk;
      varying float fade;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float u=dot(d,d);
        float glow=.234*exp(-21.*u)+.58*exp(-300.*u)+exp(-880.*u);
        gl_FragColor=vec4(1.,.759,.483,dusk*fade*glow);
      }`,
  })
  const halos = new T.Points(g, m)
  halos.renderOrder = 13
  halos.name = '庭灯 · 暮光'
  halos.userData.omitExport = true
  halos.onBeforeRender = (renderer, scene, camera) => {
    m.uniforms.pixels.value = renderer.getDrawingBufferSize(size).y * 0.5
  }
  return halos
}
