import { createServer, preview } from 'vite'
import { localBrowser } from './browser.mjs'
export async function serve(run, { dev = false, port = 0 } = {}) {
  const http = { port, host: '127.0.0.1', strictPort: false }
  const app = dev
    ? await createServer({ logLevel: 'error', server: http })
    : await preview({ logLevel: 'error', preview: http })
  if (dev) await app.listen()
  const url = app.resolvedUrls.local[0]
  let browser
  try {
    browser = await localBrowser()
    return await run(browser, url)
  } finally {
    await browser?.close()
    await app.close()
  }
}
