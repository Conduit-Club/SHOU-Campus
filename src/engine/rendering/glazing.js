import * as T from 'three'
function tintPatches(mat) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 terrainPoint;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n terrainPoint=position.xz;')
    shader.fragmentShader =
      `
    varying vec2 terrainPoint;
    float hash21(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float grassNoise(vec2 p){
      vec2 i=floor(p), f=fract(p),w=f*f*(3.-2.*f);
      return mix(mix(hash21(i),hash21(i+vec2(1,0)),w.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1)),w.x),w.y);
    }
    ` +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
     #include <map_fragment>
     vec2 p=terrainPoint;
     float a=.45*grassNoise(p*.017)+.29*grassNoise(p*.086)+.18*grassNoise(p*.43)+.08*grassNoise(p*1.94);
     diffuseColor.rgb*=mix(vec3(.55,.72,.69),vec3(1.57,1.2,1.12),a);
     diffuseColor.rgb*=1.+.025*sin(p.x*.6+p.y*.9);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.262,.129)*(.72+.62*a),.4*smoothstep(.57,.78,a));
    `
      )
  }
}
export function groundDetail(m, k, environment) {
  if (k === 'lawn') tintPatches(m)
  const { shading: tex, env } = environment
  const area = new T.Vector3(-890, -830, 1900)
  const fn = m.onBeforeCompile
  m.onBeforeCompile = (shader, ...args) => {
    fn.call(m, shader, ...args)
    shader.uniforms.contactTex = { value: tex }
    shader.uniforms.contactArea = { value: area }
    shader.uniforms.nightLamp = env.dusk
    shader.uniforms.treeShadows = env.trees
    shader.uniforms.streetLight = env.street
    shader.vertexShader =
      'varying vec2 floorPt;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloorPt=position.xz;')
    shader.fragmentShader =
      'uniform sampler2D contactTex;uniform vec3 contactArea;uniform float nightLamp, treeShadows, streetLight;varying vec2 floorPt;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec2 uvGround=(floorPt-contactArea.xy)/contactArea.z;
        float edge=1.-smoothstep(.465,.5,max(abs(uvGround.x-.5),abs(uvGround.y-.5)));
        vec3 cMask=texture2D(contactTex,uvGround).rgb;
        outgoingLight*=1.-(1.-mix(cMask.r,cMask.g,treeShadows))*edge*.91;
        outgoingLight+=vec3(1.,.47,.15)*cMask.b*nightLamp*streetLight*.46*edge;
        #include <opaque_fragment>
      `
      )
  }
  m.customProgramCacheKey = () => 'baseSoil' + k
}

export function glazing(mats, env) {
  // Mirror nearby streets and trees in lower windows. Use a wide sky for the high floors.
  for (const key of ['glass', 'glassWarm', 'skylight']) {
    const b = mats[key]
    if (!b) continue
    b.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, env)
      shader.vertexShader =
        'varying vec3 facadeP;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfacadeP=position;')
      shader.fragmentShader =
        'varying vec3 facadeP; uniform samplerCube campusProbe; uniform float showProbe; uniform sampler2D panorama; uniform float sunRotation; uniform float dusk; uniform float indoor;\n' +
        shader.fragmentShader
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 rWorld = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        vec2 panUv = vec2(atan(rWorld.z,rWorld.x)*0.15915494+0.5+sunRotation,asin(clamp(rWorld.y,-1.,1.))*.31830989+.5);
        vec3 skyCol = texture2D(panorama,panUv).rgb;
        float tilt = smoothstep(-.44,.06,rWorld.y);
        vec3 refl = mix(vec3(.073,.131,.133),skyCol*vec3(.75,.89,.97),tilt);
        float blendProbe=showProbe*(1.-smoothstep(.075,.36,rWorld.y))*(1.-smoothstep(9.,43.,facadeP.y))
          *(1.-smoothstep(80.,98.,length(facadeP.xz)));
        if(blendProbe>.001){
          // Approximate parallax against a campus-sized sphere and the near ground plane.
          vec3 origin=facadeP-vec3(0.,5.,0.);
          float b=dot(origin,rWorld);
          float d=sqrt(max(0.,b*b+12996.-dot(origin,origin)))-b;
          if(rWorld.y<-.003)d=min(d,facadeP.y/(-rWorld.y));
          vec3 hit=origin+d*rWorld;
          vec3 local=textureLod(campusProbe,normalize(hit),1.15).rgb;
          refl=mix(refl,local*vec3(.67,.81,.94),.91*blendProbe);
        }
        float Fres = pow(1.0-max(0.,dot(normal,normalize(vViewPosition))),3.);
        // A recessed curtain layer and slatted blinds: preserve the real metal bars in front.
        vec2 pane=vec2(facadeP.x+facadeP.z,facadeP.y);
        bool tower=facadeP.y>10.3&&facadeP.y<44.2&&max(abs(facadeP.x),abs(facadeP.z))<16.8;
        if(tower)pane.y*=.860416667;
        vec2 id=tower?floor((pane+vec2(19.42,-2.35))/vec2(3.235,4.)):floor(pane/vec2(3.1,4.15));
        float seed=fract(52.982*fract(dot(id,vec2(.06711056,.00583715))));
        float open=fract((pane.y-(tower?2.35:1.1))*.25);
        float blinds=1.-smoothstep(.4,.89,seed);
        float slats=.5+.5*cos(pane.y*55.+2.4*seed);
        float folds=.5+.5*cos((pane.x+rWorld.x*.46)*25.+seed);
        float fade=1.-smoothstep(62.,169.,length(vViewPosition));
        float curtain=(.04+.16*seed+.42*blinds)*smoothstep(.25+seed*.56,.31+seed*.56,open);
        float fine=fade*(.01+.026*blinds)*(slats+folds-.75);
        vec3 cloth=vec3(.57,.555,.44)*(tower?1.:.48);
        vec3 glazing=outgoingLight*(tower?.65:.59)+cloth*(curtain+fine)*(1.-.91*dusk);
        outgoingLight = glazing*(1.-.17*blendProbe) + refl*(.26+.4*Fres+.15*blendProbe)*(1.-.79*dusk);
        vec2 arc=facadeP.xz-vec2(11.45,11.34);
        if(dusk>.5&&min(arc.x,arc.y)>.0&&abs(length(arc)-29.32)<.047&&facadeP.y<5.15){
          float sector=atan(arc.x,arc.y)*20.371833;
          float room=.55+.20*sin(floor(sector*.25)*2.19)+.16*cos(sector*.92);
          float ceiling=smoothstep(3.98,4.93,facadeP.y);
          outgoingLight+=vec3(1.0,.62,.26)*room*(.13+.36*ceiling+.03*slats*fade);
        }
        outgoingLight += indoor*dusk*vec3(1.07,.633,.273)*(.87+.2*seed+.07*slats*fade);
        #include <opaque_fragment>
      `
      )
      shader.uniforms.indoor = { value: key === 'glassWarm' ? 0.86 : key === 'glass' ? 0.024 : 0.008 }
    }
    b.customProgramCacheKey = () => 'reflect' + key
  }
}
