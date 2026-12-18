import { chromium } from 'playwright-core'
export async function localBrowser(gpu = true) {
  const args = ['--disable-background-networking', '--no-first-run']
  if (gpu) args.push('--enable-gpu', '--ignore-gpu-blocklist')
  let error
  const candidates = process.env.CHROME_PATH
    ? [{ executablePath: process.env.CHROME_PATH }]
    : [{ channel: 'chrome' }, { channel: 'msedge' }, {}]
  for (const candidate of candidates) {
    try {
      return await chromium.launch({ headless: true, args, ...candidate })
    } catch (e) {
      error = e
    }
  }
  throw error
}
