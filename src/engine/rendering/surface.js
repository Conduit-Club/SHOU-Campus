import { facadeWash } from './atmosphere.js'
import { glazing, groundDetail } from './glazing.js'
const ground = new Set(['lawn', 'soil', 'asphalt', 'paving', 'paint', 'turf'])
export function shaderOptions(model, world) {
  for (const [key, items] of model.materials)
    for (const mat of items) {
      const mats = { [key]: mat }
      glazing(mats, world.env)
      facadeWash({ mats, env: world.env })
      if (ground.has(key)) groundDetail(mat, key, world)
    }
}
export function surfaceOptions(model, time) {
  const twilight = time !== 'day',
    night = time === 'night'
  for (const [key, items] of model.materials)
    for (const mat of items) {
      if (mat.userData.windowMap) mat.emissiveIntensity = night ? 0.74 : twilight ? 0.41 : 0
      if (key === 'hot') mat.emissiveIntensity = night ? 2 : twilight ? 1 : 0
      if (key === 'illuminated') mat.emissiveIntensity = night ? 3.3 : twilight ? 2 : 0.02
      if (key === 'light') mat.emissiveIntensity = twilight ? 2.05 : 0.09
      if (key === 'gateInscriptions') mat.emissiveIntensity = night ? 0.128 : twilight ? 0.052 : 0
      if (key === 'lightTall') mat.emissiveIntensity = twilight ? 2.6 : 0
    }
}
