// Browser smoke test (L7): loads the demo in headless Chrome, follows the
// demo -> trail link, records a real pointer click, and verifies both page
// views share one session and the click appears in the journey and the
// heatmap. It also checks the malformed-session recovery (M5), the
// double-inclusion guard (M7) and the dashboard auto-refresh (M1/L2), the
// pinned selection and visibility pause, the fetch timeout, the stale-data
// guard, the future-session expiry and the tracker failure warning.
//
// Run: node scripts/smoke.mjs
// Needs MongoDB running. Uses its own throwaway database and an OS-assigned
// port, both cleaned up afterwards. Direct navigation to localhost is blocked
// on this VM (ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS), so every leg
// starts from a file:// redirect page and in-app movement uses real link
// clicks, which the check exempts.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { MongoClient } from 'mongodb'
import { setTimeout as delay } from 'node:timers/promises'
import { openSync, rmSync, writeFileSync } from 'node:fs'

const CHROME = '/opt/meta-chromium/chrome'
// The DevTools port and the profile directory are unique per run, so two
// runs at once never clash. The run fails fast with a clear message when
// the chosen port is already taken.
const CDP_PORT = 20000 + randomBytes(2).readUInt16BE(0) % 20000
const TAG = randomBytes(4).toString('hex')
const PROFILE = '/tmp/trailhead-smoke-chrome-' + TAG
const REDIRECT = '/tmp/trailhead-smoke-redirect-' + TAG + '.html'
const dbName = 'trailhead_smoke_' + randomBytes(4).toString('hex')
const mongoUri = 'mongodb://127.0.0.1:27017/' + dbName
const sleep = ms => new Promise(r => setTimeout(r, ms))

const server = spawn(process.execPath, ['server.js'], {
  stdio: ['ignore', 'pipe', 'inherit'],
  env: { ...process.env, PORT: '0', MONGODB_URI: mongoUri }
})
let stdout = ''
server.stdout.on('data', chunk => { stdout += chunk })
async function listeningPort() {
  const deadline = Date.now() + 15000
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw Error('Server exited during startup')
    const match = stdout.match(/listening on http:\/\/127\.0\.0\.1:(\d+)/)
    if (match) return Number(match[1])
    await delay(100)
  }
  throw Error('Server did not report a listening port')
}

let chrome = null
let client = null
async function main() {
  const taken = await fetch('http://127.0.0.1:' + CDP_PORT + '/json/version').catch(() => null)
  if (taken?.ok) throw Error('CDP port ' + CDP_PORT + ' is already in use by another run')
  const port = await listeningPort()
  const base = 'http://127.0.0.1:' + port
  console.log('server on ' + base + ', database ' + dbName)
  writeFileSync(REDIRECT, '<!doctype html><meta charset="utf-8"><title>redirect</title><meta http-equiv="refresh" content="0; url=' + base + '/demo.html">')
  rmSync(PROFILE, { recursive: true, force: true })
  // This VM's Chromium refuses to start without the Hatch WebGL policy
  // flags (see the render audit's launch options for the same pair).
  const WEBGL_POLICY = '/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt'
  const WEBGL_SHA256 = '8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6'
  chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--hatch-webgl-allowed-domains-file=' + WEBGL_POLICY, '--hatch-webgl-allowed-domains-sha256=' + WEBGL_SHA256,
    '--remote-debugging-port=' + CDP_PORT, '--user-data-dir=' + PROFILE, '--window-size=1280,900', 'about:blank'],
    { stdio: ['ignore', 'ignore', openSync('/tmp/trailhead-smoke-chrome-' + TAG + '.log', 'w')] })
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
  const pausedRequests = []
  const consoleMessages = []
  ws.onmessage = e => {
    const msg = JSON.parse(e.data)
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
    if (msg.method === 'Fetch.requestPaused') pausedRequests.push(msg.params.requestId)
    if (msg.method === 'Runtime.consoleAPICalled') consoleMessages.push(msg.params)
  }
  const send = (method, params = {}) => new Promise((res, rej) => {
    const mid = ++id
    pending.set(mid, m => m.error ? rej(new Error(method + ': ' + JSON.stringify(m.error))) : res(m.result))
    ws.send(JSON.stringify({ id: mid, method, params }))
  })
  const evalJs = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true })
    if (r.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails))
    return r.result.value
  }
  const waitTitle = async (want, timeoutMs = 15000) => {
    const stop = Date.now() + timeoutMs
    while (Date.now() < stop) {
      if (await evalJs('document.title') === want) return
      await sleep(500)
    }
    throw new Error('timed out waiting for title ' + JSON.stringify(want))
  }
  const api = async path => {
    const res = await fetch(base + path)
    assert.equal(res.status, 200, path)
    return res.json()
  }
  await send('Page.enable')
  await send('Runtime.enable')

  // 1. Load the demo through the file:// redirect.
  await send('Page.navigate', { url: 'file://' + REDIRECT })
  await waitTitle('Field Notes · Demo')
  console.log('demo loaded')
  // 2. Malformed stored session (M5): corrupt the session, reload, and check
  // a fresh valid session is generated and its page view is recorded.
  await evalJs(`localStorage.setItem('trailhead.session', JSON.stringify({id: 123, last: 'soon'})); 'seeded'`)
  await send('Page.navigate', { url: 'file://' + REDIRECT })
  await waitTitle('Field Notes · Demo')
  await sleep(1500)
  const stored = JSON.parse(await evalJs(`localStorage.getItem('trailhead.session')`))
  assert.equal(typeof stored.id, 'string', 'regenerated session id is a string')
  assert.ok(stored.id.length > 0, 'regenerated session id is non-empty')
  assert.ok(Number.isFinite(stored.last), 'regenerated session activity is finite')
  let sessionId = stored.id
  console.log('malformed session regenerated: ' + sessionId.slice(0, 8) + '…')
  // 2b. A stored session time in the future never expires: store an
  // activity time an hour ahead, reload, and check a fresh session
  // replaces it instead of being reused indefinitely.
  await evalJs(`localStorage.setItem('trailhead.session', JSON.stringify({id: '${sessionId}', last: Date.now() + 3600000})); 'seeded'`)
  await send('Page.navigate', { url: 'file://' + REDIRECT })
  await waitTitle('Field Notes · Demo')
  await sleep(1500)
  const futureStored = JSON.parse(await evalJs(`localStorage.getItem('trailhead.session')`))
  assert.notEqual(futureStored.id, sessionId, 'future stored session is replaced')
  sessionId = futureStored.id
  console.log('future stored session replaced')
  // 3. A real pointer click at viewport (200, 300).
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 200, y: 300, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 200, y: 300, button: 'left', clickCount: 1 })
  await sleep(1500)
  console.log('pointer click recorded')
  // 4. Follow the link to the second demo page (same session, new page view).
  await evalJs(`document.querySelector('a[href="/trail.html"]').click(); 'ok'`)
  await waitTitle('Routes on the list · Field Notes')
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 200, y: 300, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 200, y: 300, button: 'left', clickCount: 1 })
  await sleep(1500)
  console.log('trail page loaded, second click recorded')
  // 5. Verify via the API: one session, two page views, clicks in the
  // journey and the heatmap.
  const journey = await api('/api/sessions/' + sessionId)
  const views = journey.events.filter(e => e.type === 'page_view')
  assert.equal(views.length, 2, 'two page views, got ' + views.length)
  assert.deepEqual(views.map(e => new URL(e.url).pathname), ['/demo.html', '/trail.html'], 'page views in visit order')
  const clicks = journey.events.filter(e => e.type === 'click')
  assert.ok(clicks.length >= 2, 'clicks in the journey, got ' + clicks.length)
  console.log('journey clicks:', JSON.stringify(clicks.map(e => ({ x: e.x, y: e.y, pointer: e.pointer }))))
  // The two real pointer clicks carry the flag; the scripted link click
  // (0, 0, detail 0) correctly does not.
  const pointerClicks = clicks.filter(e => e.x === 200 && e.y === 300)
  assert.ok(pointerClicks.length >= 2, 'real pointer clicks recorded, got ' + pointerClicks.length)
  assert.ok(pointerClicks.every(e => e.pointer === true), 'clicks carry the pointer flag')
  const heat = await api('/api/clicks?url=' + encodeURIComponent(base + '/demo.html'))
  assert.ok(heat.clicks.some(p => p.x === 200 && p.y === 300), 'demo click on the heatmap')
  console.log('session ' + sessionId.slice(0, 8) + '…: ' + journey.events.length + ' events, heatmap has the click')
  // 6. Double inclusion (M7): inject the tracker twice on the dashboard page
  // and check only one page view is recorded for it.
  await evalJs(`document.querySelector('header a[href="/"]').click(); 'ok'`)
  await waitTitle('Trailhead · Session analytics')
  await sleep(4000)
  const dashText = await evalJs(`document.getElementById('app').innerText`)
  assert.ok(dashText.includes(sessionId.slice(0, 8)), 'dashboard shows the session')
  assert.ok(/Updated \d/.test(dashText), 'dashboard shows an Updated time')
  const inject = `(() => { const s = document.createElement('script'); s.async = true; s.src = '/tracker.js'; document.head.appendChild(s); return 'injected' })()`
  await evalJs(inject)
  await sleep(2000)
  await evalJs(inject)
  await sleep(2000)
  const after = await api('/api/sessions/' + sessionId)
  assert.equal(after.events.filter(e => e.type === 'page_view' && new URL(e.url).pathname === '/').length, 1, 'double inclusion recorded one page view')
  console.log('double inclusion guard holds: one dashboard page view')
  // 7. Auto-refresh (M1/L2): the Updated time advances on its own.
  const before = await evalJs(`document.getElementById('app').innerText`)
  const updatedBefore = before.match(/Updated ([0-9: ]+[AP]M)/)?.[1]
  const stop = Date.now() + 20000
  let updatedAfter = updatedBefore
  while (Date.now() < stop) {
    await sleep(1000)
    const text = await evalJs(`document.getElementById('app').innerText`)
    updatedAfter = text.match(/Updated ([0-9: ]+[AP]M)/)?.[1]
    if (updatedAfter && updatedAfter !== updatedBefore) break
  }
  assert.ok(updatedAfter && updatedAfter !== updatedBefore, 'Updated time advanced (' + updatedBefore + ' -> ' + updatedAfter + ')')
  console.log('auto-refresh advanced Updated: ' + updatedBefore + ' -> ' + updatedAfter)
  // 8. Heatmap view renders the recorded clicks as dots. The page list
  // defaults to '/' (the dashboard page view), which has no clicks, so
  // select the demo page explicitly.
  await evalJs(`[...document.querySelectorAll('nav button')].find(b => b.textContent === 'Click map').click(); 'ok'`)
  await sleep(2500)
  await evalJs(`const sel = document.querySelector('select'); const opt = [...sel.options].find(o => o.value.endsWith('/demo.html')); sel.value = opt.value; sel.dispatchEvent(new Event('change', {bubbles: true})); 'ok'`)
  await sleep(2500)
  const dots = await evalJs(`document.querySelectorAll('.map i').length`)
  assert.ok(dots >= 1, 'heatmap dots rendered, got ' + dots)
  console.log('heatmap view renders ' + dots + ' dot(s)')
  // 9. Pinned selection: back on the Sessions view, post a newer session,
  // refresh, and check the journey still shows the first session instead
  // of switching to the newcomer.
  await evalJs(`[...document.querySelectorAll('nav button')].find(b => b.textContent === 'Sessions').click(); 'ok'`)
  await sleep(2500)
  const newer = randomUUID()
  const newerPost = await fetch(base + '/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: newer, type: 'page_view', url: base + '/demo.html', timestamp: new Date().toISOString() }) })
  assert.equal(newerPost.status, 201, 'newer session posted')
  await evalJs(`[...document.querySelectorAll('nav button')].find(b => b.textContent === 'Refresh').click(); 'ok'`)
  await sleep(2500)
  const pressedTitle = await evalJs(`[...document.querySelectorAll('.row')].find(r => r.getAttribute('aria-pressed') === 'true').title`)
  assert.equal(pressedTitle, sessionId, 'pinned session still selected after a newer session arrives')
  const journeyArticle = await evalJs(`document.querySelectorAll('article')[1].innerText`)
  assert.ok(journeyArticle.includes('/trail.html'), 'journey still shows the pinned session')
  console.log('pinned selection holds after a newer session arrives')
  // 10. Auto-refresh pauses while hidden: hide the tab, count API calls,
  // wait past a refresh interval, and check none arrive, then show it
  // again and check calls resume.
  await evalJs(`window.__apiCalls = 0; const realFetch = window.fetch.bind(window); window.fetch = (...a) => { if (String(a[0]).includes('/api/')) window.__apiCalls++; return realFetch(...a); }; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); 'ok'`)
  const hiddenBefore = await evalJs(`window.__apiCalls`)
  await sleep(12000)
  const hiddenAfter = await evalJs(`window.__apiCalls`)
  assert.equal(hiddenAfter, hiddenBefore, 'no API calls while hidden, got ' + (hiddenAfter - hiddenBefore))
  await evalJs(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); 'ok'`)
  await sleep(12000)
  const visibleAfter = await evalJs(`window.__apiCalls`)
  assert.ok(visibleAfter > hiddenAfter, 'API calls resume when visible, got ' + (visibleAfter - hiddenAfter))
  console.log('auto-refresh pauses while hidden and resumes when visible')
  // 11. A failed fetch never shows another session's journey: pause the
  // journey request for the newer session, answer it with a 500, select
  // that session, and check the old journey is gone.
  await send('Fetch.enable', { patterns: [{ urlPattern: base + '/api/sessions/*' }] })
  await evalJs(`[...document.querySelectorAll('.row')].find(r => r.title === '${newer}').click(); 'ok'`)
  await sleep(1500)
  for (const requestId of [...pausedRequests]) {
    await send('Fetch.fulfillRequest', { requestId, responseCode: 500, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from(JSON.stringify({ error: 'Request failed' })).toString('base64') }).catch(() => {})
  }
  pausedRequests.length = 0
  await sleep(2000)
  const failedArticle = await evalJs(`document.querySelectorAll('article')[1].innerText`)
  assert.ok(failedArticle.includes('Could not load data'), 'failed journey shows an error, got: ' + failedArticle.slice(0, 200))
  assert.ok(!failedArticle.includes('/trail.html'), 'old journey is not shown for the new session')
  await send('Fetch.disable')
  console.log('failed fetch shows an error, not the last session journey')
  // 12. A hung request settles as a failure: pause API requests, refresh,
  // and watch for the failure report. The poller retries on its own, so
  // the report is only up for about a second: sample the text instead of
  // checking once. Then let the requests through and check a later
  // refresh works.
  await send('Fetch.enable', { patterns: [{ urlPattern: base + '/api/*' }] })
  await evalJs(`[...document.querySelectorAll('nav button')].find(b => b.textContent === 'Refresh').click(); 'ok'`)
  let sawFailure = false
  const failStop = Date.now() + 15000
  while (Date.now() < failStop) {
    await sleep(250)
    const t = await evalJs(`document.getElementById('app').innerText`)
    if (t.includes('Refresh failed')) { sawFailure = true; break }
  }
  assert.ok(sawFailure, 'hung request reports a failure')
  for (const requestId of [...pausedRequests]) {
    await send('Fetch.continueRequest', { requestId }).catch(() => {})
  }
  pausedRequests.length = 0
  await send('Fetch.disable')
  await evalJs(`[...document.querySelectorAll('nav button')].find(b => b.textContent === 'Refresh').click(); 'ok'`)
  await sleep(3000)
  const recoveredText = await evalJs(`document.getElementById('app').innerText`)
  assert.ok(!recoveredText.includes('Refresh failed'), 'dashboard recovers after the stall')
  assert.ok(/Updated \d/.test(recoveredText), 'dashboard shows an Updated time after recovery')
  console.log('hung request settles as a failure and a later refresh works')
  // 13. A rejected event warns once: stub fetch to answer 400 for event
  // posts, reload the demo, and check for the warning.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: '(function () { var realFetch = window.fetch.bind(window); window.fetch = function (input, init) { var u = String((input && input.url) || input); if (u.indexOf("/api/events") !== -1) return Promise.resolve(new Response(JSON.stringify({ error: "Invalid event" }), { status: 400, headers: { "Content-Type": "application/json" } })); return realFetch(input, init); }; })()' })
  await send('Page.navigate', { url: 'file://' + REDIRECT })
  await waitTitle('Field Notes · Demo')
  await sleep(2000)
  const warnings = consoleMessages.filter(m => m.type === 'warning').map(m => (m.args || []).map(a => a.value || a.description || '').join(' '))
  assert.ok(warnings.some(w => w.indexOf('[trailhead]') !== -1), 'tracker warns on a rejected event, got ' + JSON.stringify(warnings))
  console.log('tracker warns when the server rejects an event')
  ws.close()
  console.log('Smoke test passed.')
}

try {
  await main()
} catch (err) {
  console.error('Smoke test failed: ' + (err?.message || err))
  process.exitCode = 1
} finally {
  if (chrome) chrome.kill()
  server.kill()
  try {
    client = new MongoClient(mongoUri)
    await client.connect()
    await client.db().dropDatabase()
    await client.close()
    console.log('Dropped throwaway database ' + dbName + '.')
  } catch (err) {
    console.error('Could not drop the throwaway database ' + dbName + ': ' + err.message)
  }
}
