// One-off Wave 10 probe: WebGPU, WebGL2, glass wordmark, halftone.
// Spawns the provisioned Chromium directly over CDP, the same way
// the wave 8 shot driver does (WebGL policy file included).
// Usage: node docs/redesign/wave10/probe.mjs <base-url> <out-png>
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { writeFileSync, mkdirSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const base = process.argv[2]
const out = process.argv[3] || '/tmp/probe10.png'
const CHROME = '/opt/meta-chromium/chrome'
const WEBGL_POLICY =
  '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt'
const WEBGL_SHA256 = '8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6'
const CDP_PORT = 20000 + (randomBytes(2).readUInt16BE(0) % 20000)
const PROFILE = '/home/hatch/workspace/work/wave9/trailhead-analytics/.scratch/chrome-profile'
mkdirSync(PROFILE, { recursive: true })

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    '--enable-webgpu',
    '--hatch-webgl-allowed-domains-file=' + WEBGL_POLICY,
    '--hatch-webgl-allowed-domains-sha256=' + WEBGL_SHA256,
    '--remote-debugging-port=' + CDP_PORT,
    '--user-data-dir=' + PROFILE,
    '--window-size=1440,900',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'inherit'] },
)

const deadline = Date.now() + 30000
while (true) {
  const res = await fetch('http://127.0.0.1:' + CDP_PORT + '/json/version').catch(() => null)
  if (res?.ok) break
  if (Date.now() >= deadline) throw Error('Chrome did not start DevTools')
  await delay(250)
}
const targets = await (await fetch('http://127.0.0.1:' + CDP_PORT + '/json/list')).json()
const page = targets.find(t => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((res, rej) => {
  ws.onopen = res
  ws.onerror = rej
})
let id = 0
const pending = new Map()
ws.onmessage = e => {
  const msg = JSON.parse(e.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg)
    pending.delete(msg.id)
  }
}
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const mid = ++id
    pending.set(mid, m => (m.error ? rej(new Error(method + ': ' + JSON.stringify(m.error))) : res(m.result)))
    ws.send(JSON.stringify({ id: mid, method, params }))
  })
const evalJs = async expression => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails)
    throw new Error('page JS error: ' + JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails))
  return r.result.value
}
await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
// Navigate through a file:// redirect, as the wave 8 driver does:
// a direct jump from about:blank is refused by the local network
// access check (ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS).
const redirect = '/home/hatch/workspace/work/wave9/trailhead-analytics/.scratch/redirect.html'
writeFileSync(redirect, '<!doctype html><meta charset="utf-8"><title>redirect</title><meta http-equiv="refresh" content="0; url=' + base + '/_wave10-test.html">')
await send('Page.navigate', { url: 'file://' + redirect })
await delay(12000)
const info = await evalJs(`(() => {
  const c = document.createElement('canvas')
  const glass = document.querySelector('#glass-wordmark canvas')
  const glassImg = document.querySelector('#glass-wordmark img')
  const band = document.querySelector('canvas[data-halftone]')
  return {
    gpu: !!navigator.gpu,
    webgl2: !!c.getContext('webgl2'),
    glassCanvas: !!glass,
    glassCanvasSize: glass ? [glass.width, glass.height] : null,
    glassFallbackImg: !!glassImg,
    halftone: band ? band.dataset.halftone : null,
    halftoneLive: !!band?.classList.contains('is-live'),
    errors: window.__errors || [],
  }
})()`)
console.log(JSON.stringify(info, null, 1))
const png = await send('Page.captureScreenshot', { format: 'png' })
writeFileSync(out, Buffer.from(png.data, 'base64'))
ws.close()
chrome.kill()
console.log('shot saved to ' + out)
