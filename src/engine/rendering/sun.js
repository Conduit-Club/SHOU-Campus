import * as T from 'three'
export function sunlight(world, renderer) {
  const { sun, hemi, env, sunVector, water } = world
  let lighting = '',
    dirty = true,
    shadowCenter = new T.Vector3(),
    shadowWidth = 0
  function invalidate() {
    renderer.shadowMap.needsUpdate = true
    dirty = true
    water.invalidate()
  }
  function apply(o) {
    if (lighting !== o.time) {
      const evening = o.time !== 'day',
        night = o.time === 'night'
      env.night.value = night ? 1 : 0
      renderer.toneMappingExposure = night ? 1.15 : evening ? 1.095 : 1.084
      world.setLight(evening, evening ? [-0.96, 0.34, 0.51] : [0.92, 0.87, 0.51])
      if (!evening) {
        sun.intensity = 2.46
        hemi.intensity = 1.66
        sun.color.set(0xfff6e8)
        hemi.color.set(0xe1f1ff)
        hemi.groundColor.set(0xd8dcf1)
      }
      if (evening && !night) {
        hemi.intensity = 1.06
        sun.intensity = 2.35
        env.horizonColor.value.set(0xcb9b92)
      }
      if (night) {
        sun.color.set(0xa1bbff)
        hemi.color.set(0x859ed4)
        hemi.groundColor.set(0x8c7798)
        hemi.intensity = 0.93
        sun.intensity = 0.75
        env.horizonColor.value.set(0x3a4a63)
      }
      lighting = o.time
    }
    invalidate()
  }
  function shadows(cam, target, lock) {
    const { shadow } = sun
    const x = cam.position.x,
      z = cam.position.z
    const distance = cam.isOrthographicCamera ? 1500 : cam.position.distanceTo(target)
    const span = cam.isOrthographicCamera
      ? 1430
      : distance < 106
        ? 169
        : distance < 330
          ? 321
          : distance < 700
            ? 613
            : distance < 1900
              ? 1100
              : 1800
    const center = new T.Vector3(target.x, 0, target.z)
    if (cam.position.y < 115 && distance > span * 0.89) center.set(x, 0, z).lerp(target, 0.33)
    if ((!dirty && lock) || (!dirty && shadowWidth === span && shadowCenter.distanceTo(center) < span * 0.23))
      return
    shadowCenter.copy(center)
    shadowWidth = span
    dirty = false

    sun.target.position.copy(center)
    sun.position.copy(center).addScaledVector(sunVector, span * 1.85)
    shadow.normalBias = span / 4400 + 0.021
    shadow.bias = -0.000055
    Object.assign(shadow.camera, { left: -span, right: span, bottom: -span, top: span, near: 2, far: span * 3.7 })
    shadow.camera.updateProjectionMatrix()
    sun.target.updateMatrixWorld()
    renderer.shadowMap.needsUpdate = true
    water.invalidate()
  }
  return { apply, shadows, invalidate }
}
