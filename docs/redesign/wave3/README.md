# Trailhead redesign, wave 3: a surveyor's field book

## Design plan (written before any code)

Direction, pinned by the brief: a surveyor's field book. Wave 2 made
this a field notes ledger. Wave 3 gives it the surveyor's own tools:
cream field-book paper, contour lines drawn across the header, a
compass that points at the view you are reading, and every record
presented as a field entry sitting on a ruled baseline. Nothing here
is shared with Siva's other ten projects: no other project has the
contour motif, the compass, or the ruled entry layout.

### References (from the design playbook lists, 5)

1. Mobbin, analytics dashboard screens: a dense ledger list with one
   selected row and one accent doing all the work.
2. Field Notes memo books and survey field books: ruled paper, entry
   numbers in the margin, measurements kept on the baseline.
3. UI Sources, session replay dashboards: the journey as a numbered
   list with offsets from the first event, not absolute times alone.
4. Ordnance Survey style contour maps: thin nested contour lines as
   the one drawn motif, never a filled shape.
5. Page Flows, analytics flows: empty states that name the next
   action instead of announcing that nothing is there.

### Token system (named hex values)

- paper #f3f0e3: field-book cream, a touch warmer than wave 2.
- card #fdfcf5: ledger cards.
- ink #22302a: body text.
- muted: ink at 72 percent, for secondary lines only.
- pine #174737: the one action accent. Pressed nav, selected row,
  links, focus rings, compass ring.
- clay #c54a1c: data marks only. Click dots and the compass
  needle. Never a button.
- line #c3cec2: hairlines and ruled baselines.
- line-strong #9db3a4: control borders.
- topo: pine at 14 percent, for contour strokes only.
- selection tint: pine at 12 percent, for the selected session row.
- focus: pine, 2px solid, offset 2px.

### Type

- One family only: Fraunces, variable woff2 embedded as base64 in
  public/style.css (67 KB font, 90 KB encoded, opsz 9 to 144,
  wght 100 to 900). The text-only snapshot push cannot carry a
  .woff2 file, so the font travels as text inside the stylesheet;
  it still renders offline with no network fetch. No second
  family, no system serif fallback past Georgia for the case the
  font fails to load.
- Display: opsz 144, weight 600, tracking -0.02em.
- Section: opsz 36, weight 600.
- Body: opsz 18, weight 400.
- Small: weight 500, 13px.
- Scale: display clamp(44px, 7vw, 72px)/1.05, section 28px/1.2,
  body 16px/1.6, small 13px/1.5. Measure capped near 65 characters.
- Numbers use font-variant-numeric tabular-nums in the stylesheet.
  Fraunces ships no tabular figure feature, so the declaration is
  honest but has no visible effect; numbers are kept short so the
  proportional figures never shift a layout.

### Radius scale (stated first)

- Cards 12px, controls and inputs 8px, pills (999px) only for the
  compass face and the click dots. Nothing else.

### Layout concept

Dashboard, desktop:

```
+----------------------------------------------------------+
| (compass) Trailhead            contour lines   Open demo |
+----------------------------------------------------------+
| Visitor activity                                         |
| [Sessions] [Click map]              [Refresh] Updated .. |
| +----------------------+ +-----------------------------+ |
| | Sessions             | | User journey                | |
| | a3f1c9e2  2 events    | | 1. Page view  9:05, +0s     | |
| | ____________________ | | ___________________________ | |
| | 7c2e91aa  5 events    | | 2. Click      9:05, +9s     | |
| +----------------------+ +-----------------------------+ |
```

Every session row and every journey entry sits on a ruled baseline,
the way a surveyor rules a line under each entry before writing the
next one. The compass in the header points north on Sessions and
east on Click map. Demo pages keep the single-column journal:
headline, one sentence, route table with ruled rows, then the link
to the other page.

### Motion and animation plan

Motion answers an action or a state change. Nothing moves for its
own sake. All motion uses transform and opacity only, with exact
transition properties, never transition all. Easing is
cubic-bezier(0.23, 1, 0.32, 1) for entering, and
cubic-bezier(0.32, 0.72, 0, 1) for the compass needle. Under
prefers-reduced-motion every transition and animation is off and all
content stays visible.

- View switch: the view panel enters once per switch, opacity 0 to
  1 with translateY 6px to 0, 220ms ease-out, through
  @starting-style on a view-keyed wrapper.
- Session select: the selected row gains a pine tint and a full pine
  border over 160ms. The journey panel enters as one block with the
  same 220ms pattern. No per-item stagger anywhere.
- Click map: when points load, the map layer enters once, opacity
  with scale 0.98 to 1, 240ms ease-out. Dots do not animate one
  by one.
- Refresh: while a fetch is in flight the compass needle sweeps,
  stepping 90 degrees every 450ms with the 400ms needle ease, so
  it reads as searching. When the fetch settles the needle eases
  back to the bearing of the current view. The "Refreshing..."
  text stays beside it.
- Press: every button scales to 0.97 on active, 120ms.
- Hover: row tint and link underline offset, 120ms. No card lifts.
- Loading: skeleton entries drawn as ruled lines matching the
  final layout, opacity pulsing 1.2s ease-in-out. Static under
  reduced motion.
- Status: the "Updated ..." line fades in over 200ms.
- Focus: instant 2px pine outline, offset 2px, on every
  interactive element.

### Every detail state

- Loading: skeleton ruled lines in the sessions list, the journey
  and the map, matching the final layout. The dashboard shell
  shows "Loading the dashboard..." until React mounts, and a plain
  sentence when the scripts did not load.
- Empty: the sessions list says "Open the demo to record your
  first session." with a link to the demo. The journey says
  "Select a session to see its events." A page with no clicks says
  "This page has no recorded clicks." Each empty state names the
  next action.
- Error: role alert, full 1px clay border, plain words naming the
  fix: "Could not load data. Use Refresh to try again." and
  "Refresh failed. Showing the last good data." A session that
  aged out of the newest 100 says so plainly.
- Forms: the page select keeps a visible label, 16px text, pine
  border on focus, 44px height on touch.
- Tables: ruled rows, first column weight 600, numbers short and
  plain.
- Buttons: one primary style, pine fill for the pressed nav tab.
  Neutral buttons are card background with a line-strong border,
  pine border on hover, scale 0.97 on press. One label per action:
  Refresh, Sessions, Click map.
- Typography scale and spacing: see the Type section above.
  Spacing runs on a 4px base: 8, 12, 16, 24, 32, 44.
- Browser surfaces: selection in pine with card text, caret in
  pine, scrollbar thumb pine at 40 percent, focus rings from the
  palette.
- Reduced motion: everything rests, nothing stays hidden.

### Plan review (what changed and why)

- Wave 2 used two families, Georgia display and a system sans
  body. Wave 3 uses one family, Fraunces, self-hosted, because
  the brief asks for one typeface and the craft floor asks for a
  sourced face with character instead of a system default.
- The brief pins warm cream with serif display and a terracotta
  accent, which Anthropic lists as default cluster 1. The brief
  wins, as in wave 2. What changes is the execution: contour
  lines, a compass, ruled entries, one sourced typeface, and
  motion that answers state changes.
- Hallmark forbids eyebrows, so there is no kicker anywhere. The
  headings stand alone, and the header already says what the
  journal is.
- Numbered markers appear only where the content really is a
  sequence: the journey events, which are ordered in time. The
  sessions list is not numbered; the session id is the entry mark.
- Boldness is spent in two places that do work: the click map,
  a graph-paper grid with clay dots sized by density, and the
  compass, which shows the current view and the refresh state.
  Everything around them stays quiet.

## Screens and routes

- `/` dashboard (index.html plus dashboard.js): Sessions view with
  a sessions list and a user journey, Click map view with a page
  select and a click map. React 18 UMD from node_modules.
- `/demo.html`: Field Notes demo, the ridge walk, with route notes,
  a packing checklist, and a link to /trail.html.
- `/trail.html`: second demo page, routes on the list.
- `/tracker.js`: embeddable tracker, no screen of its own.
- API: POST /api/events, GET /api/sessions, GET /api/sessions/:id,
  GET /api/pages, GET /api/clicks?url, GET /health. Vendor routes
  /vendor/react.js and /vendor/reactdom.js.

## Results (verified 1 Dec 2026)

### Tests

- `npm test`: 9 passed, 0 failed.
- `node scripts/check-api.js`: passed, throwaway database dropped.
  The JSON error line in its output is the expected malformed-JSON
  test case.
- `node scripts/smoke.mjs`: passed, all 13 steps, throwaway
  database dropped. First run failed step 12 (hung request must
  report a failure) while the VM was still settling after a reboot
  with load average 21; the retry passed every step. No code
  changed between the runs, and step 12 touches only fetch
  timeout logic, which wave 3 did not touch.
- No typecheck, lint or build script exists in this repo; nothing to
  run there.

### Detectors

- Unslop Anything (`detect.js`, 33 rules): 0 findings in 6 files.
- Impeccable `detect` on public/: 7 findings, in 2 rules, both
  waived, not fixed. `cream-palette` on the three HTML pages: the
  cream ground #f3f0e3 is pinned by the brief (cream field-book
  paper is the identity seed). `overused-font` for Fraunces on the
  three HTML pages and style.css: the face was chosen deliberately
  for the surveyor's book, sourced and self-hosted as the craft
  floor asks, and the brief asks for one typeface. Impeccable's own
  rule is that the brief wins over a saturated-pattern warning. No
  P0 or P1 finding. The live-URL detect could not run: its
  launcher cannot start this VM's Chromium, same as wave 2. The
  rendered pages were checked instead with screenshots, sloplint
  static and hand-measured contrast.
- Hallmark sloplint on the four files: 6 FAIL, 3 REFLEX, 0 WARN.
  All 9 are per-file artifacts: each HTML file on its own "has no
  :focus-visible styling", "no overflow-x: clip" and "no :active
  styling", because all three rules live in style.css, which
  passes them. One real finding turned up and was fixed on the
  spot: the skeleton line margin was 14px, off the 4px scale
  (REFLEX 24b). The render tier did not run: no puppeteer-core
  was found, same as wave 2.
- Contrast, hand-measured: pine on paper 9.22:1, ink on paper
  12.06:1, ink on card 13.40:1, pine on card 10.25:1, card on pine
  10.25:1, muted text on paper 5.21:1, muted text on card 5.54:1,
  ink on the selected-row tint 10.87:1. Every text pair passes
  4.5:1. Clay dots are non-text data marks at 4.21:1 on paper and
  4.67:1 on card.

### Uizze slop count per screen

Scale stated first: pills for the compass face and click dots,
12px cards, 8px controls. One action accent (pine #174737); clay
#c54a1c is data only, for the click dots and the compass needle.

| Screen | Accent hues (actions) | Radii outside scale | Emoji | Gradients | Label variants | Glass | Grey families |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Dashboard, Sessions | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Dashboard, Click map | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Demo, ridge walk | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Demo, routes list | 1 | 0 | 0 | 0 | 0 | 0 | 1 |

The click map grid uses two 1px linear-gradients to draw graph-paper
lines. That is the working surface, not a decorative wash, so it
counts as 0 gradients with no brand reason.

### Rules applied

- Playbook: references collected before designing, one strong
  font, one limited palette, real spacing rules, motion only for
  state changes, no staggered entrances.
- Uizze: fix order followed (accent, grey, radius and icon set
  written down first, values replaced, decoration deleted, states
  added and tested, desktop and phone renders looked at).
- Hallmark Floor: tokens at :root, no literal color or font past
  the token block, no transition-all, no width/height/top/left
  animation, overflow-x clip on html and body, minmax(0, 1fr)
  grid tracks, display heads with overflow-wrap and min-width 0,
  :focus-visible instant on every interactive element,
  prefers-reduced-motion fallback, content visible with scripting
  off, no invented metrics, no eyebrow, no tracked capitals, no
  middle-dot meta strings, no arrows on links, no decorative
  status dots, no purple-blue gradient, no card in a card, no
  emoji as icon, container capped and centred, sloplint run.
- Anthropic: design plan written first and reviewed before code,
  real content throughout, one type scale, line length under 80
  characters, no accented word in a headline, no all-caps labels,
  motion only as press feedback and state change, copy in active
  voice from the reader's side, errors that say how to fix, empty
  screens that invite action.
- better-* (jakubkrehel originals win): concentric radius,
  borders for structure, interruptible transitions with exact
  properties, press scale 0.97, type scale with semantic sizes,
  line-height 1.05 display and 1.6 body, measure near 65
  characters, inputs 16px on mobile, one color per meaning, group
  with space not lines, hit areas 40px desktop and 44px touch,
  native elements first, visible focus rings, errors next to the
  field, verb first buttons, one flow vocabulary.
- Vercel: semantic HTML before ARIA, visible focus, labeled form
  control with a visible label, text-wrap balance on headings,
  ellipsis character for loading states, touch targets 44px,
  Intl dates and numbers via toLocaleString, sentence-case
  headings, no banned words, no em-dashes.
- UI UX Pro Max: design system written first and persisted in
  .interface-design/system.md, pre-delivery checklist passed.
- Taste: business classified as software, page planned screen by
  screen before markup, one section per screen at 1440x900, equal
  left and right edges, real product UI, no caption under any
  image, no violet or lavender, no card that fades in on scroll,
  no parallax.
- Emil: press feedback 100 to 160ms with ease-out
  cubic-bezier(0.23, 1, 0.32, 1), buttons scale 0.97 on active,
  never animate from scale 0, CSS transitions over keyframes,
  body text capped near 65 characters, needle ease
  cubic-bezier(0.32, 0.72, 0, 1), spins linear.
- Impeccable: craft floor read before any UI edit, critique and
  audit run on every screen, detect run on the built output, P0
  and P1 cleared, two saturated-pattern rules waived with the
  reasons in the Detectors section above.
- UI Skills: baseline-ui rules (real states, one action accent,
  visible focus, honest copy) applied as written.
- Interface Design: product UI only, decisions saved to
  .interface-design/system.md, spacing and depth consistent
  across screens, design-review run as part of this pass.
- Unslop Anything: detector run on the built output, compared
  against Impeccable.
- Archify and diagram-design: no diagrams in scope, not run.
- stop-slop: every word cut to plain active human words, no
  filler, no em-dashes, no passive voice, no quotables.

### Rules deliberately not applied, with one line why

- ThinkUI: not connected, needs Siva's own account key. Not
  invoked, no output claimed.
- Stitch skills: need the Stitch MCP server configured with a
  Google account. Not configured, not invoked.
- Scroll-world: needs Siva's explicit say-so and budget approval.
  Not run.
- Clone-website and frontend-slides: not in scope for this round.
- Uizze $9 reference library: not bought, Siva's call. Only the
  free anti-ui-slop skill rules were used.
- Hallmark hero rule 12 (headline, sentence and action visible at
  1280x800): the dashboard has no marketing hero or primary
  action; the rule does not fit an app screen, and the first
  screen still shows the heading, the nav and the working surfaces
  without scrolling at 1440x900.

### Logic fixes

- Logic stays intact. Two small copy fixes, no behavior change:
  counts now read "1 event" and "1 click" instead of "1 events"
  and "1 clicks" (a `plural` helper in dashboard.js), and the
  selected session row keeps ink text on its pine tint instead of
  inheriting the white text of pressed buttons.
- The smoke step 12 failure on the first run was load flakiness
  after a VM reboot, not a logic defect: the retry passed with no
  code change.

### Screenshots

Local only, under docs/redesign/wave3/screenshots/. They are PNG
files, so the text-only snapshot push cannot carry them; they stay
in the local checkout. Before shots use the wave 2 UI with the same
seeded data (2 sessions, 7 events); after shots use the wave 3 UI
with the same seed, dashboard shots first so the demo page loads
do not add sessions to the list.

- before-dashboard-1440.png, before-dashboard-390.png,
  before-clickmap-1440.png, before-demo-1440.png,
  before-demo-390.png, before-trail-1440.png
- after-dashboard-1440.png, after-dashboard-390.png,
  after-clickmap-1440.png, after-clickmap-390.png,
  after-dashboard-empty-1440.png, after-dashboard-empty-390.png,
  after-demo-1440.png, after-demo-390.png, after-trail-1440.png
