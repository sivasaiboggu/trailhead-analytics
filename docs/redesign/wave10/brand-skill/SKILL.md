---
name: trailhead-analytics-brand
description: The Trailhead brand skill. Use whenever you build or change a page for Trailhead, the session analytics product: a trail poster at first light. It sets the palette, Archivo type, spacing, buttons, motion, the Glass Slab Logo wordmark, the Halftone print bands, the poster hero, the live preview, the honest FAQ, and the Scrolltide trail stage, and lists what never to do.
---

# Trailhead brand

Trailhead shows visits as they happen: who came by, what they did,
and where they clicked. Every page feels like a trail poster at
first light. Paper, ink and terracotta in morning sun. Nothing else.

## Palette

- Paper `#F7F4EC`, the page.
- Card `#FDFCF6`, the note surface.
- Ink `#292520`, the text.
- Muted `#57503F`, secondary text. It reads 7.28:1 on paper.
- Terracotta `#C05A2E`, the one accent: buttons, links, focus,
  pins, click dots, FAQ rules, the poster ground. Deep
  `#8F3F1D` for hovers, soft `#E8A87C` for the top of the glass
  ramp, foot `#7E3416` for the ground behind the hero photo.
- Pine `#2F5233`, kept only for the trail line, the ridge art and
  the quiet board: the selected session row, the timeline line,
  the summary figures.
- Hairline `#E5DFCF`, card borders. Line strong `#CFC7B0`,
  control borders.
- Sky `#EFE8D6`, the scene plate sky. Daylight `#FBF8EF`, the
  scene light pool, no text on it.

No purple, no violet, no indigo, no gradients across hues. One
gradient is allowed only as a small tone shift inside one neutral:
the ink scrim at the foot of the hero photo.

## Type

Archivo only, variable weight 100 to 900, embedded as one woff2.
Display `clamp(40px, 5.6vw, 68px)/1.0` weight 800, section
`clamp(30px, 3.4vw, 48px)/1.05` weight 800, body `16px/1.6`
weight 400, secondary `13px` weight 500, lede `20px/1.5` weight
500, facts values `28px/1.1` weight 600, summary figures `38px/1.1`
weight 600 pine, route meta `14px/500` muted with the distance in
600 ink. Kicker `13px` weight 800, uppercase, letter spacing
`.12em`, terracotta. Numbers are tabular. No italics anywhere:
Archivo ships upright only here.

## Shape

Sharp corners everywhere: cards, controls and pins are 0px. The
only round things are dots: click dots, the live dot, the compass
hub, the still sun. One line style (hairline), one icon (the
compass), one texture (paper, plus the halftone dots).

## Space

Page edges 24 to 32, cards 24, gaps 16, everything on a 4px scale.
The page container is 1280px on a 12-column grid; sections are one
screen, the board at least one, the footer at least one.

## Buttons

Three styles, sized to their place: primary (terracotta fill, card
text), quiet (card fill, terracotta text, 1px line-strong border),
and light on dark (paper fill, ink text, for the close on the dark
footer only). On the hero photo the quiet button is transparent
with paper text and a paper border. All 0px radius, 12px 20px, min
height 44px; the close button is larger (16px 28px, 56px). Buttons
start with a verb and carry an arrow on the primary. Hover steps
the border or the fill; press scales to 0.97.

## Motion

Quick and brisk, exactly one easing curve for everything:
`cubic-bezier(.16,1,.3,1)`. Hover and press 120ms, entrances 180
to 240ms, word reveal 300ms per word with a 40ms stagger, sky
light drift 2000ms once on load, ending at rest. Scroll motion is
arithmetic on progress, never a CSS transition on a property the
scroll writes. Reduced motion: still, fades only, and nothing
hides while the reader is there. Nothing fades in on scroll except
the dealt scroll-walk notes. No parallax on text, no spin anywhere
except the slow scroll-tied turn of the walk shape, and never on a
calm section. The hero entrance clears its inline styles when it
finishes, so nothing can stick half faded.

## The poster hero

The hero is one full-bleed photograph, not a split. The ridge at
first light by Ricardo Gomez Angel on Unsplash:
`https://images.unsplash.com/photo-1497334426377-e0794ccee290?auto=format&fit=crop&w=2400&q=80`.
Credit it in one footer line. The photo is an `img` with
`object-fit: cover` and `object-position: center 28%`; if it fails
to load it removes itself and the deep terracotta ground behind it
carries the same poster. An ink scrim shades only the foot, where
the type stands. Poster type over it: the glass wordmark, then the
headline ("Session analytics for small sites"), one lede, two
actions, one hard fact. The hero is left aligned, never centered.

## The Glass Slab Logo wordmark

The Trailhead wordmark is the ReactDrops Glass Slab Logo
(`reactdrops.dev/components/logo/glass-slab-logo`, free, no login),
installed as vendored source under `components/glass-slab-logo/`
with its ReactDrops Component License 1.0 headers intact. It turns
a logo into a stack of ray-traced glass discs. It is used ONLY
because React is already wired into the served pages (the dashboard
renders with UMD React).

- Build it with `npm run build:glass` (esbuild, dev dependency).
  It emits `public/glass/mount-entry.js` and
  `public/glass/mount-entry.css`. Rebuild after any change to the
  vendored source.
- Logo: `public/wordmark.svg`, the word TRAILHEAD in Archivo 900,
  ink on transparent, with the Archivo woff2 embedded so the image
  render uses the right face.
- Mount: `components/glass-slab-logo/mount-entry.tsx` renders into
  `#glass-wordmark` in the hero. Colours are the terracotta ramp
  `["#E8A87C","#D97B4A","#C05A2E","#A34A24","#7E3416"]`, over the
  same ridge photo as `backgroundImage`, with a terracotta tint at
  0.12. The mount preloads the photo first: if the photo fails to
  load it renders without a backdrop, so the component never shows
  a broken image icon. Under reduced motion the intro expansion is
  off. The container sets `--glass-slab-background: transparent`
  so the hero photo shows through the glass gaps. The mount also
  passes `backgroundColor="transparent"`: without it the renderer
  paints the canvas white and the wordmark sits on a white slab.
- Fallbacks, in order: the glass discs, the component's own logo
  image if WebGL fails, the plain `<strong>Trailhead</strong>` in
  the mount div if the bundle never loads.

## The Halftone print bands

The ridge-photo bands and poster sections carry a halftone dot
print texture in the terracotta palette, from shaders.com
(`shaders`, MIT, `createShader` from `shaders/js`). The server
serves the package under `/vendor/shaders` (the whole dist tree,
so the entry's relative imports resolve).

- `public/halftone.js` tries WebGPU first: `navigator.gpu`, then
  the photo preload, then `createShader` from
  `/vendor/shaders/js/bundle.js` (the CDN bundle entry: the plain
  `shaders/js` entry references `process` and cannot load as a
  plain browser module). Components: `ImageTexture` with the ridge
  photo, `objectFit: cover`, then `Halftone` in `classic` style,
  frequency 90, angle 45, inks `blackColor` and `cyanColor`
  `#C05A2E`, `magentaColor` `#8A3B1A`, `yellowColor` `#E8A87C`,
  `paperColor` `#F7F4EC`, telemetry off.
- Under every band sits the CSS version: the same photo with a
  `radial-gradient` dot overlay (9px grid, paper dots) on a
  terracotta ground. The WebGPU canvas covers it only when it is
  live (`canvas.is-live`). If WebGPU or the photo is unavailable,
  the CSS dots show instead, so the band always reads as print.
  A failed WebGPU attempt is not an error and is never reported
  as one. The band records which version is showing in
  `data-halftone` (`webgpu` or `css`).
- WebGPU pixels cannot be verified in this VM's headless
  screenshots (the canvas initialises cleanly, but its pixels do
  not reach the screenshot). Verify the CSS fallback visually
  here, and check the live WebGPU layer in a real browser.

## The generative hero: First Light Lines

The hero background is a seeded p5.js drawing, `public/hero-art.js`,
documented in `docs/redesign/wave8/first-light-lines.md`. Lines
grow left to right across a seeded ridge field, climb one soft
crest near 58 percent of the width, and bend away from the pointer.
Same seed, same morning.

- Chosen seed: `20261202`. Embed it as `data-seed` on `#hero-art`.
- Lines: 90 desktop, 40 on phones. Speed (drift): 0.6. Colour:
  mixed (pine lines, a few clay near the sun, every fifth ink).
- Line weight 0.7 to 1.4, alpha 26 to 50, faded in at the left
  edge and out at the right.
- The field is gentle: one soft crest, small noise swells, never
  a steep arch, never dense stripes. Evenly spaced starts with a
  little jitter, so lines never clump into bands.
- Live controls sit in a slim strip under the band: one line with
  the morning, a details disclosure holding the seed, lines, drift
  and colour sliders, and a "Try another morning" button that
  picks a new seed.
- Pause the walk when the band leaves the screen
  (IntersectionObserver). Under reduced motion, draw one still
  frame and stop. The hero is drawn from the page's single scroll
  loop when it is there, with p5's own loop as the fallback.
- A reader can pass `?seed=` in the address to regrow another
  morning.

## The live preview

Below the hero, the preview section ("Your trails, as they arrive")
holds the live app-frame (`public/hero-frame.js`): up to 5 session
rows on the left, up to 5 journey lines for the first session on
the right, a foot line with the visit and step counts. With no
visits it keeps honest empty lines. One opaque float card sits on
the frame's lower left ("Ridge walk, 8.4 km, 620 m up", dot
breathing every 2.4 s), clear of the foot line. On a phone the
frame is at least 240 tall and the list pane hides; on a tablet
the frame stretches to the strip. Under the frame sits the morning
lines band and its controls.

## The two moments

`public/moments.js`, driven by GSAP core only. GSAP core is back
for entrance and moment choreography; ScrollTrigger stays out and
the single Scrolltide loop owns scroll.

- Hero entrance: the wordmark, the lead, the buttons and the fact
  rise once on load. The h1 keeps its own word reveal. The page
  marks the entrance in <head> with the `m-enter` line, and the
  hero section carries `data-enter`.
- letters-assemble: the close statement ("Start with the demo")
  is set very large; its letters start scattered, shifted and
  turned, and fly into the line as it rises, whole before it
  reaches the middle. It plays once, on screens 640px and wider
  with motion allowed.
- iris-opens: the dashboard sits on a new ground, edge to edge.
  Inside it an inset panel in the old ground opens a disc in the
  middle with a hairline pine ring at its edge; each block stays
  hidden until the disc holds all of it, then fades in whole. The
  disc opens to 75 percent (just enough to cover the panel's
  corners); the ring is 140 percent of the panel width (the
  smallest circle that encloses the panel), with `height: auto`
  so `aspect-ratio: 1` can size it (an explicit `height: 0`
  beats aspect-ratio and turns the ring into a line). The section
  clips the ring so its arcs never reach the journey or the footer.
  The disc opens even if its observer never fires (2.5 s
  fallback).
- Every moment shows its finished state without script, under
  reduced motion, and on a phone.

## The scroll walk: the trail, drawn as you scroll

Below the features, one scroll-driven section (`#journey`,
`public/journey.js`, `public/scroll-engine.js`), built the
Scrolltide way from SELENE's drawn trajectory. One scroll moment:
scrolling walks the camera along the ridge from the noticeboard at
first light. The mist clears, the ridge layers part at different
rates, and the trail line draws itself from the north gate to the
lunch rock, with a pine pin riding the line and the distance
ticking up to 8.4 km. Then a paper apron climbs in and hands to
the dashboard.

- One rAF loop runs the page (`public/scroll-engine.js`, Lenis
  lerp 0.09). The hero art and the sun are subscribers to it.
  There is no second scroll library.
- The stage is 380svh tall with a sticky 100svh child, marked
  `data-big-scene`. Beats as windows of progress: 0.00-0.18 mist
  clears, 0.04-0.60 camera moves, 0.10-0.92 trail draws,
  0.92-1.00 apron handoff.
- The trail is one path per cut, drawn with `pathLength="1"` and
  a dash offset (without `pathLength` the dash renders solid and
  the line never draws), a faint dashed ghost of the full route
  underneath, the pin riding it with `getPointAtLength`, and the
  distance readout tied to the drawn fraction, never to a
  separate easing. Waypoint markers (north gate, first wooden
  bridge, second cairn, lunch rock) fill as the pin passes, and
  a climbed readout ticks 0 to 620 m with the line. Three legs,
  three notes (First light, Over the ridge, The pin), leg bars,
  step caption changes only when the leg changes. The heading
  row sits below the fixed header (`top: var(--nav)`).
- The clay sun is Three.js, rising with the scroll and breathing
  slowly on the same single loop. Emissive clay, so it reads
  clay and never dark brown. Flat shading, so it reads carved.
  Smaller at portrait widths, rising from inside the sky so it
  never sits on the trail. The sun turns only while the reader
  scrolls, and rests at each stop. No free spin, ever. If WebGL
  or its shader fails, a still clay sun stands in the sky: the
  markup carries it, and the first good render (checked through
  the program diagnostics) hides it.
- The scene is cut twice: a landscape cut and a portrait cut, so
  the trail stays in frame on a phone. The light pool is a small
  feathered radial glow next to the sun, one per cut.
- Never put a CSS transform on an SVG or any of its ancestors:
  in this Chrome build that makes the SVG fall back to meet and
  leaves the sky showing through at the edge. The camera pan moves
  the layer wrappers with `left`, the exit moves the world with
  `top`, and each wrapper is sized exactly to its drawn scene.
- Never let a bare `.journey` rule carry the stage height: the
  dashboard's journey article shares the class, and the rule
  would stretch it to 380svh. Scope it to `section.journey`.
- Under reduced motion, Lenis is off and the sun stands still,
  but the scroll still draws the trail and the three notes read
  as plain text. The heading row and the step caption never fade
  under reduced motion. Nothing is ever hidden without motion.
- Keep the existing colours, type and generative hero exactly as
  they are when touching this section.

## The board and the field-notes pages

- The board (`section.board`, `data-moment="iris-opens"`) is a
  surface band with an inset paper panel. Its h2 ("Your trails")
  and lede are static HTML; the app mounts inside. Fact strip
  (38 px figures), session rows as cards with a pine rule on the
  selected row, the journey as a vertical timeline with clay dots
  on a pine line, the click map in a bigger framed plate.
- Field-notes pages share the scene plate and the compass header.
  Demo: facts as a four-up strip, route notes left, packing
  checklist right as real checkboxes with square terracotta
  boxes. Trail: routes as a ruled list with distance figures on
  the right. About: the real ridge photo on top with a halftone
  band under it, What it is wide, Who it is for beside it, How it
  works as three numbered steps, then the close and the dark
  footer.
- The close and dark footer are one `footer.closing`: the
  letters-assemble statement, a big Open demo button, the name
  Trailhead set across the wrap, two honest link columns (Trails,
  Routes) and a legal row with brand, year and the photo credit
  only. No Privacy or Terms links: no such pages exist. The footer
  grid is span-6 plus span-3 plus span-3, and stacks on phones.

## The honest FAQ

After the board, five questions with plain answers, no invented
claims: what Trailhead records (page views and real pointer
clicks, never form values), whether an account is needed (no),
where the data lives (MongoDB on your own machine), whether the
demo traffic is real (yes, it is your own visit), and what it
costs (nothing, a small local build for review). Questions carry
a 2px terracotta rule. Two columns on desktop, one on phones.

## Page shape

- The hero is a full-bleed photo poster, never centered, never
  split. One headline that names what the reader gets, one lede,
  at most two actions, one hard fact.
- After the hero: a halftone band, then the live preview, then
  the three features in an uneven layout, never a row of three
  identical icon cards. Then the scroll walk. Then the dashboard,
  which stays quiet: one job per screen, numbers big and steady,
  no decoration. Then the FAQ.
- The close is calm: one headline, one line, one button. No
  animation there except the letters assembling.
- App screens stay quiet (one job per screen). Landing and hero
  surfaces carry the full stack; the dashboard does not.

## Words

Plain human words, no technical or AI words on the page.
Headlines promise what the reader gets. Buttons start with a verb.
No em-dashes anywhere.

## Never do

- Purple, violet or indigo anywhere, including gradients, tints
  and effect colours.
- A centered-everything hero, or a row of three identical icon
  cards.
- A second typeface, a second easing curve.
- Rounded corners on cards or controls. Dots stay round; boxes
  stay sharp.
- Decoration on the dashboard or any app screen.
- A 3D spin on a calm section, or motion that keeps running off
  screen or under reduced motion.
- A second scroll library (ScrollTrigger), or a CSS transform on
  a scene SVG or its ancestors.
- A bare `.journey` height rule, or a trail path without
  `pathLength="1"`.
- A ring sized by width alone when its height is set: give it
  `height: auto` with `aspect-ratio: 1`, or it renders as a line.
- Invented numbers, reviews, quotes or customers. Honest numbers
  only. A readout that runs ahead of the thing it counts. A
  still sun missing when WebGL fails.
- A headline the photo or the generative lines make hard to read.
- A glass wordmark without its photo preload guard, or a halftone
  band without its CSS dots underneath.
- A remote photo with no fallback ground behind it.
