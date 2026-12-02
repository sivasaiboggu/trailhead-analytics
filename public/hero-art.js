// First Light Lines: the generative hero for Trailhead.
// Lines grow left to right across a seeded ridge field, climb one
// crest, and bend away from the pointer. Same seed, same morning.
// Built with p5.js in instance mode. The page passes the chosen
// seed through data-seed on #hero-art, or ?seed= in the address.
(function () {
  var holder = document.getElementById('hero-art')
  if (!holder || typeof p5 === 'undefined') return

  var CHOSEN_SEED = 20261202
  var params = new URLSearchParams(window.location.search)
  var seed = parseInt(params.get('seed') || holder.dataset.seed || CHOSEN_SEED, 10)
  if (!isFinite(seed)) seed = CHOSEN_SEED
  var isSmall = window.matchMedia('(max-width: 690px)').matches
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var lineCount = isSmall ? 40 : 90
  var speed = 0.6
  var colour = 'mixed'

  var PINE = [47, 82, 51]
  var CLAY = [180, 85, 45]
  var INK = [41, 37, 32]

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0
      var t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  var lines = []
  var sketch = null
  var drift = 0
  var onScreen = true
  // The hero is drawn by the page's one scroll loop (scroll-engine.js)
  // when it is there, and falls back to p5's own loop when it is not.
  var engineDriven = typeof window.TrailScroll !== 'undefined'

  function buildLines(p, count, rng) {
    var out = []
    for (var i = 0; i < count; i++) {
      // Evenly spaced starts with a little jitter, so the lines never
      // clump into bands.
      var y0 = (i + 0.5) / count * 0.9 + 0.05 + (rng() - 0.5) * (0.9 / count)
      var warm = rng() < 0.18
      out.push({
        y0: y0,
        step: 6 + rng() * 4,
        weight: 0.7 + rng() * 0.7,
        warm: warm,
        alpha: 26 + rng() * 24
      })
    }
    return out
  }

  function fieldAngle(p, x, y, w, h) {
    var nx = x / w
    var ny = y / h
    // One soft crest near the middle of the walk: a gentle rise, then
    // a gentle fall, never a steep arch.
    var crest = 0.58
    var bump = Math.exp(-Math.pow((nx - crest) / 0.22, 2))
    var crestSlope = -((nx - crest) / 0.0484) * bump * 0.12
    var swell = p.noise(nx * 2.0 + drift, ny * 1.2) - 0.5
    var ripple = p.noise(nx * 5.0 + 40 + drift * 0.5, ny * 2.5) - 0.5
    return crestSlope + swell * 0.22 + ripple * 0.1
  }

  function drawMorning(p, k) {
    if (k === undefined) k = 1
    p.clear()
    var w = p.width
    var h = p.height
    var mouse = { x: p.mouseX, y: p.mouseY, inside: p.mouseX > 0 && p.mouseX < w && p.mouseY > 0 && p.mouseY < h }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i]
      var col = ln.warm ? CLAY : (colour === 'clay' ? CLAY : colour === 'pine' ? PINE : (i % 5 === 0 ? INK : PINE))
      p.strokeWeight(ln.weight)
      var x = -10
      var y = ln.y0 * h
      var total = Math.floor((w + 20) / ln.step)
      var s = 0
      while (s < total) {
        var a = fieldAngle(p, x, y, w, h)
        var nx = x + ln.step
        var ny = y + a * ln.step * 1.2
        if (mouse.inside) {
          var dx = x - mouse.x
          var dy = y - mouse.y
          var d2 = dx * dx + dy * dy
          if (d2 < 120 * 120 && d2 > 1) {
            var d = Math.sqrt(d2)
            var push = (1 - d / 120) * 2.2
            ny -= (dy / d) * push
          }
        }
        // Fade each line in at the left edge and out at the right, so
        // no line ends in a hard cut.
        var fade = Math.sin((s / total) * Math.PI)
        p.stroke(col[0], col[1], col[2], ln.alpha * (0.25 + 0.75 * fade))
        p.line(x, y, nx, ny)
        x = nx
        y = ny
        s += 1
        if (y < -20 || y > h + 20) break
      }
    }
    drift += 0.0016 * speed * k
  }

  sketch = new p5(function (p) {
    p.setup = function () {
      var w = holder.clientWidth || 1100
      var h = holder.clientHeight || 420
      var canvas = p.createCanvas(w, h)
      canvas.parent(holder)
      p.randomSeed(seed)
      p.noiseSeed(seed)
      var rng = mulberry32(seed)
      lines = buildLines(p, lineCount, rng)
      p.frameRate(30)
      drawMorning(p)
      if (reduceMotion) {
        p.noLoop()
      } else if (engineDriven) {
        // One loop runs the page. p5 only draws when the engine asks
        // it to, and the drift keeps its pace whatever the frame rate.
        p.noLoop()
        var lastT = 0
        window.TrailScroll.onFrame(function (t) {
          if (!onScreen) return
          var dt = lastT ? t - lastT : 33
          lastT = t
          drawMorning(p, dt / 33)
        })
      }
    }
    p.draw = function () {
      if (!engineDriven) drawMorning(p)
    }
    p.windowResized = function () {
      var w = holder.clientWidth || 1100
      var h = holder.clientHeight || 420
      p.resizeCanvas(w, h)
      var rng = mulberry32(seed)
      lines = buildLines(p, lineCount, rng)
      drawMorning(p)
    }
  }, holder)

  // Fewer lines on phones, and pause the walk when the hero is off
  // screen so a phone does not spend battery on unseen motion.
  var controls = document.getElementById('art-controls')
  if (controls) {
    var seedInput = controls.querySelector('#art-seed')
    var linesInput = controls.querySelector('#art-lines')
    var speedInput = controls.querySelector('#art-speed')
    var colourInput = controls.querySelector('#art-colour')
    var seedValue = controls.querySelector('#art-seed-value')
    var linesValue = controls.querySelector('#art-lines-value')
    var speedValue = controls.querySelector('#art-speed-value')
    if (seedInput) seedInput.value = seed
    if (linesInput) { linesInput.value = lineCount; if (linesValue) linesValue.textContent = lineCount }
    if (speedInput) { speedInput.value = speed; if (speedValue) speedValue.textContent = speed.toFixed(1) }
    var applySeed = function (next) {
      seed = next
      sketch.randomSeed(seed)
      sketch.noiseSeed(seed)
      var rng = mulberry32(seed)
      lines = buildLines(sketch, lineCount, rng)
      drawMorning(sketch)
      if (!reduceMotion && !engineDriven) sketch.loop()
    }
    controls.addEventListener('input', function (e) {
      if (e.target === seedInput) {
        var next = parseInt(seedInput.value, 10)
        if (isFinite(next)) { applySeed(next); if (seedValue) seedValue.textContent = next }
      }
      if (e.target === linesInput) {
        lineCount = parseInt(linesInput.value, 10)
        if (linesValue) linesValue.textContent = lineCount
        var rng = mulberry32(seed)
        lines = buildLines(sketch, lineCount, rng)
        drawMorning(sketch)
      }
      if (e.target === speedInput) {
        speed = parseFloat(speedInput.value)
        if (speedValue) speedValue.textContent = speed.toFixed(1)
      }
      if (e.target === colourInput) {
        colour = colourInput.value
        drawMorning(sketch)
      }
    })
    var again = controls.querySelector('#art-again')
    if (again) again.addEventListener('click', function () {
      var next = Math.floor(Math.random() * 900000) + 100000
      if (seedInput) seedInput.value = next
      if (seedValue) seedValue.textContent = next
      applySeed(next)
    })
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        onScreen = entry.isIntersecting
        // With the engine driving, the tick reads the flag itself.
        if (!engineDriven && !reduceMotion) {
          if (entry.isIntersecting) sketch.loop()
          else sketch.noLoop()
        }
      })
    })
    observer.observe(holder)
  }
})()
