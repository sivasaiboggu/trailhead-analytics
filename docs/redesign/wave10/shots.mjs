// Wave 8 screenshot driver for trailhead-analytics.
// Serves public/ plus the React vendor files from node_modules on
// 127.0.0.1, then captures viewport PNGs with headless Chromium over CDP.
// Usage: node shots.mjs <outdir> <tag>
// MongoDB is not available on this VM, so the dashboard shows its
// loading/error state; the hero, scene plate and field notes pages
// render fully. That limit is noted in the wave 8 report.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, dirname, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { openSync, writeFileSync, mkdirSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const outdir = process.argv[2]
const tag = process.argv[3] || 'shot'
mkdirSync(outdir, { recursive: true })

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1')
    let path = url.pathname
    if (path === '/') path = '/index.html'
    if (path === '/api/sessions') {
      const now = Date.now()
      const sample = process.env.SAMPLE === '1'
      const sessions = sample ? [
        { _id: 'a1b2c3d4e5f60718293a4b5c', count: 6, first: new Date(now - 42 * 60000).toISOString(), last: new Date(now - 31 * 60000).toISOString(), firstUrl: '/demo.html' },
        { _id: 'b2c3d4e5f60718293a4b5c6d', count: 3, first: new Date(now - 190 * 60000).toISOString(), last: new Date(now - 178 * 60000).toISOString(), firstUrl: '/trail.html' },
        { _id: 'c3d4e5f60718293a4b5c6d7e', count: 2, first: new Date(now - 1440 * 60000).toISOString(), last: new Date(now - 1432 * 60000).toISOString(), firstUrl: '/demo.html' },
      ] : []
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ sessions }))
    }
    if (path.startsWith('/api/sessions/')) {
      const id = decodeURIComponent(path.slice('/api/sessions/'.length))
      const now = Date.now()
      const base = id.startsWith('a1b2') ? now - 42 * 60000 : id.startsWith('b2c3') ? now - 190 * 60000 : now - 1440 * 60000
      const events = process.env.SAMPLE === '1' ? [
        { _id: id + 'e1', type: 'page', url: '/demo.html', timestamp: new Date(base).toISOString() },
        { _id: id + 'e2', type: 'click', url: '/demo.html', x: 412, y: 388, timestamp: new Date(base + 17000).toISOString() },
        { _id: id + 'e3', type: 'page', url: '/trail.html', timestamp: new Date(base + 64000).toISOString() },
        { _id: id + 'e4', type: 'click', url: '/trail.html', x: 220, y: 510, timestamp: new Date(base + 123000).toISOString() },
        { _id: id + 'e5', type: 'page', url: '/demo.html', timestamp: new Date(base + 240000).toISOString() },
        { _id: id + 'e6', type: 'click', url: '/demo.html', x: 640, y: 210, timestamp: new Date(base + 301000).toISOString() },
      ].slice(0, id.startsWith('a1b2') ? 6 : id.startsWith('b2c3') ? 3 : 2) : []
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ events }))
    }
    if (path === '/api/pages') return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(process.env.SAMPLE === '1' ? ['/demo.html', '/trail.html'] : []))
    if (path === '/api/clicks') {
      const clicks = process.env.SAMPLE === '1' ? [
        { x: 412, y: 388, width: 1440, height: 900 }, { x: 640, y: 210, width: 1440, height: 900 },
        { x: 220, y: 510, width: 1440, height: 900 }, { x: 700, y: 420, width: 1440, height: 900 },
        { x: 380, y: 360, width: 1440, height: 900 }, { x: 660, y: 240, width: 1440, height: 900 },
        { x: 410, y: 390, width: 1440, height: 900 }, { x: 250, y: 480, width: 1440, height: 900 },
        { x: 690, y: 400, width: 1440, height: 900 }, { x: 430, y: 370, width: 1440, height: 900 },
        { x: 610, y: 200, width: 1440, height: 900 }, { x: 230, y: 520, width: 1440, height: 900 },
      ] : []
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ clicks }))
    }
    let file
    if (path === '/vendor/react.js') file = join(root, 'node_modules/react/umd/react.production.min.js')
    else if (path === '/vendor/reactdom.js') file = join(root, 'node_modules/react-dom/umd/react-dom.production.min.js')
    else if (path === '/vendor/p5.js') file = join(root, 'node_modules/p5/lib/p5.min.js')
    else if (path === '/vendor/lenis.js') file = join(root, 'node_modules/lenis/dist/lenis.min.js')
    else if (path === '/vendor/gsap.js') file = join(root, 'node_modules/gsap/dist/gsap.min.js')
    else if (path === '/vendor/three.module.js') file = join(root, 'node_modules/three/build/three.module.js')
    else if (path.startsWith('/vendor/three.')) file = join(root, 'node_modules/three/build', path.slice('/vendor/'.length))
    else if (path.startsWith('/vendor/shaders/')) file = join(root, 'node_modules/shaders/dist', path.slice('/vendor/shaders/'.length))
    else file = join(root, 'public', path)
    const body = await readFile(file)
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404)
    res.end('not found')
  }
})
await new Promise(r => server.listen(0, '127.0.0.1', r))
const base = 'http://127.0.0.1:' + server.address().port

const CHROME = '/opt/meta-chromium/chrome'
const WEBGL_POLICY = '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt'
const WEBGL_SHA256 = '8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6'
const CDP_PORT = 20000 + randomBytes(2).readUInt16BE(0) % 20000
const TAG = randomBytes(4).toString('hex')
const SCRATCH = join(root, '.scratch', 'shots-chrome')
mkdirSync(SCRATCH, { recursive: true })
const PROFILE = join(SCRATCH, 'chrome-' + TAG)

const SHOTS = [
  { name: 'index-1440', route: '/', width: 1440, height: 900 },
  { name: 'index-768', route: '/', width: 768, height: 1024 },
  { name: 'index-390', route: '/', width: 390, height: 844 },
  { name: 'demo-1440', route: '/demo.html', width: 1440, height: 900 },
  { name: 'demo-768', route: '/demo.html', width: 768, height: 1024 },
  { name: 'demo-390', route: '/demo.html', width: 390, height: 844 },
  { name: 'trail-1440', route: '/trail.html', width: 1440, height: 900 },
  { name: 'trail-768', route: '/trail.html', width: 768, height: 1024 },
  { name: 'trail-390', route: '/trail.html', width: 390, height: 844 },
  { name: 'about-1440', route: '/about.html', width: 1440, height: 900 },
  { name: 'about-768', route: '/about.html', width: 768, height: 1024 },
  { name: 'about-390', route: '/about.html', width: 390, height: 844 },
  { name: 'index-1440-preview', route: '/', width: 1440, height: 900, scroll: 0.14 },
  { name: 'index-1440-mid', route: '/', width: 1440, height: 900, scroll: 0.45 },
  { name: 'index-1440-board', route: '/', width: 1440, height: 900, scroll: 0.82 },
  { name: 'index-390-mid', route: '/', width: 390, height: 844, scroll: 0.45 },
]

const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-webgpu',
  '--hatch-webgl-allowed-domains-file=' + WEBGL_POLICY, '--hatch-webgl-allowed-domains-sha256=' + WEBGL_SHA256,
  '--remote-debugging-port=' + CDP_PORT, '--user-data-dir=' + PROFILE, '--window-size=1440,900', 'about:blank'],
  { stdio: ['ignore', 'ignore', openSync(join(SCRATCH, 'shots-' + TAG + '.log'), 'w')] })

const deadline = Date.now() + 30000
while (true) {
  const res = await fetch('http://127.0.0.1:' + CDP_PORT + '/json/version').catch(() => null)
  if (res?.ok) break
  if (Date.now() >= deadline) throw Error('Chrome did not start DevTools')
  await delay(250)
}
const targets = await (await fetch('http://127.0.0.1:' + CDP_PORT + '/json/list')).json()
const page = targets.find(t => t.type === 'page')
if (!page) throw Error('no page target')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
let id = 0
const pending = new Map()
ws.onmessage = e => { const msg = JSON.parse(e.data); if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) } }
const send = (method, params = {}) => new Promise((res, rej) => {
  const mid = ++id
  pending.set(mid, m => m.error ? rej(new Error(method + ': ' + JSON.stringify(m.error))) : res(m.result))
  ws.send(JSON.stringify({ id: mid, method, params }))
})
const evalJs = async expression => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails))
  return r.result.value
}
await send('Page.enable')
await send('Runtime.enable')

const results = []
try {
  for (const shot of SHOTS) {
    await send('Emulation.setDeviceMetricsOverride', { width: shot.width, height: shot.height, deviceScaleFactor: 1, mobile: shot.width <= 500 })
    const redirect = join(SCRATCH, 'redirect-' + TAG + '.html')
    writeFileSync(redirect, '<!doctype html><meta charset="utf-8"><title>redirect</title><meta http-equiv="refresh" content="0; url=' + base + shot.route + '">')
    await send('Page.navigate', { url: 'file://' + redirect })
    await delay(1500)
    // Wait for the canvases to exist before measuring: p5 and Three.js
    // are large local files and this VM parses them slowly, slower
    // still while other workers build beside this one.
    const stop = Date.now() + 45000
    while (Date.now() < stop) {
      // On the landing, wait for the canvases themselves: the page
      // also has articles, so a generic ready check would pass
      // before p5 and Three.js have set up.
      const ready = await evalJs(`document.title !== 'redirect' && (location.pathname === '/' ? (!!document.querySelector('#hero-art canvas') && !!document.querySelector('#glass-wordmark canvas') && !!document.querySelector('#journey-sun canvas')) : (document.querySelector('.summary, .facts, article, .map') ? true : false))`).catch(() => false)
      if (ready) break
      await delay(500)
    }
    // Let the hero entrance finish before the shot: on a loaded VM
    // the animation frames run behind the page scripts.
    await delay(3500)
    if (shot.scroll) {
      await evalJs(`window.scrollTo(0, Math.round(document.body.scrollHeight * ${shot.scroll}))`)
      await delay(2500)
    }
    const info = await evalJs(`({ title: document.title, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, overflowX: document.documentElement.scrollWidth > window.innerWidth, heroCanvas: !!document.querySelector('#hero-art canvas'), glassCanvas: !!document.querySelector('#glass-wordmark canvas'), webgl: !!document.querySelector('#journey-sun canvas'), halftone: [...document.querySelectorAll('canvas[data-halftone]')].map(c => c.dataset.halftone || 'unset'), archivo: document.fonts ? document.fonts.check('800 16px Archivo') : null, h1: document.querySelector('h1')?.textContent || null, jsErrors: (window.__errors || []).length })`).catch(e => ({ error: String(e) }))
    const png = await send('Page.captureScreenshot', { format: 'png' })
    writeFileSync(outdir + '/' + tag + '-' + shot.name + '.png', Buffer.from(png.data, 'base64'))
    console.log(tag + '-' + shot.name, JSON.stringify(info))
    results.push({ shot: tag + '-' + shot.name, ...info })
  }
} finally {
  ws.close()
  chrome.kill()
  server.close()
}
console.log('done')
