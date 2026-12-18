import { serve } from '../tools/shared/server.mjs'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'

const profiles = [
  { label: 'desktop', w: 1440, h: 900, mobile: false, dpr: 1 },
  { label: 'mobile-emulation', w: 390, h: 844, mobile: true, dpr: 2.75 },
]
const report = {
  note: 'Local Chromium hardware path. The phone profile emulates screen size, device pixel ratio and touch on the same host. It is not a physical phone.',
  scenarios: [],
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
async function settle(p) {
  await pause(250)
  await p.waitForFunction(() => !window.campusDiagnostics.inspect().detail?.pending.length, null, {
    timeout: 15000,
  })
  await pause(400)
}
async function sample(p, id, duration = 3100) {
  const data = await p.evaluate(async (ms) => {
    const inspect = () => window.campusDiagnostics.inspect()
    const begin = performance.now(),
      initial = inspect().painted
    let t = begin,
      prev = initial,
      last = begin,
      drawCalls = 0,
      triangles = 0
    const deltas = [],
      tiers = new Set()
    while (t - begin < ms) {
      t = await new Promise((r) => requestAnimationFrame(r))
      const snap = inspect()
      if (snap.painted === prev) continue
      if (t - begin > 370) deltas.push(t - last)
      last = t
      prev = snap.painted
      drawCalls = Math.max(drawCalls, snap.render.calls)
      triangles = Math.max(triangles, snap.render.triangles)
      tiers.add(snap.quality)
    }
    const s = inspect()
    return {
      deltas,
      calibratedFrameBudgetMs: +s.frameBudget.toFixed(2),
      frames: s.painted - initial,
      durationMs: t - begin,
      drawCalls,
      triangles,
      tiers: [...tiers],
      renderSize: [s.width, s.height],
      memory: s.memory,
      active: s.detail.active,
      proxy: s.detail.proxies,
    }
  }, duration)
  const { deltas, ...stats } = data
  assert(deltas.length > 0, id + ' did not animate')
  const sorted = deltas.sort((x, y) => x - y)
  const quantile = (k) => +sorted[Math.min(Math.floor(sorted.length * k), sorted.length - 1)].toFixed(2)
  const value = {
    id,
    ...stats,
    durationMs: Math.round(data.durationMs),
    fps: +((data.frames * 1000) / data.durationMs).toFixed(1),
    medianMs: quantile(0.5),
    p95Ms: quantile(0.95),
    maxMs: quantile(1),
    framesOver50ms: deltas.filter((dt) => dt > 50.5).length,
  }
  console.log(
    id,
    value.fps,
    'fps, P95',
    value.p95Ms,
    'ms, max calls',
    value.drawCalls,
    'triangles',
    value.triangles,
    'tier',
    value.tiers
  )
  return value
}
await serve(async (browser, url) => {
  for (const profile of profiles) {
    const { w, h, dpr, mobile, label } = profile
    console.log(label)
    const p = await browser.newPage({
      viewport: { width: w, height: h },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: dpr,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error' || /WebGL: INVALID|GL_INVALID/.test(m.text())) errors.push(m.text().slice(0, 260))
    })
    const nativeMs = await p.evaluate(async () => {
      const samples = []
      let prev = 0
      for (let i = 0; i < 24; i++) {
        const now = await new Promise((r) => requestAnimationFrame(r))
        if (prev) samples.push(now - prev)
        prev = now
      }
      return +samples.sort((a, b) => a - b)[10].toFixed(2)
    })
    await p.goto(url + '?diagnostics=1')
    await p.waitForFunction(() => window.campusDiagnostics?.inspect().view.ready, null, { timeout: 30000 })
    await settle(p)
    const startup = await p.evaluate(() => {
      const s = window.campusDiagnostics.inspect()
      const gl = document.querySelector('canvas').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const resources = performance
        .getEntriesByType('resource')
        .filter((r) => r.name.includes('.glb'))
        .map((r) => ({
          path: new URL(r.name).pathname,
          bytes: r.encodedBodySize,
          finished: Math.round(r.responseEnd),
        }))
      return {
        webgl: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
        firstRenderMs: Math.round(s.started + s.first),
        requests: resources,
        modelsBytes: resources.reduce((n, r) => n + r.bytes, 0),
        initial: s.detail,
      }
    })
    console.log(
      'First render',
      startup.firstRenderMs,
      'ms, including document and JS; GLB bytes after refinement',
      startup.modelsBytes
    )
    assert(startup.requests.every((r) => !r.path.includes('/rooms/')))
    assert.equal(startup.initial.missing.length, 0)
    const shots = []
    await p.evaluate(() => window.campusDiagnostics.spin())
    shots.push(await sample(p, 'orbit'))
    await p.evaluate(() => window.campusDiagnostics.spin())
    await settle(p)
    const idle = await p.evaluate(async () => {
      const q = window.campusDiagnostics,
        n = q.inspect().painted
      await new Promise((r) => setTimeout(r, 1100))
      return q.inspect().painted - n
    })
    await p.evaluate(() => window.campusDiagnostics.choose('plaza', 'walk', true))
    await settle(p)
    await p.keyboard.down('w')
    shots.push(await sample(p, 'walk'))
    await p.keyboard.up('w')
    await p.evaluate(() => window.campusDiagnostics.indoors('pool'))
    await pause(400)
    await p.keyboard.down('d')
    shots.push(await sample(p, 'indoor', 2350))
    await p.keyboard.up('d')
    await p.evaluate(() => window.campusDiagnostics.outside())
    await settle(p)
    await p.evaluate(() => window.campusDiagnostics.fly())
    shots.push(await sample(p, 'tour', 3600))
    const state = await p.evaluate(() => window.campusDiagnostics.inspect())
    assert.equal(state.detail.missing.length, 0)
    assert.equal(errors.length, 0, JSON.stringify(errors))
    report.scenarios.push({ profile, nativeMs, startup, idleRendersIn1100ms: idle, shots, errors })
    await p.close()
  }
})
await fs.mkdir('reports', { recursive: true })
await fs.writeFile('reports/performance.json', JSON.stringify(report, null, 2) + '\n')
