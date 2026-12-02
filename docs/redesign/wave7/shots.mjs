// Wave 6 screenshot driver for trailhead-analytics.
// Launches headless Chromium over CDP, loads each route from a file://
// redirect page (direct localhost navigation is blocked on this VM),
// waits for animations to settle, records measurements, captures PNGs.
// Usage: node shots.mjs <base> <outdir>
// Base example: http://127.0.0.1:3101
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { openSync, writeFileSync, mkdirSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const CHROME = '/opt/meta-chromium/chrome'
const WEBGL_POLICY = '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt'
const WEBGL_SHA256 = '8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6'
const CDP_PORT = 20000 + randomBytes(2).readUInt16BE(0) % 20000
const TAG = randomBytes(4).toString('hex')
const PROFILE = '/tmp/trailhead-shots-chrome-' + TAG
const sleep = ms => new Promise(r => setTimeout(r, ms))

const base = process.argv[2]
const outdir = process.argv[3]
mkdirSync(outdir, { recursive: true })

const SHOTS = [
  { name: 'dashboard-1440', route: '/', width: 1440 },
  { name: 'dashboard-768', route: '/', width: 768 },
  { name: 'dashboard-390', route: '/', width: 390 },
  { name: 'clickmap-1440', route: '/', width: 1440, view: 'Click map' },
  { name: 'clickmap-768', route: '/', width: 768, view: 'Click map' },
  { name: 'clickmap-390', route: '/', width: 390, view: 'Click map' },
  { name: 'demo-1440', route: '/demo.html', width: 1440 },
  { name: 'demo-768', route: '/demo.html', width: 768 },
  { name: 'demo-390', route: '/demo.html', width: 390 },
  { name: 'trail-1440', route: '/trail.html', width: 1440 },
  { name: 'trail-768', route: '/trail.html', width: 768 },
  { name: 'trail-390', route: '/trail.html', width: 390 },
]

const MEASURE = `(() => {
  const out = { title: document.title, innerWidth, scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight, overflowX: document.documentElement.scrollWidth > innerWidth }
  const q = s => document.querySelector(s)
  const cs = el => { if (!el) return null; const c = getComputedStyle(el); const r = el.getBoundingClientRect()
    return { fontSize: c.fontSize, color: c.color, weight: c.fontWeight, height: Math.round(r.height), width: Math.round(r.width) } }
  out.summaryStrong = cs(q('.summary strong'))
  out.summaryLabel = cs(q('.summary span'))
  out.factsDd = cs(q('.facts dd'))
  out.factsDt = cs(q('.facts dt'))
  const scene = q('.scene svg')
  out.scene = scene ? { height: Math.round(scene.getBoundingClientRect().height), width: Math.round(scene.getBoundingClientRect().width) } : null
  out.articles = [...document.querySelectorAll('main article')].map(a => {
    const r = a.getBoundingClientRect(); const last = a.lastElementChild
    const lr = last ? last.getBoundingClientRect() : null
    return { h: Math.round(r.height), lastBottomGap: lr ? Math.round(r.bottom - lr.bottom) : null, cls: a.className }
  })
  out.notes = [...document.querySelectorAll('.note')].map(n => n.textContent)
  const hero = q('.hero .scene svg')
  out.hero = hero ? { height: Math.round(hero.getBoundingClientRect().height), light: !!q('.hero .scene .light') } : null
  const h1 = q('h1')
  out.h1 = h1 ? { text: h1.textContent, revealed: h1.classList.contains('is-visible'), words: h1.querySelectorAll('.word-reveal__word').length } : null
  out.lede = q('.lede')?.textContent || null
  const trail = [...document.querySelectorAll('.scene svg path')].map(p => p.getAttribute('d')).find(d => d && d.startsWith('M40,198'))
  out.trailOverCrest = !!trail
  out.dots = document.querySelectorAll('.map i').length
  return out
})()`

const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--hatch-webgl-allowed-domains-file=' + WEBGL_POLICY, '--hatch-webgl-allowed-domains-sha256=' + WEBGL_SHA256,
  '--remote-debugging-port=' + CDP_PORT, '--user-data-dir=' + PROFILE, '--window-size=1440,900', 'about:blank'],
  { stdio: ['ignore', 'ignore', openSync('/tmp/trailhead-shots-chrome-' + TAG + '.log', 'w')] })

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

try {
  for (const shot of SHOTS) {
    await send('Emulation.setDeviceMetricsOverride', { width: shot.width, height: 900, deviceScaleFactor: 1, mobile: shot.width <= 500 })
    const redirect = '/tmp/trailhead-shots-redirect-' + TAG + '.html'
    writeFileSync(redirect, '<!doctype html><meta charset="utf-8"><title>redirect</title><meta http-equiv="refresh" content="0; url=' + base + shot.route + '">')
    await send('Page.navigate', { url: 'file://' + redirect })
    // Wait for the app to render: dashboard mounts React, demo/trail are static.
    const stop = Date.now() + 15000
    while (Date.now() < stop) {
      const ready = await evalJs(`document.title !== 'redirect' && (document.querySelector('.summary, .facts, article, .map') ? true : false)`).catch(() => false)
      if (ready) break
      await sleep(300)
    }
    if (shot.view) {
      await evalJs(`[...document.querySelectorAll('nav button')].find(b => b.textContent === ${JSON.stringify(shot.view)})?.click(); true`)
    }
    await sleep(2200) // count-up (600ms), trail draw (900ms), word reveal settle
    const m = await evalJs(MEASURE)
    const png = await send('Page.captureScreenshot', { format: 'png' })
    writeFileSync(outdir + '/' + shot.name + '.png', Buffer.from(png.data, 'base64'))
    console.log(shot.name, JSON.stringify(m))
  }
} finally {
  ws.close()
  chrome.kill()
}
console.log('done')
