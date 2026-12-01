# Trailhead Analytics, Wave 4 Redesign: The Trailhead Noticeboard

Base: github.com/sivasaiboggu/trailhead-analytics, head `295716c4`
("Redesign the dashboard as a surveyor's field book").
Date: 1 Dec 2026. Worker: wave-4 subagent, reporting to the parent
orchestrator. No pull request: committed directly to main per Siva's
standing rule for his own projects.

## Plan

Wave 3 dressed the dashboard as a surveyor's field book: contour
lines across the header and the click map, Fraunces type, pine
#174737. Wave 4 retires the surveyor motif and dresses it as a
trailhead noticeboard instead: warm paper, bark ink, one pine green
accent, Spectral type, every record pinned to the board like a note.
The topo contour SVG is gone from all three pages. The click map
carries a single pine trail line in place of the contour paths. The
compass stays as the brand mark and keeps pointing at the view being
read. Copy is plain human words throughout, no AI or technical
content on any screen. Motion is real on every screen and stays
under the reduced-motion rules. No behaviour change beyond the
redesign: the API, the tracker and the data model are untouched.

Files changed: `public/style.css`, `public/dashboard.js`,
`public/index.html`, `public/demo.html`, `public/trail.html`,
`public/word-reveal.js` (new), `.interface-design/system.md`,
`docs/redesign/wave4/README.md` (this file).
`public/style.css` is 68,847 bytes, down from wave 3's 97 KB.
`public/dashboard.js` is 14,794 bytes. No `public/fonts/`
directory exists; the font stays embedded as base64 because the
snapshot push is text only.

## Palette

Human-chosen, no AI colors, no purple-blue gradients, no violet or
indigo anywhere.

| Token | Hex | Role |
| --- | --- | --- |
| paper | #F7F4EC | page background |
| card | #FDFCF6 | card surface |
| ink | #292520 | text |
| muted | #6E675A | secondary text |
| pine | #2F5233 | the one accent: nav, selected row, links, focus, trail line, pins |
| clay | #B4552D | data and warnings only: click dots, compass needle |
| hairline | #E5DFCF | card borders |
| line-strong | #CFC7B0 | control borders |

Selected-row tint is pine at 8 percent. Trail line is pine at
45 percent. The click-map grid is two 1px linear-gradients forming
the graph-paper working surface, counted as 0 decorative gradients.

### theme-factory run

theme-factory (Anthropic, 10 preset themes) was run against this
palette before finalising. Closest presets: Forest Canopy (Forest
Green #2d4a2b, Ivory #faf9f6) and Botanical Garden (Cream #f5f3ed,
Terracotta #b7472a). The wave-4 palette sits inside that family:
pine #2F5233 is a touch lighter than Forest Green #2d4a2b, paper
#F7F4EC matches Botanical Cream #f5f3ed within a shade, clay
#B4552D matches Botanical Terracotta #b7472a. No preset matched the
brief exactly, so per the skill's create-your-own-theme clause the
palette is recorded as a custom theme, "Trailhead Noticeboard".
No hex value changed as a result of the run. The presets pair a
serif header with a sans body; the brief and the playbook pin one
family for everything, so the single-family Spectral choice stands
and the pairing pattern was not adopted. The skill's usual flow
(show the showcase, ask the user to choose) was not followed
because the palette direction was already pinned by the brief;
the choice step belongs to Siva if he wants a different preset.

## Type

One family only: Spectral, latin woff2 400 and 600, embedded as
base64 in `public/style.css` (about 59 KB encoded). Display
clamp(40px, 6vw, 64px)/1.05 weight 600, section 28px/1.2 weight
600, body 16px/1.6 weight 400, secondary 13px weight 500.
Headings balance. Spectral replaced Fraunces, which Impeccable
flagged as overused; Spectral is not on its list.

## Animations added, per screen

Signature ease for 80 percent of motion:
cubic-bezier(0.16, 1, 0.3, 1). Duration palette: quick 120ms,
standard 220 to 300ms, slow 900ms for the trail draw only.
Motion personality is Corporate per motion-design (200 to 400ms,
0 to 3 percent overshoot, clean and professional, the default for
dashboards), with the 900ms trail draw as the single slow, calm
moment. Every stagger total stays under 500ms per motion-design's
stagger budget.

### Sessions view (dashboard)

- View enter once, 220ms, opacity with translateY 6px, via
  @starting-style.
- New summary strip, "N visits, N steps", with a CountUp that
  counts up over 600ms with ease-out on first mount only. Later
  updates set the value at once so the 10 second auto-refresh
  never replays it. The count writes straight to the span through
  a ref, never through state, so it does not re-render the view
  on every frame (animation-performance: do not animate through
  state). Reduced motion shows the value at once. Summary hidden
  when there are no visits.
- Session rows stagger in, 280ms fade and rise, 60ms steps, delay
  capped at 480ms (8 steps).
- Journey items stagger in, 280ms, 50ms steps, delay capped at
  450ms (9 steps).
- Status line fades, 200ms.
- Compass needle eases to its bearing over 400ms and sweeps a
  quarter turn every 450ms while a fetch is in flight. Under
  reduced motion the needle points at the view and stays there;
  the sweep interval is not started.

### Click map view (dashboard)

- Map layer enters once, 240ms, opacity with scale 0.98.
- Trail line draws in over 900ms ease-out with a 100ms delay
  (the brief-pinned dramatic reveal; motion-design allows
  600 to 1200ms for a dramatic reveal).
- Dots land while the line is still drawing: 150ms base delay
  plus 20ms steps, delay capped at 630ms. Staging follows
  gsap-timeline: the line is the hero, the dots are secondary.
- Dots pop from scale 0.8, 250ms. Over 100 points there is no
  per-dot stagger, only a single map fade.
- Compass needle points east on this view.

### Demo page (Field Notes)

- Articles rise in once, 300ms, 80ms steps.
- Headline "The ridge walk" reveals word by word, 800ms per word
  with a 70ms stagger, once, through an IntersectionObserver
  (staggered-word-reveal, new file `public/word-reveal.js`).
  Total 940ms, inside motion-design's dramatic reveal range.
  The words are plain text until the script runs, so the headline
  stays readable with no JavaScript, and under reduced motion it
  stays still. The hidden state is scoped under an `html.js`
  class the script adds, which Hallmark rule 62 requires.

### Trail page (Routes on the list)

- Articles rise in once, 300ms, 80ms steps.
- Headline "Routes on the list" reveals word by word, same
  tokens as the demo page, total 1010ms.

### Shared

- Card pin: a small square pine pin, 8 by 8px, centred on the top
  edge of every article card.
- Press feedback: scale 0.96 over 120ms on buttons and rows.
  Hover states sit behind `@media (hover:hover) and
  (pointer:fine)` so taps never stick.
- Skeleton ruled lines pulse at 1.2s opacity while loading.
- Touch: tap highlight transparent, buttons and links use
  touch-action manipulation, buttons are not selectable. The
  viewport uses viewport-fit cover and the theme color matches
  the paper (#f7f4ec).
- Reduced motion is tiered, not a kill switch
  (accessible-animation): travel is removed, and view, journey,
  map and status changes keep a 200ms opacity fade so nothing
  teleports. All other motion is scoped to no-preference so
  nothing starts hidden.

## Copy changes

Every label below is the full change, before then after. Plain
human words, active voice, no em-dashes.

- Dashboard H1: "Visitor activity" became "Your trails".
- Header link on demo and trail pages: "Analytics" became
  "Your trails".
- Index meta description: "Trailhead shows visits as they happen:
  sessions, journeys, and a click map for the demo journal."
  became "Trailhead shows visits as they happen: who came by,
  what they did, and where they clicked."
- Loading line: "Loading the dashboard" became
  "Loading your trails".
- Load fallback: "Dashboard scripts did not load. Run npm install
  first." became "The dashboard did not load. Run npm install
  first."
- Sessions heading stays "Sessions". Journey heading: "User
  journey" became "How this visit went".
- "events" became "steps" everywhere it counted things: "1 event"
  became "1 step", "Showing the first 1000 events." became
  "Showing the first 1000 steps.", "Showing the first 100
  sessions." became "Showing the first 100 visits."
- Event labels: "Page view" became "Page opened".
- Click position: "Position (x, y)" became "Clicked at (x, y)".
- Refresh error: "Refresh failed. Showing the last good data."
  became "Refresh failed. Showing what loaded before."
- Empty sessions: "Open the demo to record your first session."
  became "Open the demo to record your first visit."
- No session picked: "Select a session to see its events."
  became "Pick a visit to see what happened."
- Empty journey: "No events in this session." became
  "Nothing happened on this visit."
- Aged-out session: "This session left the newest 100 sessions.
  Pick another session to see its journey." became "This visit
  slipped out of the newest 100. Pick another visit to see how
  it went."
- Page label: "Page URL" became "Page".
- Page gone: "The page you had open is no longer listed. Showing
  the first page instead." became "That page is no longer on the
  list. Showing the first page instead."
- Empty click map: "This page has no recorded clicks." became
  "Nobody has clicked on this page yet."
- Empty page list: "Visit the demo to add a page." became
  "Take a walk through the demo to add a page."
- Click map notes: "Positions relative to the full document"
  became "Each spot sits where it fell on the whole page.";
  "Darker = more clicks in that spot" became
  "Darker spots got more clicks."
- Demo and trail tracker note: "This demo records page views and
  click positions. Open Analytics and refresh to inspect your
  visit." became "This page keeps a note of page views and clicks.
  Open Your trails and choose Refresh to see your visit."
- New summary strip: "N visits, N steps" with the count-up.

Labels that must stay exactly as written because the smoke test
depends on them: nav buttons "Sessions", "Click map", "Refresh";
status "Updated..."; page titles "Trailhead Session analytics",
"Field Notes Demo", "Routes on the list Field Notes".

## New skills used, per screen

The library grew during this wave: 67 entries at the brief, 91
after the second scout, 116 after the third scout's animation
round, 124 after the final round (skills-rules.md section 17).
The 49 animation skills and the 8 final installs were re-checked
before finalising each screen. The framer-motion skills do not
apply: this project is vanilla JS with React loaded from a script
tag, no React build, no Framer Motion.

### Sessions view

- motion-design: Corporate archetype, duration palette, stagger
  budgets, three-pillar check, 1/3 rules.
- review-animations: strict review of the new motion; the
  hover-gating fix came from it.
- improve-animations: audit categories used as a checklist.
- choreograph: one entrance per container, rows cascade inside
  the entering view, hero first.
- animate: purpose-first motion decisions.
- animation-performance: CountUp rewritten to write to the DOM
  ref instead of animating through state.
- accessible-animation: tiered reduced motion, opacity fades
  kept, travel removed, needle sweep skipped.
- 60fps-animation: transform and opacity only; no box-shadow
  animation anywhere (there is no box-shadow in the sheet).
- gsap-core: ease and stagger values; power1.out family,
  stagger 0.05 to 0.06 for lists.
- gsap-timeline: sequencing by delay as the CSS position
  parameter; trail before dots.
- micro-interaction: press 0.96, enter ease-out
  (0.16, 1, 0.3, 1), @starting-style entry, 100 to 250ms band.
- dxe-ui-motion-polish: checklist passed; dot entrance raised
  from scale 0.5 to 0.8; press kept at 0.96, where better-motion
  wins over dxe's 0.97 per skills-rules precedence.
- interaction-design: timing table; micro-feedback 100 to 150ms,
  small transitions 200 to 300ms.
- mobile-native: hover gating, tap highlight, touch-action,
  user-select on buttons, theme color, viewport-fit.
- wcag-audit-patterns: audit frame for the accessibility checks
  (contrast, focus, keyboard, skip link, landmarks, zoom).
- visual-style-presets: closest preset warm-paper-light;
  universal rules applied; pine doubling as display ink is a
  deliberate deviation from its 3-role accent rule.
- minimalist-ui: bans already matched (no gradients, no shadows,
  plain copy); conflicts resolved for the brief and Hallmark.
- theme-factory: palette checked against the 10 presets; custom
  theme recorded, no hex change.
- learn-taste: corrections recorded as rules in this file and in
  `.interface-design/system.md`.
- break-ui: worst-case render check, see below.
- frontend-ui-engineering: general production-quality pass.
- make-interfaces-feel-better: detail pass, expressed in the
  project's own CSS, no second styling system.

### Click map view

- motion-design, gsap-timeline, choreograph, review-animations,
  animation-performance, 60fps-animation, break-ui, theme-factory,
  visual-style-presets, mobile-native, wcag-audit-patterns.

### Demo page

- staggered-word-reveal: H1 word reveal, skill defaults kept
  (0.8s, ease (0.16, 1, 0.3, 1), 0.07s stagger, once, 20
  percent visible).
- motion-design, mobile-native, theme-factory,
  visual-style-presets, minimalist-ui, wcag-audit-patterns.

### Trail page

- staggered-word-reveal: H1 word reveal, same tokens as demo.
- motion-design, mobile-native, theme-factory,
  visual-style-presets, minimalist-ui, wcag-audit-patterns.

### GSAP runtime note

gsap-core, gsap-timeline and gsap-scrolltrigger were used for
their principles (easing, stagger, sequencing, reduced-motion
gating). The GSAP runtime was not added. gsap-core's own
criteria for preferring GSAP over CSS (timeline sequencing
needing runtime control, scroll-driven animation, SVG morphing,
dynamic values) are not met here: every animation is a one-shot
entrance or feedback effect with fixed values, all achievable in
CSS with identical numbers. A CDN dependency is unverifiable in
this environment because headless Chrome cannot reach external
HTTPS, vendoring a minified blob would bloat the text-only
snapshot push, and the Unslop rule requires a library to already
be in package.json. gsap-react does not apply (no React build);
gsap-performance overlaps fixing-motion-performance and adds
nothing new here.

### Considered and not applied, with reasons

- framer-motion-core, framer-motion-gestures,
  framer-motion-layout, framer-motion-react, framer-motion-scroll,
  framer-motion-variants: React library skills; this project has
  no React build and no Framer Motion dependency.
- gsap-scrolltrigger: no scroll-linked animation, no pinning,
  no scrub; the only scroll-adjacent motion is the IO-triggered
  word reveal, covered by staggered-word-reveal.
- page-transition-animation: Next.js App Router only; views swap
  in place here and there are no route transitions.
- gestures: no drag, swipe, sheet or pull-to-refresh in this UI.
- pick-ui-library: the stack stays as it is; no component
  library is needed.
- canvas-design: static poster art; no posters in scope.
- tailwind-v4, tailwindcss: the project uses no Tailwind.
- vercel-composition-patterns, vercel-react-view-transitions:
  Next.js and React View Transitions; this project uses
  @starting-style entries and full page loads.
- animation-on-scroll: no scroll reveals; the word reveal
  triggers on load through an observer.
- bencium-innovative-ux-designer: its own rule says do not use
  it for applying an existing design system.
- cinematic-gsap-lenis-motion-system: GSAP and Lenis luxury
  motion; the brief pins CSS-only motion.
- container-lines: vertical guide lines and corner squares read
  as the wave-3 technical direction, not the noticeboard.
- high-end-visual-design: spring motion; CSS-only motion here.
- industrial-brutalist-ui: hard mechanical look; fights the
  noticeboard direction.
- lottie-animation: no Lottie assets in this project.
- masked-reveal: GSAP scroll word reveals; the H1 reveal uses
  staggered-word-reveal on load instead.
- oklch-skill: the brief pins a hex palette and better-colors
  says to match the project's own color system.
- optimize-web-animations: checked; no continuous animation runs
  while offscreen. The skeleton pulse runs only while loading
  and the needle sweep only while refreshing, so there is nothing
  to pause.
- progressive-blur: no blur surfaces in this design.
- prototype: the brief pins one strict plan; building multiple
  versions contradicts it.
- animation-vocabulary: a glossary for naming effects; no vague
  effect needed a name.
- apple-design: read; its principles overlap Emil and
  better-motion. No springs or gestures to apply.
- swiss-design: Swiss style with Tailwind and Helvetica; fights
  the brief.
- framed-grid-layout: partly applied (single hairline, single gap
  scale). Corner brackets and diagonal texture were not applied;
  they read as the wave-3 technical direction.
- theme-factory: applied as a check, see the palette section.
  Its serif-plus-sans pairing was not adopted; the brief pins
  one family.
- motion-design deviations, recorded: the ambient layer is
  absent at rest by design (restraint per the brief and Emil);
  the loading skeleton pulse is the ambient layer during loads.
  The status fade is opacity-only, but it is a caption, not an
  important state change; view, journey and map combine opacity
  with position or scale. The DevTools 2 to 5x slow-motion check
  was not run; durations and easings were code-reviewed against
  the motion-design and dxe tables.

## Detector results

Unslop Anything detector, 33 rules (`detect --list-rules` shows
exactly 33): 0 findings in 7 files (6 before, 7 after the new
word-reveal.js). Impeccable detect v4.12.0: 3 findings, all
cream-palette on the 3 HTML pages (`rgb(247, 244, 236)`), all
waived: cream paper #F7F4EC is pinned by the brief, and
Impeccable's own rule is that the brief wins over a
saturated-pattern warning. The overused-font finding for Fraunces
is gone because Spectral is not on its list. No P0 or P1 findings.
Unslop and Impeccable agree: no structural slop; Impeccable's
saturated-pattern warnings are the only divergence, and they are
waived with the brief-pins reason. The live-URL detect could not
run because the launcher cannot start this VM's Chromium; the
rendered pages were checked with screenshots instead.

Hallmark sloplint (static): 6 FAIL, 3 REFLEX, 0 WARN across 4
files, before and after. All 6 FAIL are per-file artifacts: each
HTML file alone reports no focus-visible styling, no overflow-x
clip and no active styling because those rules live in style.css,
which passes them. One real finding appeared mid-wave and was
fixed: the card pin used `margin-left: -5px`, off the 4px scale;
it is now 8px with `top:-4px` and `transform:translateX(-50%)`.
A second real finding appeared with the word reveal: Hallmark
rule 62 flagged `.word-reveal__word` as hidden at rest and
depending on a script. Fixed by scoping the hidden state under
the `html.js` class the script adds, which is the fix the rule
itself suggests; the count returned to 6 FAIL.

better-interface review, applied in order (accessibility, layout,
writing, typography, colors, UI), citing file and line:
0 findings. Notes kept: clay on paper is 4.47:1, so clay text sits
on card surfaces only; test-pinned labels stay exact; nav wraps
at 390 with Updated dropping below the buttons, which is
acceptable.

### Uizze slop count, per screen

Scale stated first: pills only for the compass face and click
dots, 10px cards, 8px controls, one action accent pine #2F5233,
clay data and warnings only, one warm grey family.

| Screen | Accent hues | Radii outside scale | Emoji | Gradients | Label variants | Glass | Grey families |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sessions 1440 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Sessions 390 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Click map 1440 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Click map 390 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Demo 1440 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Demo 390 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Trail 1440 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |

The click-map grid uses two 1px linear-gradients as the working
surface, counted as 0 decorative gradients, the same treatment
as wave 3.

## review-animations and improve-animations findings

review-animations, 10 standards checked against the new motion:
9 passed as written. The 1 failure was real: hover states were
not gated, so taps could stick. Fixed by wrapping all hover
rules in `@media (hover:hover) and (pointer:fine)`. The 900ms
trail draw was challenged and kept: it is a brief-pinned
one-time chart entrance on a small isolated path, inside
motion-design's 600 to 1200ms dramatic reveal range.

find-animation-opportunities sweep: two candidates were
considered and rejected with reasons. A details-accordion
animation on the demo page was rejected because the details
elements are native disclosure with no state hook to animate
cleanly. An H1 word reveal was first rejected for the dashboard
because the view already enters once; it was later applied to
the demo and trail headlines only, where the H1 sits outside
any animated container, so it is the page's single entrance
instead of a double one.

improve-animations audit categories were used as a checklist:
every animation has a job, ease-in is absent from entrances,
standard UI is under 300ms except the pinned trail draw,
entrances start at scale 0.8 or above, only transform and
opacity animate during interaction, hover is gated, and the
reduced-motion path keeps meaning through opacity fades.

## break-ui worst-case check

A worst-case render was run with a long realistic URL (about a
120-character slug), 150 clicks, and a single-step session.
No breaks found. The long URL wraps cleanly over 4 lines via
overflow-wrap anywhere. "1 step" plural is correct. 150 dots
render inside the card; 4 dots measured outside the map box are
edge clicks whose centres sit on the boundary, clipped by design
via overflow hidden. A select holding the long URL wraps its
"Page" label above without overflowing. No horizontal overflow
at 390 or 1440.

## Contrast pairs, measured 1 Dec 2026

pine on paper 8.04:1, ink on paper 13.85:1, ink on card 14.81:1,
pine on card 8.60:1, card on pine 8.60:1, muted on paper 5.09:1,
muted on card 5.45:1, clay on card 4.78:1, clay on paper 4.47:1.
Clay on paper is just under 4.5, so clay text is used only on
card surfaces; clay on paper is only non-text marks like the
compass needle.

## Tests

Before (base head `295716c4`): `npm test` 9 pass, 0 fail;
`node scripts/check-api.js` passed; `node scripts/smoke.mjs`
passed all 13 steps.

After (this wave): `npm test` 9 pass, 0 fail;
`node scripts/check-api.js` passed; `node scripts/smoke.mjs`
passed all 13 steps. `node --check` passes on
`public/dashboard.js` and `public/word-reveal.js`. No behaviour
change beyond the redesign.

Verification environment notes, recorded plainly. The VM ran
several wave-4 workers in parallel and the load average reached
41 on 1.5 shared CPUs. During that window the check-api and
smoke runs flaked at different fixed-timeout steps: a 15 second
server-start wait, a 15 second failure-sampling window, a 2
second warning wait, and a 2.5 second post-refresh sleep. Each
flaked step passed on a later run with no code change. MongoDB
died mid-run without a shutdown entry in its log (pid 32717)
and was restarted on the same data directory (pid 65177); the
final green runs used the restarted server. The final numbers
above are from the clean runs after the restart, with the load
falling.

## Screenshots

Local only, under `docs/redesign/wave4/screenshots/`, never
pushed. 34 files total.

- `before/`, 8: dashboard 1440, 390, 768; click map 1440, 390;
  demo 1440, 390; trail 1440.
- `before-empty/`, 6: empty dashboard 1440, 390, 768; demo 1440,
  390; trail 1440.
- `after/`, 8: same set as before, retaken after the final
  motion refinements. No overflow at 1440, 768 or 390
  (scrollWidth equals innerWidth in the shot logs). Charts do
  not overflow their cards at 390. The compass needle points
  east on the Click map view. The demo 1440 shot was retaken
  with a 3 second settle after the first take caught the word
  reveal mid-flight; the settled shot shows all three words at
  opacity 1 and the split leaves no visible spacing change.
- `after-empty/`, 9: the 6 empty shots plus 3 true-empty shots
  (true-empty-dashboard 1440 and 390, true-empty-clickmap 390).
  True-empty check passed: first-visit line and pick-a-visit
  line present, summary hidden when empty, click-map empty line
  present, no overflow at 1440 or 390. The earlier empty shots
  were not truly empty because the shot script visits the demo
  first and records a session; the true-empty script redirects
  straight to `/`, and the dashboard has no tracker.
- `after-worst/`, 3: worst-dashboard 390 and 1440,
  worst-clickmap 390. See the break-ui section above.

The empty and worst-case sets were taken before the final motion
refinements. Those refinements change timing only (stagger caps,
dot base delay, CountUp internals, word-reveal scoping), and the
retaken `after/` set verifies the settled visuals are unchanged.

## Outstanding

- Real-hardware mobile verification: the mobile-native touch
  work (tap highlight, touch-action, user-select, theme color,
  viewport-fit) was verified in emulated 390px Chrome only, not
  on a real phone.
- The DevTools 2 to 5x slow-motion review from
  dxe-ui-motion-polish was not run; durations and easings were
  code-reviewed against the motion-design and dxe tables.
- No em-dashes anywhere in the message, comments or docs,
  verified by grep.
