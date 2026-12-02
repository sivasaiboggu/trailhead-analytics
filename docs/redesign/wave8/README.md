# Wave 8 redesign: trailhead-analytics

Video method only (`~/workspace/projects/design-skills-2026-11-29/video-method.md`):
Taste Skill, Algorithmic Art, Meng To Three.js + GSAP, stacked, then
Skill Creator, with Scrolltide AI Studio added to step 4 by Siva on
2 Dec 2026. Base `8dfd69e5`. Baseline tests 9/9 green before any
change.

On 2 Dec 2026 at 17:05 IST Siva redirected the round: use ONLY the
four skills, change the UI completely, best and perfect. The landing
and the app screens were redesigned in full (v2), not added onto
wave 7. The Scrolltide scroll walk stayed and was deepened. GSAP
core came back for entrance and moment choreography only; there is
still no ScrollTrigger and still one scroll loop.

## What changed in v2

- `public/index.html`: fixed header (compass + Trailhead, See your
  trails, About, Open demo). Split hero, exactly one screen: text
  span-5 ("Session analytics for small sites", 32 characters, one
  lede, two actions, one hard fact) and a live app-frame span-6
  start-7, fed by the same /api endpoints as the dashboard, with
  an honest empty state and a float card ("Ridge walk, 8.4 km,
  620 m up", dot breathing every 2.4 s). The generative art is
  full-bleed behind it, with its controls as a slim foot strip
  (one line with the morning, a details disclosure holding the
  sliders). Notes ("What Trailhead keeps note of") in three
  different shapes: a wide card with the scene plate and a walk
  list, a mini-map card, a plain card. The Scrolltide trail stage,
  380svh, with waypoint markers (north gate, first wooden bridge,
  second cairn, lunch rock) that fill as the pin passes and a
  climbed readout (0 to 620 m) tied to the drawn fraction. The
  dashboard as a surface band with the iris-opens moment. Close
  and dark footer in one `footer.closing`: the letters-assemble
  statement "Start with the demo", a big Open demo button, the
  name Trailhead set across the wrap, two honest link columns
  (Trails, Routes) and a legal row with brand and year only. No
  Privacy or Terms links: no such pages exist.
- `public/dashboard.js`: logic unchanged. The app now renders h3
  article headings (the board h2 is static HTML), the journey as
  a vertical timeline with clay dots on a pine line, session rows
  as cards with a pine rule on the selected row, the click map in
  a bigger framed plate, and a fact strip (38 px figures).
- `public/hero-frame.js` (new): fills the hero app-frame from
  /api/sessions (up to 5 session rows, up to 5 journey lines for
  the first session, foot line with the visit and step counts).
  It never writes a number it did not fetch.
- `public/moments.js` (new): the two dealt moments, driven by
  GSAP core only. Hero entrance (lead, buttons, fact, frame and
  art strip rise once on load; the h1 keeps its own word reveal).
  letters-assemble on the close statement (letters start
  scattered, shifted and turned, fly in once). iris-opens on the
  dashboard (a disc opens in the panel with a hairline pine ring
  at its edge; the panel's words fade in whole once the disc
  holds them). No ScrollTrigger anywhere. Every moment shows its
  finished state without script, under reduced motion, and on a
  phone.
- `public/demo.html`, `public/trail.html`, `public/about.html`:
  full rewrites, same content. Demo: scene plate, facts as a
  four-up strip (8.4 km, 620 m, about 3 hours, north gate gravel
  path), route notes left and the packing checklist right as real
  checkboxes with square pine boxes. Trail: the three routes as a
  ruled list with distance figures on the right. About: What it
  is wide, Who it is for beside it, How it works as three numbered
  steps split faithfully from the existing sentences, then the
  close and the dark footer.
- `public/favicon.svg` (new): compass ring plus needle in
  pine/clay. `public/share.jpg` (new): the 1440 hero shot, cropped
  for the og:image.
- `public/style.css`: full rewrite after the two @font-face blocks
  (fonts preserved byte-for-byte). Brand tokens plus the Taste
  tokens, fixed header on the wrap lines, split hero, app-frame,
  notes grid, journey stage, surface board with the iris panel,
  close-word and dark footer, field-notes pages, reduced-motion
  and phone rules. Muted darkened from #6e675a to #57503f during
  the gate: the old muted read 5.09:1 on paper and the gate wants
  7:1 for body text; #57503f reads 7.28:1.
- `public/scroll-engine.js`: one rAF loop for the page, ported
  from the Scrolltide engine pattern. Lenis (vendored, lerp 0.09)
  advances first, then every scroll-driven part reads its own
  position and writes styles directly. Nothing goes through
  framework state while scrolling, and there is no second scroll
  library. Lenis is off under reduced motion; the mapping still
  applies.
- `public/journey.js`: the trail stage, ported from SELENE's
  drawn trajectory. Scrolling walks the camera along the ridge
  from the noticeboard at first light: the mist clears, the ridge
  layers part at different rates, and the trail line draws itself
  from the north gate to the lunch rock, with a pine pin riding
  the line and the distance ticking up to 8.4 km. Three legs,
  three notes (First light, Over the ridge, The pin), leg bars,
  waypoint markers, ascent readout, a cairn at the crest, and a
  paper apron that climbs in and hands to the dashboard. The clay
  sun is Three.js, rising with the scroll and breathing slowly,
  driven by the same single loop. Landscape and portrait cuts of
  the scene. Still sun and plain notes under reduced motion or
  without WebGL; if WebGL or its shader fails, a still clay sun
  stands in the sky (the markup carries it; the first good render
  hides it). Under reduced motion the heading row and the step
  caption never fade, so nothing hides while the reader is there.
- `public/hero-art.js`: First Light Lines, a seeded p5.js
  drawing. Lines grow left to right across a ridge field, climb
  one soft crest, bend away from the pointer. Chosen seed
  `20261202`. Controls for seed, lines (90 desktop, 40 phone),
  drift (0.6) and colour. Pauses off screen; one still frame
  under reduced motion. Drawn from the page's single scroll loop
  when it is there, with p5's own loop as the fallback.
- `server.js` and `package.json`: vendor routes and dependencies
  for p5 2.4.0, Lenis 1.3.30, three 0.187.0 and GSAP 3.15.1
  (core only, for the entrance and the moments; ScrollTrigger
  stays out, the single Scrolltide loop owns scroll). Three
  0.187 splits its module build, so `three.module.js` imports
  `./three.core.js`; the whole build directory is served under
  `/vendor`.
- `docs/redesign/wave8/first-light-lines.md`: the algorithmic
  philosophy. `docs/redesign/wave8/shots.mjs`: the screenshot
  driver (serves public plus vendor files, headless Chromium over
  CDP; Chrome profiles and scratch live under
  `docs/redesign/wave8/scratch/`, not /tmp). `docs/redesign/
  wave8/serve.mjs`: a static server with API stubs for checkpoint
  runs (empty by default; `SAMPLE=1` serves sample sessions so
  the populated dashboard can be shot). `docs/redesign/wave8/
  checkpoints-v2/`: scroll checkpoints at 0-100% on desktop and
  phone plus a reduced-motion pass, shot with the Scrolltide
  `scrollshot.mjs` against the sample server.
  `docs/redesign/wave8/screenshots/`: v2-before and v2-after
  shots at 1440/768/390.
- `wave8.test.js`: 9 repo checks for the v2 structure (split
  hero and live app-frame, generative art and seed, scroll walk
  with drawn route and waypoints, art-directed landing with
  close-word and dark footer, GSAP core only with one scroll
  loop, vendored libraries, redesigned dashboard, field-notes
  pages, no em-dash).

## GSAP core returns, ScrollTrigger stays out

The Scrolltide round removed GSAP because ScrollTrigger was a
second scroll library. GSAP core is back for entrance and moment
choreography only: the hero entrance, the letters-assemble
scatter and fly-in, and nothing else that reads scroll. Scroll
stays with the single Scrolltide loop in `scroll-engine.js`. The
hero entrance clears its inline styles when it finishes, so
nothing can stick half faded if the animation is interrupted.

## Bugs found and fixed in v2

- The trail never actually drew progressively. The trail paths
  had no `pathLength` attribute, so `stroke-dasharray: '1 1'`
  plus `dashoffset: 1 - drawn` rendered as a solid line along
  the whole path from the first frame; only the pin moved and
  the distance ticked. Adding `pathLength="1"` to both trail
  paths makes the dash draw real. Proved from the old
  checkpoint at 30% scroll, where the line ran solid past the
  pin to the lunch rock.
- The sun read as a large dark faceted brown ball. Its material
  had no emissive term, so the shaded side went dark. It is now
  emissive clay (`emissive: 0xb4552d, emissiveIntensity: 0.55`).
- The journey heading row sat under the fixed header (the header
  is fixed in v2; the row was at the top of the pinned stage).
  It now starts below the header (`top: var(--nav)`).
- The dashboard's journey article shared the `.journey` class
  with the scroll section, and the section's `height: 380svh`
  rule stretched the article to 3420 px, leaving the board
  mostly empty. The rule is now `section.journey`, so it only
  touches the section. The board dropped from 200svh of mostly
  empty section to its content height (min-height 100svh).
- The iris ring was a 2 px pine line across the whole viewport.
  Its open state set `width: 300%` with `aspect-ratio: 1`, but
  the base rule sets `height: 0`, and an explicit height beats
  aspect-ratio, so the ring was 300% wide and 0 tall (just its
  two 1 px borders). It is now a true circle (`width: 140%;
  height: auto; aspect-ratio: 1`) and the disc opens to 75%
  instead of 150% (75% just covers the panel's corners; 140%
  is the smallest circle that encloses the panel). The section
  clips the ring so its arcs never reach the journey or the
  footer.
- The float card covered the app-frame's foot line. It now sits
  68 px up, clear of the foot, and the hero frame shows five
  journey lines instead of eight so no line hides behind it.
- The hero entrance could be caught half faded in screenshots
  (and could stick that way if interrupted). It now clears its
  inline styles on completion, and the shot driver waits 3.5 s
  after the canvases are ready.
- The muted text failed the gate's 7:1 body contrast (5.09:1).
  Muted is now #57503f (7.28:1 on paper).
- The 320 px float card ran 28 px past the screen's right edge.
  Its width is now `min(300px, calc(100% - 48px))`.
- The footer grid left four empty columns on the right. It is
  now span-6 plus span-3 plus span-3, and stacks on phones.

## Brand skill

`~/.agents/skills/trailhead-analytics-brand/SKILL.md`, with a
repo copy at `docs/redesign/wave8/brand-skill/SKILL.md` (kept in
sync). Updated for v2: split hero, live app-frame, the two
moments, the redesigned board and field-notes pages, the darker
muted, the iris geometry, and the sun fallback. Tested by
building `public/about.html` with it.

## Verification

- `node --test`: 18/18 green (9 baseline, 9 wave 8 v2 checks).
- Screenshots at 1440/768/390 for the landing, demo, trail and
  About pages (`v2-after-*`), all with no horizontal overflow
  and no page JavaScript errors. The landing shows both canvases
  live at all three widths. The populated hero frame (3 visits,
  11 steps) and the populated board (sessions, timeline, click
  map) were shot against the sample server.
- Scrolltide trail stage: the skill's `scrollshot.mjs` ran clean
  with nothing blocking on desktop and phone, at stops 0-100,
  plus a reduced-motion pass (`checkpoints-v2/`, report.json).
  Every checkpoint was looked at. The trail now draws
  progressively (0.0 km at the start, 2.7 km at 40%, 5.5 km at
  50%, 8.1 km at the lunch rock), the pin rides the drawn end,
  the waypoints fill as passed, the ascent ticks with the line,
  the sun reads clay, and the readout stays visible below the
  header. The reduced-motion mid-stage frame shows the trail
  drawn to 5.5 km with the sun still and every line readable.
  The board opens through the iris (disc 75%, ring a true
  circle) with no line across the viewport. The page is 8.1
  screens tall, down from 11.1 before the board fix.
- Taste gate: `copy-lint.mjs` clean (no FAILs). The gate ran
  three rounds and finished OPEN with 26 open FAILs and 5
  waivers (`.taste-skill/waivers.json`). Fixed across the rounds:
  muted contrast, the 320 px float card, the footer grid, the
  footer border and bottom padding, the hero entrance marker
  (`html.m-enter`), the footer at one screen, the skip link
  inside the header, the sun still fallback, and the hero's
  single `.wrap` child. The 26 open FAILs are the honest cost
  of the design Siva directed: the Scrolltide stage is 3.8
  screens so sections do not sit on the screen grid
  (section-height, one-section, section-gaps); the inset iris
  panel sits 33 px inside the container (container-edges,
  row-lines); the empty state is honestly empty (hole,
  no-visual are waived; sparse stays open); the checker reads
  vendored p5.js minified code as GLSL (shader-lint, 5 findings
  on JS identifiers, not real shaders); the art-controls popover
  aligns to its trigger, not the container (edge-left); the
  button system is three deliberate styles and Open demo is
  sized to its place (button-styles, same-action); the sun's
  still cannot pixel-match the moving 3D sun (gl-fallback).
  The hero `.wrap` finding in round 3 is stale: the form no
  longer carries `.wrap` (verified in the file and by test);
  the gate's Chrome profile served the pre-fix page.
- Taste perf (`perf.mjs`, 1440 and 390): 7 FAIL, 1 WARN. Total
  transfer 3.5 MB and JS parsed 3.4 MB (the vendored React, p5,
  Three.js, Lenis and GSAP the design is built on); 24 long
  tasks and 1941 ms blocking time on this VM's SwiftShader CPU;
  layout shift 0.670 (1440) and 0.839 (390), almost all of it
  scroll-driven (the camera pan moves the ridge layers with
  `left`, because a transform on an SVG ancestor makes this
  Chrome build fall back to `meet` sizing). Perf is diagnostic
  here, not gate-blocking, and the numbers are measured on this
  slow VM.
- History: the first hero field drew a steep arch that read as
  dense stripes (`after-hero-arch-1440.png`, kept as the rejected
  pass) and was reworked to a gentle crest. The Scrolltide
  follow-on fixed the light pool, the racing readout and the
  phone sun, and found the transform/meet sizing quirk. The four
  step 5 fixes are all verified: fewer lines and paused loops off
  screen on phones, no spin on calm sections, reduced motion
  respected, and every section checked at 1440, 768 and 390.

## Honest limits

- MongoDB is not installed on this VM and Docker is not available,
  so the real server (`npm start`) could not be run here and the
  dashboard shows its loading/error state in the screenshots. The
  unit tests, which do not need MongoDB, pass. The smoke test
  (`scripts/smoke.mjs`) needs MongoDB and was not run. Populated
  dashboard shots use sample data served by the screenshot server
  only; the live state without MongoDB is the empty state.
- Headless Chrome on this VM cannot reach external HTTPS, so p5,
  Lenis, Three.js and GSAP are vendored from node_modules instead
  of a CDN. p5 2.4.0 tries to fetch its translation file from
  jsdelivr on load; a local `public/en-US.json` (empty, so p5
  keeps its built-in English strings) now answers that fetch
  first and the CDN is never reached.
- Page load in headless Chrome is slow on this VM (about 19
  seconds to a settled hero while other wave 8 workers build
  beside it), so the screenshot driver waits up to 45 seconds for
  the canvases. A direct CDP navigate to a local http URL fails on
  this VM; the drivers navigate through a file:// redirect page,
  which works.
- The Taste scripts launch Chrome without --no-sandbox, which
  fails as root on this VM. They were run with CHROME_PATH
  pointing at a local launcher shim
  (`docs/redesign/wave8/scratch/chrome-no-sandbox.sh`) that adds
  the flag and nothing else. The 41021 gate server is a static
  server with empty API stubs, not the real Express server.
- The gate finished OPEN (26 findings), not PASS. See the
  Verification section for what they are and why they stand.
