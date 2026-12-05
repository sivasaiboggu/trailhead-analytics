import express from 'express'
import { MongoClient } from 'mongodb'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEvent } from './event.js'

// Static and vendor files resolve against this file, not the working
// directory, so starting the server from elsewhere still serves them.
const serverDir = dirname(fileURLToPath(import.meta.url))

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/trailhead'
// Bound to loopback by default (H2): the read APIs are anonymous and this is a
// demo-only build. An operator who serves it more widely must put auth in
// front of the read routes; set HOST only when that is in place.
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error(`Invalid PORT "${process.env.PORT}": use a whole number from 0 to 65535`)
  process.exit(1)
}

// One startup error boundary for the whole MongoDB setup (L1): client
// construction, connect and index creation. The connection string is never
// printed, it may carry credentials (H1). Only the failed stage and the
// driver's error name are reported.
let client
let events
{
  let stage = 'parse connection string'
  try {
    client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 3000 })
    stage = 'connect'
    await client.connect()
    events = client.db().collection('events')
    stage = 'create indexes'
    await events.createIndex({ session_id: 1, timestamp: 1, receivedAt: 1 })
    await events.createIndex({ type: 1, url: 1 })
  } catch (err) {
    console.error(`MongoDB startup failed at ${stage} (${err.name || 'error'}). Check that MongoDB is running or set MONGODB_URI`)
    process.exit(1)
  }
}

// The newest 100 sessions and the newest 1000 events of one journey (M3).
// The bounds keep a demo deployment from returning unbounded histories.
const SESSION_LIMIT = 100
const JOURNEY_LIMIT = 1000
const CLICK_LIMIT = 5000

const app = express()
app.disable('x-powered-by')
// Behind an HTTPS-terminating proxy the forwarded proto is the real one,
// so the same-origin check below compares against it.
app.set('trust proxy', 1)

// Every response carries nosniff so a browser never sniffs a served asset
// (tracker, dashboard, vendor scripts) into a different content type.
app.use((req, res, next) => { res.set('X-Content-Type-Options', 'nosniff'); next() })

// Liveness probe for operators and monitors. It pings the database on
// every check, so a database that dies after startup turns the probe to
// 503 instead of reporting ok while every API route fails.
app.get('/health', async (_, res) => {
  try {
    await client.db().command({ ping: 1 })
    res.json({ status: 'ok' })
  } catch {
    res.status(503).json({ status: 'unavailable' })
  }
})

// CORS allow-list (M6). With ALLOWED_ORIGINS unset the API answers only
// same-origin callers: the tracker is served from this origin in the demo.
// Operators embedding the tracker elsewhere set ALLOWED_ORIGINS to a
// comma-separated list of origins, e.g. "https://shop.example.com".
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
function corsOrigin(req) {
  const origin = req.headers.origin
  if (typeof origin !== 'string' || !origin) return null
  if (allowedOrigins.includes(origin)) return origin
  if (origin === `${req.protocol}://${req.get('host')}`) return origin
  return null
}
app.use('/api/events', (req, res, next) => {
  const origin = corsOrigin(req)
  if (origin) res.set({ 'Access-Control-Allow-Origin': origin, Vary: 'Origin' })
  res.set({ 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' })
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})
app.use(express.json({ limit: '8kb' }))
app.post('/api/events', async (req, res) => {
  let event
  try { event = parseEvent(req.body) } catch { return res.status(400).json({ error: 'Invalid event' }) }
  // Server-side receipt time (M8): the ordering key for sessions, journeys
  // and durations. The client timestamp is kept with the event.
  event.receivedAt = new Date()
  await events.insertOne(event)
  res.sendStatus(201)
})
app.get('/api/sessions', async (_, res) => {
  const rows = await events.aggregate([
    // One tie-breaker everywhere (M2): event time, then server receipt time,
    // then insertion order. The same order drives the journey query, so the
    // sessions list and the journey can no longer disagree on the first page.
    // First/last activity is the server receipt span (M8).
    { $sort: { timestamp: 1, receivedAt: 1, _id: 1 } },
    { $group: { _id: '$session_id', count: { $sum: 1 }, first: { $min: '$receivedAt' }, last: { $max: '$receivedAt' }, firstUrl: { $first: '$url' } } },
    { $sort: { last: -1, _id: 1 } },
    // One past the cap, so the response can say results were cut short.
    { $limit: SESSION_LIMIT + 1 }
  ]).toArray()
  res.json({ sessions: rows.slice(0, SESSION_LIMIT), truncated: rows.length > SESSION_LIMIT })
})
app.get('/api/sessions/:id', async (req, res) => {
  const found = await events.find({ session_id: req.params.id }).sort({ timestamp: 1, receivedAt: 1, _id: 1 }).limit(JOURNEY_LIMIT + 1).toArray()
  res.json({ events: found.slice(0, JOURNEY_LIMIT), truncated: found.length > JOURNEY_LIMIT })
})
app.get('/api/pages', async (_, res) => res.json((await events.distinct('url')).sort()))
app.get('/api/clicks', async (req, res) => {
  if (typeof req.query.url !== 'string') return res.status(400).json({ error: 'URL required' })
  // The url query is normalised the same way ingestion normalises it
  // (origin and path only), so a page URL with a query string or a
  // fragment still finds its clicks. An unparseable URL is a 400.
  let page
  try { page = new URL(req.query.url) } catch { return res.status(400).json({ error: 'Invalid URL' }) }
  if (!['https:', 'http:'].includes(page.protocol)) return res.status(400).json({ error: 'Invalid URL' })
  const url = page.origin + page.pathname
  // The heatmap shows real pointer clicks only (L5). Keyboard-triggered
  // clicks stay in the journey but never land on the map.
  const found = await events.find({ type: 'click', url, pointer: true }, { projection: { _id: 0, x: 1, y: 1, width: 1, height: 1 } }).limit(CLICK_LIMIT + 1).toArray()
  res.json({ clicks: found.slice(0, CLICK_LIMIT), truncated: found.length > CLICK_LIMIT })
})
for (const [name, path] of Object.entries({ react: 'react/umd/react.production.min.js', reactdom: 'react-dom/umd/react-dom.production.min.js', p5: 'p5/lib/p5.min.js', lenis: 'lenis/dist/lenis.min.js', gsap: 'gsap/dist/gsap.min.js' }))
  app.get('/vendor/' + name + '.js', (_, res) => res.sendFile(resolve(serverDir, 'node_modules', path)))
app.get('/vendor/three.module.js', (_, res) => res.sendFile(resolve(serverDir, 'node_modules/three/build/three.module.js')))
// three 0.187 splits its module build: three.module.js imports
// ./three.core.js, so the whole build directory is served under /vendor.
app.get('/vendor/three.:file', (req, res) => res.sendFile(resolve(serverDir, 'node_modules/three/build', 'three.' + req.params.file)))
// shaders.com WebGPU components (npm `shaders`, MIT): the Halftone
// print bands import createShader from here. The whole dist tree is
// served so the entry's relative imports resolve.
app.use('/vendor/shaders', express.static(resolve(serverDir, 'node_modules/shaders/dist')))
app.use(express.static(join(serverDir, 'public')))
app.use((err, req, res, next) => { console.error(err.message); res.status(err.status || 500).json({ error: 'Request failed' }) })
const server = app.listen(port, host, () => {
  console.log(`Trailhead listening on http://${host}:${server.address().port}`)
})
server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use`)
    process.exit(1)
  }
  throw err
})
