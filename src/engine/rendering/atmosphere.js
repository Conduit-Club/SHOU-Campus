import * as T from 'three'
// Fade only the distant context strip at the edge of the local dataset. Reconstruct
// the world position in view space so that it also works for tree and vehicle instances.
export function edgeHaze() {
  const chunk = T.ShaderChunk
  if (chunk.fog_vertex.includes('vDistrict')) return
  for (const k of ['fog_pars_vertex', 'fog_pars_fragment']) {
    chunk[k] = chunk[k].replace('varying float vFogDepth;', 'varying float vFogDepth; varying vec2 vDistrict;')
  }
  chunk.fog_vertex = chunk.fog_vertex.replace(
    'vFogDepth = - mvPosition.z;',
    `
    vFogDepth=-mvPosition.z;
    vDistrict=(cameraPosition+mvPosition.xyz*mat3(viewMatrix)).xz;
  `
  )
  chunk.fog_fragment = chunk.fog_fragment.replace(
    'gl_FragColor.rgb = mix',
    `
    if(!isOrthographic){
      vec2 edge=abs((vDistrict-vec2(65.,90.))/vec2(2515.,2370.));
      float haze=smoothstep(.704,.987,max(edge.x,edge.y));
      fogFactor=mix(fogFactor,1.,haze);
    }
    gl_FragColor.rgb = mix`
  )
}
// A few shielded washes of light on the tower. Applied to local stone/brick only.
// Glass and the window atlases have their own emission masks.
export function facadeWash(world) {
  const { env, mats } = world
  for (const key of ['stone', 'brick', 'concrete', 'solid']) {
    const m = mats[key]
    if (!m) continue
    const fn = m.onBeforeCompile
    m.onBeforeCompile = (shader, ...args) => {
      fn.call(m, shader, ...args)
      shader.uniforms.eve = env.dusk
      shader.vertexShader =
        'varying vec3 wallPoint;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nwallPoint=(modelMatrix*vec4(position,1.)).xyz;'
        )
      shader.fragmentShader =
        'uniform float eve; varying vec3 wallPoint;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        if(eve>.1){
          vec2 pos=wallPoint.xz-vec2(5.,26.);
          float r=length(pos);
          float edge=min(abs(abs(pos.x)-11.),abs(abs(pos.y)-11.));
          float h=wallPoint.y;
          float tower=(1.-smoothstep(19.,22.5,r))*smoothstep(9.,15.,h);
          float beam=exp(-edge*.67)*.44;
          float halo=exp(-abs(h-60.)*.57)*.95+.56*exp(-abs(h-49.2)*1.32);
          float base=(1.-smoothstep(18.,66.,r))*exp(-abs(h-8.2)*.15);
          vec3 light=vec3(1.,.64,.33)*(tower*(beam+halo+.12)+base*.36);
          outgoingLight+=light*diffuseColor.rgb;
        }
        #include <opaque_fragment>
      `
        )
    }
    m.customProgramCacheKey = () => 'evening' + key
  }
}
