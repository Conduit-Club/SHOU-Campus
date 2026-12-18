export type Quality = 'auto' | 'economy' | 'high'
export const coarse = matchMedia('(pointer: coarse)').matches
export const compactDevice = coarse || Math.min(window.screen.width, window.screen.height) <= 600

/** A fixed size while moving avoids repeated render-target allocations.
 * Evaluate only continuous input, excluding idle time and warm-up frames. */
export class ResolutionController {
  private level = compactDevice ? 1 : 2
  private samples: number[] = []
  private last = 0
  private lastSwitch = 0
  private slack = 0
  private skipped = 0
  private idleFrame = 0
  private baseline: number[] = []
  private cadence = 1000 / 60
  get budget() {
    return this.cadence
  }
  // A native 30/32 Hz display has a 31–33 ms budget even with an idle GPU.
  // Only idle intervals count. Never learn a slow render path as the baseline.
  observe(now: number, busy: boolean) {
    const delta = now - this.idleFrame
    this.idleFrame = busy ? 0 : now
    if (!busy && delta > 3 && delta < 42) {
      this.baseline.push(delta)
      if (this.baseline.length >= 24) {
        const low = this.baseline.sort((a, b) => a - b)[5]
        this.cadence = Math.max(1000 / 60, Math.min(1000 / 30, low))
        this.baseline = []
      }
    }
  }
  mode: Quality = 'auto'
  get tier() {
    return this.mode === 'auto' ? this.level : this.mode === 'high' ? 2 : 0
  }
  set(mode: Quality) {
    this.mode = mode
    this.reset()
  }
  reset() {
    this.samples = []
    this.last = 0
    this.slack = 0
    this.skipped = 0
  }
  ratio(width: number, height: number, active: boolean) {
    const i = this.tier
    const limit = active
      ? compactDevice
        ? [0.34, 0.56, 1.15]
        : [0.64, 1.28, 2.24]
      : compactDevice
        ? [0.62, 1.16, 1.84]
        : [1.2, 2.25, 3.45]
    const ceiling = active ? [0.85, 1.3, 1.58] : [1.08, 1.65, 2]
    return Math.min(
      window.devicePixelRatio || 1,
      ceiling[i],
      Math.sqrt((limit[i] * 1e6) / Math.max(width * height, 1))
    )
  }
  sample(now: number, moving: boolean) {
    if (!moving || this.mode !== 'auto') {
      this.last = 0
      return false
    }
    const elapsed = now - this.last
    this.last = now
    if (elapsed <= 0 || elapsed > 240) {
      this.skipped = 2
      return false
    }
    if (this.skipped > 0) {
      --this.skipped
      return false
    }
    this.samples.push(elapsed)
    if (this.samples.length < 30) return false
    const times = this.samples.sort((a, b) => a - b)
    const p75 = times[22],
      median = times[14]
    this.samples = []
    const current = this.level
    if (p75 > this.cadence * 1.85 || median > this.cadence * 1.46) {
      this.level = Math.max(0, this.level - 1)
      this.slack = 0
    } else if (
      p75 < this.cadence * 1.15 &&
      median < this.cadence * 1.07 &&
      ++this.slack >= 4 &&
      now - this.lastSwitch > 6500
    ) {
      this.level = Math.min(compactDevice ? 1 : 2, this.level + 1)
      this.slack = 0
    } else if (p75 >= this.cadence * 1.15) {
      this.slack = 0
    }
    if (current === this.level) return false
    this.lastSwitch = now
    this.skipped = 3
    return true
  }
}
