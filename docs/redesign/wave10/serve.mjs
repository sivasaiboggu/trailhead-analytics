// Static server for screenshot and checkpoint runs only.
// Serves public/ plus vendor files from node_modules on 127.0.0.1,
// with empty API stubs so the dashboard renders its empty state
// instead of erroring (no MongoDB on this VM).
// Usage: node serve.mjs [port]  (default: a free port, printed)
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, dirname, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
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
const port = parseInt(process.argv[2] || '0', 10)
server.listen(port, '127.0.0.1', () => {
  console.log('serving on http://127.0.0.1:' + server.address().port)
})
