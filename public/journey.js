// The trail, drawn as you scroll. Ported from SELENE's drawn
// trajectory (scrolltide-ai-studio, library/selene.md) and the
// drawn-path pattern (patterns/drawn.md), into Trailhead's own stack.
//
// The scroll moment, in one sentence: scrolling walks the camera
// along the ridge from the noticeboard at first light, the morning
// mist parts, and the trail line draws itself from the north gate
// to the lunch rock, with a pine pin riding the line and the
// distance ticking up to 8.4 km.
//
// Beats, as windows of progress (see patterns/engine.md):
//   0.00-0.18  the mist clears off the ridge
//   0.04-0.60  the camera moves along the ridge, layers parting
//   0.10-0.92  the trail draws itself, pin riding, distance ticking
//   0.92-1.00  the paper apron climbs in and hands to the dashboard
//
// Waypoints (north gate, first wooden bridge, second cairn, lunch
// rock) fill as the pin passes them, and the climbed readout walks
// from 0 to 620 m with the drawn line. The trail path carries
// pathLength="1", so the dash draw is real: without it the line
// showed whole from the first frame.
//
// One scroll loop runs the page (public/scroll-engine.js). This
// section only subscribes to it. The clay sun is Three.js, driven
// by the same loop; the ridges and the trail are layered SVG cut
// from one drawing, in a landscape and a portrait cut.
import * as THREE from 'three'

const STEPS = [
  { no: 'First', title: 'First light', body: 'A visit starts with a page view. Trailhead writes it down with the time and the page, before anything else happens.' },
  { no: 'Then', title: 'Over the ridge', body: 'Clicks and page moves join the same line, in order, so the middle of a visit reads like the middle of a walk.' },
  { no: 'Last', title: 'The pin', body: 'Every click lands on the map where it happened. The whole visit ends as one pinned note, ready to read.' }
]
const WINDOW = [0.10, 0.92]
const DISTANCE_KM = 8.4
const ASCENT_M = 620

const section = document.getElementById('journey')
if (!section) {
  // No trail stage on this page.
} else {
  startTrail()
}

function startTrail() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const engine = window.TrailScroll
  if (!engine) return

  const pin = section.querySelector('.journey-pin')
  const world = section.querySelector('.journey-world')
  const haze = section.querySelector('.layer-haze')
  const lights = [...section.querySelectorAll('.layer-light')]
  const readout = section.querySelector('.journey-km')
  const climb = section.querySelector('.journey-m')
  const stepNo = section.querySelector('.step-no')
  const stepTitle = section.querySelector('.step-title')
  const stepBody = section.querySelector('.step-body')
  const stepCard = section.querySelector('.journey-step')
  const bars = [...section.querySelectorAll('.leg-bars i')]
  const topRow = section.querySelector('.journey-top')

  const small = () => window.matchMedia('(max-width: 767px)').matches
  let cut = null
  let layers = {}
  let activeSvg = null
  let trail = null
  let rider = null
  let waypoints = []

  // Where a point sits along the trail, as a fraction of its length,
  // found by sampling the path. A waypoint fills when the drawn
  // line reaches it.
  function fractionAlong(path, x, y) {
    if (!path) return 0
    const total = path.getTotalLength()
    let best = 0
    let bestD = Infinity
    for (let i = 0; i <= 200; i++) {
      const pt = path.getPointAtLength(total * i / 200)
      const d = (pt.x - x) * (pt.x - x) + (pt.y - y) * (pt.y - y)
      if (d < bestD) { bestD = d; best = i / 200 }
    }
    return best
  }

  function selectCut() {
    const name = small() ? 'm' : 'd'
    if (cut === name && trail) return
    cut = name
    layers = {
      far: section.querySelector('.layer-far'),
      mid: section.querySelector('.layer-mid'),
      near: section.querySelector('.layer-near')
    }
    activeSvg = section.querySelector('.layer-near-' + name)
    trail = section.querySelector('.trail-path-' + name)
    rider = section.querySelector('.trail-rider-' + name)
    if (trail) {
      trail.style.strokeDasharray = '1 1'
      trail.style.strokeDashoffset = '1'
      waypoints = [...section.querySelectorAll('.layer-near-' + name + ' .waypoint')].map(function (g) {
        const dot = g.querySelector('.waypoint-dot')
        return { el: g, frac: fractionAlong(trail, parseFloat(dot.getAttribute('cx')), parseFloat(dot.getAttribute('cy'))) }
      })
    }
    sizeLayers()
    render(lastP)
  }

  // Each layer wrapper is exactly as wide as its drawn scene, so the
  // scene always reaches past the frame. A CSS transform on the SVG
  // or on any of its ancestors makes Chrome fall back to meet, which
  // leaves the sky showing through at the right edge, so the camera
  // pan moves the wrapper with left, never with transform.
  function sizeLayers() {
    if (!activeSvg) return
    const pinRect = pin.getBoundingClientRect()
    const vb = activeSvg.viewBox.baseVal
    if (!vb || !vb.width) return
    const scale = Math.max(pinRect.width / vb.width, pinRect.height / vb.height)
    const w = vb.width * scale
    for (const layer of [layers.far, layers.mid, layers.near]) {
      if (layer) layer.style.width = w + 'px'
    }
  }

  // The clay sun, rising as the morning advances. One small Three.js
  // scene, driven by the same single loop as everything else.
  // The markup carries a still clay sun behind the canvas: it shows
  // whenever WebGL or its shader fails, and the first good render
  // hides it.
  let sun = null
  try {
    sun = buildSun(section.querySelector('#journey-sun'))
  } catch (err) {
    sun = null
  }

  let lastP = 0
  let current = -1

  function render(p) {
    lastP = p
    const { clamp, easeOutCubic, range, lerp } = engine

    // Mist clears first, then the light pool settles.
    const mist = 1 - range(p, 0, 0.18)
    if (haze) haze.style.opacity = String(mist * 0.55)
    for (const pool of lights) {
      pool.style.opacity = String(0.25 + 0.4 * (1 - mist))
      pool.style.transform = 'translate3d(' + (-40 * mist) + 'px, 0, 0)'
    }
    if (topRow) topRow.style.opacity = reduced ? '1' : String(range(p, 0.02, 0.1) * (1 - range(p, 0.92, 1)))

    // Camera move: the layers part, near fastest, far slowest. The
    // pan uses the slack between the drawn scene and the frame, so
    // the trail never runs out of picture. It moves with left, not
    // transform: see sizeLayers.
    const pan = cameraPan()
    const setX = (el, f) => { if (el) el.style.left = (-pan * f) + 'px' }
    setX(layers.far, 0.35)
    setX(layers.mid, 0.65)
    setX(layers.near, 1)

    // The trail draws itself, one leg at a time; the pin rides the
    // leg being drawn and the distance ticks up with the line.
    const u = range(p, WINDOW[0], WINDOW[1]) * STEPS.length
    const active = clamp(Math.floor(u), 0, STEPS.length - 1)
    const drawn = (active + easeOutCubic(clamp(u - active))) / STEPS.length
    if (trail) {
      trail.style.strokeDashoffset = String(1 - drawn)
      if (rider) {
        const pt = trail.getPointAtLength(trail.getTotalLength() * drawn)
        rider.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')')
      }
    }
    if (readout) {
      // The distance walks with the pin: the same drawn fraction,
      // so the number never races ahead of the line.
      readout.textContent = (drawn * DISTANCE_KM).toFixed(1)
    }
    // The climbed metres walk with the line too, and each waypoint
    // fills as the pin passes it.
    if (climb) climb.textContent = String(Math.round(drawn * ASCENT_M))
    for (const wp of waypoints) wp.el.classList.toggle('is-passed', drawn >= wp.frac)

    // The step caption changes only when the leg changes.
    if (active !== current) {
      current = active
      const step = STEPS[active]
      if (stepNo) stepNo.textContent = step.no
      if (stepTitle) stepTitle.textContent = step.title
      if (stepBody) stepBody.textContent = step.body
      bars.forEach((bar, i) => bar.classList.toggle('is-on', i <= active))
      if (stepCard) {
        stepCard.classList.remove('is-in')
        void stepCard.offsetWidth
        stepCard.classList.add('is-in')
      }
    }

    // The caption fades as the paper apron climbs in. Under reduced
    // motion it stays put: nothing hides while the reader is there.
    if (stepCard) stepCard.style.opacity = reduced ? '1' : String(1 - range(p, 0.92, 1))

    // Exit: the paper apron climbs in and hands to the dashboard.
    // Top, not transform: a transform on an ancestor of the scene
    // SVGs would break their slice fit on the way out.
    const exit = range(p, 0.92, 1)
    if (world) world.style.top = (-exit * 100) + 'svh'

    if (sun && !sun.dead) renderSun(sun, p, 0)
  }

  // How far the camera can pan: the slack between the drawn scene
  // and the frame, measured live so it holds at every width. The
  // slack is the scene width minus the pin width: the wrapper is
  // already exactly as wide as the scene, so its own rect is no
  // use for this.
  function cameraPan() {
    const svg = activeSvg
    if (!svg) return 0
    const pinRect = pin.getBoundingClientRect()
    const vb = svg.viewBox.baseVal
    if (!vb || !vb.width) return 0
    const scale = Math.max(pinRect.width / vb.width, pinRect.height / vb.height)
    const slack = Math.max(0, vb.width * scale - pinRect.width)
    return slack * 0.9 * engine.range(lastP, 0.04, 0.6)
  }

  selectCut()
  window.addEventListener('resize', () => { sizeLayers(); selectCut() })
  engine.drive(section, (p) => render(p))
  render(0)

  // The sun's slow breathing is time-based, so it rides the same
  // single loop as a subscriber, and only while the stage is on
  // screen. Under reduced motion the sun stands still.
  if (sun && !reduced) {
    engine.onFrame((time) => {
      const rect = section.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > window.innerHeight) return
      renderSun(sun, lastP, time)
    })
  }
}

function buildSun(holder) {
  if (!holder) return null
  // A smaller sun on a phone: at portrait widths the same sun reads
  // as a boulder on the trail. The size is set at load from the
  // holder's shape; the position keeps adapting on resize.
  const startAspect = (holder.clientWidth || 600) / (holder.clientHeight || 400)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  holder.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
  camera.position.set(0, 0, 3.4)
  const geo = new THREE.SphereGeometry(startAspect < 0.8 ? 0.12 : 0.18, 24, 16)
  // The sun reads clay, not chocolate: an emissive clay base keeps
  // every facet warm, with the key light giving the facets their
  // variation. A flat-shaded standard material with no emissive
  // term went dark brown on its shaded side.
  const mat = new THREE.MeshStandardMaterial({ color: 0xb4552d, emissive: 0xb4552d, emissiveIntensity: 0.55, roughness: 0.7, metalness: 0.05, flatShading: true })
  const mesh = new THREE.Mesh(geo, mat)
  scene.add(mesh)
  scene.add(new THREE.AmbientLight(0xfff6e0, 0.9))
  const key = new THREE.DirectionalLight(0xffffff, 1.4)
  key.position.set(2, 3, 4)
  scene.add(key)

  function resize() {
    const w = holder.clientWidth || 600
    const h = holder.clientHeight || 400
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // Keep the sun in the sky at every width: right of centre, and
    // inside the frame on a phone.
    const halfH = Math.tan((42 * Math.PI) / 360) * 3.4
    const halfW = halfH * camera.aspect
    mesh.userData.homeX = Math.min(1.15, halfW * 0.62)
    mesh.userData.homeY = halfH * 0.55
  }
  resize()
  window.addEventListener('resize', resize)
  return { renderer, scene, camera, mesh, holder }
}

function renderSun(sun, p, time) {
  const { range, easeOutCubic, lerp } = window.TrailScroll
  const rise = easeOutCubic(range(p, 0.05, 0.85))
  sun.mesh.position.x = sun.mesh.userData.homeX || 0.8
  sun.mesh.position.y = lerp(-0.2, sun.mesh.userData.homeY || 0.5, rise)
  const breathe = time ? 1 + 0.02 * Math.sin(time * 0.0009) : 1
  sun.mesh.scale.setScalar(breathe)
  sun.mesh.rotation.y = p * 0.6
  sun.renderer.render(sun.scene, sun.camera)
  // Once, after the first render: if the shaders compiled, the still
  // sun behind the canvas is no longer needed. If they did not, it
  // stays, so the sky is never empty.
  if (!sun.checked) {
    sun.checked = true
    var programs = sun.renderer.info.programs || []
    var runnable = programs.length > 0 && programs.every(function (pr) { return !pr.diagnostics || pr.diagnostics.runnable !== false })
    var still = sun.holder.querySelector('.journey-sun--still')
    if (runnable && still) still.remove()
    else if (!runnable) sun.dead = true
  }
}
