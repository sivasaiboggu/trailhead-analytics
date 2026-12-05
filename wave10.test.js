// Wave 10 checks: trail poster tokens, the Glass Slab Logo wordmark,
// the Halftone print bands, the honest FAQ, and the brand skill.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const index = read('public/index.html')
const about = read('public/about.html')
const css = read('public/style.css')
const server = read('server.js')
const pkg = JSON.parse(read('package.json'))
const halftone = read('public/halftone.js')
const mountEntry = read('components/glass-slab-logo/mount-entry.tsx')
const buildGlass = read('scripts/build-glass.mjs')
const skill = read('docs/redesign/wave10/brand-skill/SKILL.md')

test('poster tokens: terracotta, Archivo, 0px corners', () => {
  assert.match(css, /--accent:#c05a2e;/)
  assert.match(css, /--clay:#c05a2e;/)
  assert.match(css, /--radius-card:0;/)
  assert.match(css, /--radius-control:0;/)
  assert.match(css, /--radius-pin:0;/)
  assert.match(css, /font-family:'Archivo';/)
  assert.match(css, /--font:'Archivo',Arial,Helvetica,sans-serif;/)
  assert.doesNotMatch(css, /Spectral/)
  assert.match(css, /--ease-out:cubic-bezier\(\.16,1,\.3,1\);/)
})

test('glass slab logo is the hero wordmark', () => {
  assert.ok(pkg.dependencies.react, 'react is wired into the served pages')
  assert.match(index, /class="glass-wordmark" id="glass-wordmark"/)
  assert.match(index, /src="\/glass\/mount-entry\.js"/)
  assert.match(index, /href="\/glass\/mount-entry\.css"/)
  assert.match(mountEntry, /GlassSlabLogo/)
  assert.match(mountEntry, /from '\.\/glass-slab-logo'/)
  assert.match(mountEntry, /logo="\/wordmark\.svg"/)
  assert.match(mountEntry, /'#C05A2E'/)
  assert.match(mountEntry, /backgroundImage/)
  assert.match(mountEntry, /backgroundColor="transparent"/)
  assert.match(mountEntry, /probe\.onerror/)
  assert.ok(existsSync(new URL('public/glass/mount-entry.js', import.meta.url)))
  assert.ok(existsSync(new URL('public/glass/mount-entry.css', import.meta.url)))
  assert.ok(existsSync(new URL('public/wordmark.svg', import.meta.url)))
  assert.match(read('public/wordmark.svg'), /TRAILHEAD/)
  assert.match(read('public/wordmark.svg'), /Archivo/)
  assert.match(buildGlass, /esbuild/)
  assert.match(pkg.scripts['build:glass'], /build-glass/)
  assert.ok(existsSync(new URL('components/glass-slab-logo/glass-slab-logo.tsx', import.meta.url)))
  assert.match(read('components/glass-slab-logo/glass-slab-logo.tsx'), /ReactDrops Component License/)
})

test('halftone bands: WebGPU first, CSS dots underneath', () => {
  assert.ok(pkg.dependencies.shaders, 'shaders is installed')
  assert.match(server, /\/vendor\/shaders/)
  assert.match(server, /node_modules\/shaders\/dist/)
  assert.match(index, /src="\/halftone\.js"/)
  assert.match(index, /<canvas data-halftone><\/canvas>/)
  assert.match(halftone, /createShader/)
  assert.match(halftone, /shaders\/js\/bundle\.js/)
  assert.match(halftone, /Halftone/)
  assert.match(halftone, /blackColor: '#C05A2E'/)
  assert.match(halftone, /navigator\.gpu/)
  assert.match(halftone, /data-halftone/)
  assert.match(css, /\.halftone-band\{[^}]*background-image:radial-gradient\(circle/)
  assert.match(css, /\.halftone-band canvas\.is-live\{display:block\}/)
  assert.match(about, /class="halftone-band"/)
  assert.match(about, /src="\/halftone\.js"/)
})

test('poster hero: real photo, honest fallback, poster type', () => {
  assert.match(index, /class="hero__photo" src="https:\/\/images\.unsplash\.com\/photo-1497334426377-e0794ccee290\?auto=format&fit=crop&w=2400&q=80"/)
  assert.match(index, /alt="Layered mountain ridges in orange light at sunrise"/)
  assert.match(index, /onerror="this\.remove\(\)"/)
  assert.match(css, /\.hero\{[^}]*background:#7e3416/)
  assert.match(css, /\.hero\.poster h1\{[^}]*color:#fdfcf6/)
  assert.match(index, /Ricardo Gomez Angel on Unsplash/)
  assert.match(about, /Ricardo Gomez Angel on Unsplash/)
  assert.match(about, /class="scene scene--photo"/)
})

test('landing has three features, an honest FAQ, and a closing CTA', () => {
  assert.match(index, /<h2 id="notes-h">What Trailhead keeps note of</)
  assert.match(index, /class="note-wide"/)
  assert.match(index, /<section class="faq" id="faq"/)
  assert.match(index, /<h2 id="faq-h">Asked, answered plainly</)
  assert.match(index, /What does Trailhead record\?/)
  assert.match(index, /Do I need an account to try it\?/)
  assert.match(index, /Where does the data live\?/)
  assert.match(index, /Is the demo traffic real\?/)
  assert.match(index, /What does it cost\?/)
  assert.match(index, /data-moment="letters-assemble">Start with the demo</)
  assert.doesNotMatch(index, /lorem|Lorem/)
})

test('brand skill records the finished poster', () => {
  assert.match(skill, /#C05A2E/)
  assert.match(skill, /Archivo/)
  assert.match(skill, /Glass Slab Logo/)
  assert.match(skill, /Halftone/)
  assert.match(skill, /Never do/)
  assert.match(skill, /Ricardo Gomez Angel/)
})

test('no em-dash in any new or changed Wave 10 file', () => {
  for (const [name, text] of [['index.html', index], ['about.html', about], ['halftone.js', halftone], ['mount-entry.tsx', mountEntry], ['build-glass.mjs', buildGlass], ['style.css', css], ['server.js', server], ['brand skill', skill]]) {
    assert.doesNotMatch(text, /—/, name + ' carries an em-dash')
  }
})
