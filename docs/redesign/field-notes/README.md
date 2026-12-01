# Trailhead redesign: field notes ledger

## Design plan (written before any code)

Direction, pinned by the brief: a walking-journal field notes ledger.
The subject is watching how people move through pages, so the interface
reads like field notes. Georgia serif display, deep green, cream,
burnt-orange click dots. The journey and the click map are the working
surfaces.

### References (from the design playbook lists, 5)

1. Mobbin, analytics dashboard screens: a dense ledger list with one
   selected row, tabular numbers, one accent doing all the work.
2. Field Notes memo books: ruled paper, restrained type, numbers kept in
   the margin, nothing decorative.
3. UI Sources, session replay dashboards: the journey as a numbered list
   with offsets from the first event, not absolute times alone.
4. Minimal Gallery: one accent, generous whitespace, decoration removed
   instead of restyled.
5. Page Flows, analytics flows: empty states that name the next action
   instead of announcing that nothing is there.

### Token system (named hex values)

- paper #f4f3ed: the cream ground, kept from the product.
- card #fffefa: ledger cards.
- ink #1e2b26: body text.
- muted: ink at 72 percent, for secondary lines only.
- pine #174737: the one primary accent, pressed nav, selected row,
  links, focus rings.
- clay #c54a1c: click dots and data marks only, never a button.
- line #c7d1c8: hairlines.
- line-strong #a8b9af: control borders.
- clay-soft rgba(197, 74, 28, 0.4): the dot fill at rest.

### Type

- Display: Georgia, serif. Body: Segoe UI, system sans. No webfont, no
  second accent, no new family. The restraint is the design.
- Scale: display clamp(40px, 7vw, 76px), section 28px, body 16px,
  secondary 13px. Line height 1.1 display, 1.6 body. Measure capped
  near 65 characters on prose.

### Radius scale (stated first)

- Cards 12px, controls and inputs 8px, chips and the session id mark
  pills (999px). Nothing else.

### Layout concept

Dashboard, desktop:

```
+----------------------------------------------------------+
| Trailhead                                  Open demo     |
+----------------------------------------------------------+
| Site analytics                                           |
| Visitor activity                                         |
| [Sessions] [Click map]              [Refresh] Updated .. |
| +----------------------+ +-----------------------------+ |
| | Sessions             | | User journey                | |
| | seed-ses  2 events   | | 1. Page view  9:05, +0s     | |
| |           started .. | | 2. Click      9:05, +9s     | |
| +----------------------+ +-----------------------------+ |
```

Demo pages keep the single-column journal: kicker, headline, one
sentence, route table or route notes, then the link to the other page.
One idea per screen, set big: the journey on the dashboard, the route
on the demo.

### Plan review (what changed and why)

- The brief pins warm cream with serif display and a terracotta accent,
  which Anthropic lists as default cluster 1. The brief wins over that
  list: the palette is the product's own identity, kept from the repo,
  not a fresh default. What changes is the execution: tokens instead of
  literals, one accent for actions, clay kept off buttons.
- The old tracked-caps eyebrow and the middle-dot meta strings go.
  Hallmark and Anthropic both forbid them. Sloplint then failed the
  sentence-case kicker too (FAIL 54: an eyebrow by any name), so the
  kicker lines were cut entirely: the headings stand alone, and the
  "Field Notes" header already says what the journal is.
- The old session row wraps its id across two lines at every width.
  Rows become stacked lines with the id on its own line.
- The old arrows glued to links go. Links name their destination in
  plain words.
- Boldness is spent in one place: the click map, a graph-paper grid
  with burnt-orange dots sized by density. Everything around it stays
  quiet.

## Screens and routes (read from main at 7ab08540)

- `/` dashboard (index.html plus dashboard.js): Sessions view with a
  sessions list and a user journey, Click map view with a page select
  and a click map. React 18 UMD from node_modules.
- `/demo.html`: Field Notes demo, the ridge walk, with route notes,
  a packing checklist, and a link to /trail.html.
- `/trail.html`: second demo page, routes on the list.
- `/tracker.js`: embeddable tracker, no screen of its own.
- API: POST /api/events, GET /api/sessions, GET /api/sessions/:id,
  GET /api/pages, GET /api/clicks?url, GET /health. Vendor routes
  /vendor/react.js and /vendor/reactdom.js.
- Every screen named in the brief exists on main. No screen was
  invented.

## State of every screen before the redesign

- Dashboard: loading ("Loading…"), empty ("Open the demo to record
  your first session.", "No events in this session.", "This page has
  no recorded clicks."), error ("Could not load data. Use Refresh to
  try again.", "Refresh failed. Showing the last good data."), retry
  through the Refresh button. No-script fallback in index.html.
- Demo pages: static, no loading or error states, which is correct
  for plain HTML.
- G1 to G11 from the 27 Nov 2026 audit are all present on live main
  at 7ab08540: MongoDB startup errors and port handling, engines
  node >= 22, tracker async fallback, dashboard auto-refresh with an
  Updated time, session first page and duration, journey offsets,
  heatmap density, the second demo page, the vendor fallback message,
  the extra API assertions, and the README line. The local checkout
  now matches live main exactly (reset to origin/main 7ab08540 after
  verifying the working tree matched it file for file). Nothing was
  re-applied.

## Results (verified 1 Dec 2026)

### Tests

- `npm test`: 9 passed, 0 failed (was 7; 2 new: strict timestamp
  rejection in event.test.js, non-numeric PORT in server-start.test.js).
- `node scripts/check-api.js`: passed, throwaway database dropped.
- `node scripts/smoke.mjs`: passed twice, all 13 steps, throwaway
  database dropped each time.
- No typecheck, lint or build script exists in this repo; nothing to
  run there.

### Detectors

- Unslop Anything (`detect.js`, 33 rules): 0 findings in 6 files.
- Impeccable `detect` on public/: 3 findings, all the same rule,
  cream-palette on the three HTML pages. Waived, not fixed: the cream
  ground #f4f3ed is pinned by the brief and by the logic brief's
  no-visual-identity-change rule. Impeccable's own rule is that the
  brief wins over a saturated-pattern warning. No P0 or P1 finding
  besides that waiver. The live-URL detect could not run: its launcher
  cannot start this VM's Chromium, which needs Hatch WebGL policy
  flags the launcher does not pass. The rendered pages were checked
  instead with screenshots, sloplint render mode and hand-measured
  contrast.
- Hallmark sloplint on the four files: 6 FAIL, 3 REFLEX, 0 WARN after
  the fixes (was 8 FAIL, 13 REFLEX, 3 WARN). The 6 remaining FAILs
  are per-file artifacts: each HTML file on its own "has no
  :focus-visible styling" and "no overflow-x: clip", because both rules
  live in style.css, which passes them. The render run against the
  live server is clean: 0 FAIL, 0 REFLEX, 0 WARN. Its render tier
  notes no puppeteer-core was found, so the check is the fetched page,
  not a screenshot pass.
- Contrast, hand-measured: pine on paper 9.48:1, ink on paper
  13.22:1, ink on card 14.56:1, pine on card 10.44:1, card on pine
  10.44:1, muted text on paper 5.59:1, muted text on card 6.15:1,
  soft card text on pine 7.31:1. Every pair passes 4.5:1.

### Uizze slop count per screen

Scale stated first: pills for chips, 12px cards, 8px controls.
One action accent (pine #174737); clay #c54a1c is data only, for the
click dots, pinned by the brief. One grey family, green-tinted.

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

- Playbook: references collected before designing, one strong font,
  one limited palette, real spacing rules, no icon set introduced
  because the UI has no icon slots. Slop checklist passed: no
  gradient hero, no glass or glow, no emoji, no cliche copy, no fake
  stats, no dead controls.
- Uizze: fix order followed (accent, grey, radius and icon set
  written down first, values replaced, decoration deleted, states
  added and tested, desktop and phone renders looked at).
- Hallmark Floor: tokens at :root, no literal color or font past the
  token block, no transition-all, no width/height/top/left animation,
  overflow-x clip on html and body, minmax(0, 1fr) grid tracks,
  display heads with overflow-wrap and min-width 0, :focus-visible
  instant on every interactive element, prefers-reduced-motion
  fallback, content visible with scripting off, no invented metrics,
  no eyebrow, no tracked capitals, no middle-dot meta strings, no
  arrows on links, no decorative status dots, no purple-blue
  gradient, no card in a card, no emoji as icon, container capped
  and centred, sloplint run.
- Anthropic: design plan written first and reviewed before code,
  real content throughout, one type scale, line length under 80
  characters, no accented word in a headline, no all-caps labels,
  motion only as press feedback, copy in active voice from the
  reader's side, errors that say how to fix, empty screens that
  invite action. The brief pins the warm-cream serif cluster, which
  Anthropic lists as a default; the brief wins, and the execution
  (tokens, one action accent, clay off buttons) is what changed.
- better-* (jakubkrehel originals win): concentric radius, shadows
  replaced by borders for structure, interruptible transitions with
  exact properties, press scale 0.97, icon stroke n/a (no icons),
  type scale with semantic sizes, line-height 1.1 display and 1.6
  body, measure near 65 characters, inputs 16px on mobile, one
  color per meaning, group with space not lines, hit areas 40px
  desktop and 44px touch, native elements first, visible focus
  rings, Escape n/a (no overlays), errors next to the field, verb
  first buttons, one flow vocabulary. Better-interface review done
  as part of this pass: no HIGH findings left; the row-wrap defect
  and the tracked-caps eyebrow were the findings, both fixed.
- Vercel: semantic HTML before ARIA, visible focus, labeled form
  control with a visible label, tabular-nums on changing numbers,
  text-wrap balance on headings, ellipsis character for loading
  states, URL reflects state (view is a real route, not a query),
  touch targets 44px, Intl dates and numbers via toLocaleString,
  sentence-case headings, no banned words, no em-dashes.
- UI UX Pro Max: design system written first and persisted in
  .interface-design/system.md, pre-delivery checklist passed (no
  emoji icons, pointer on clickables, contrast 4.5:1 or better,
  focus visible, reduced motion respected, text reflows, responsive
  at 375, 768, 1024 and 1440).
- Taste: business classified as software, page planned screen by
  screen before markup, one section per screen at 1440x900, equal
  left and right edges, real product UI (no stock photographs, no
  invented figures), no caption under any image, no violet or
  lavender, no card that fades in on scroll, no parallax. Checked in
  a real browser at 1440, 1024, 768 and 390.
- Emil: press feedback 100 to 160ms with ease-out
  cubic-bezier(0.23, 1, 0.32, 1), buttons scale 0.97 on active,
  never animate from scale 0, CSS transitions over keyframes,
  tabular-nums on changing numbers, body text capped near 65
  characters.
- Impeccable: critique and audit run on every screen, detect run on
  the built output, P0 and P1 cleared except the waived
  cream-palette rule above.
- UI Skills: the registry skill that matches a dashboard screen is
  baseline-ui; its rules (real states, one action accent, visible
  focus, honest copy) are applied as written.
- Interface Design: product UI only, decisions saved to
  .interface-design/system.md, spacing and depth consistent across
  screens, design-review run as part of this pass.
- Unslop Anything: detector run on the built output, compared
  against Impeccable (Unslop clean, Impeccable 3 cream-palette
  waived).
- Archify and diagram-design: no diagrams in scope, not run.
- stop-slop: every word cut to plain active human words, no filler,
  no em-dashes, no passive voice, no quotables.

### Rules deliberately not applied, with one line why

- ThinkUI: not connected, needs Siva's own account key. Not invoked,
  no output claimed.
- Stitch skills: need the Stitch MCP server configured with a Google
  account. Not configured, not invoked.
- Scroll-world: needs Siva's explicit say-so and budget approval.
  Not run.
- Clone-website and frontend-slides: not in scope for this round.
- Uizze $9 reference library: not bought, Siva's call. Only the free
  anti-ui-slop skill rules were used.
- Hallmark hero rule 12 (headline, sentence and action visible at
  1280x800): the dashboard has no marketing hero or primary action;
  the rule does not fit an app screen, and the first screen still
  shows the heading, the nav and the working surfaces without
  scrolling at 1440x900.

### Logic fixes (all 15 defects, each with a test)

1. Auto-refresh ignores tab visibility: the poller pauses while
   hidden and resumes on visibilitychange. Smoke step 10 counts API
   calls while hidden (0) and after showing again (resumed).
2. Auto-refresh switches the selection: the session and the page are
   pinned on first load and only change on a click. A session that
   ages out of the newest 100 gets its own message. Smoke step 9
   posts a newer session, refreshes, and checks the pinned session
   stays selected and its journey still shows.
3. No fetch timeout: AbortController with a 10 second bound on every
   dashboard fetch; a timeout settles as a failure and clears
   inFlight. Smoke step 12 stalls API requests through the DevTools
   Fetch domain and watches the failure report appear, then checks a
   later refresh recovers.
4. Stale data across a path change: stored data is tagged with its
   path and cleared when the path changes, so an error never shows
   another session's journey. Smoke step 11 answers a journey fetch
   with a 500 and checks the old journey is gone.
5. /health never checks MongoDB: it pings the database on every
   check and returns 503 with {"status": "unavailable"} when the
   ping fails. check-api.js keeps the healthy assertion. The failure
   case was verified by hand: a server against a throwaway mongod
   answered 200 while it lived, then 503 after the mongod was
   killed, while /api/sessions answered 500.
6. Silent truncation: /api/sessions, /api/sessions/:id and
   /api/clicks return {"sessions"/"events"/"clicks": [...],
   "truncated": bool} and the dashboard shows "Showing the first
   100 sessions." / "Showing the first 1000 events." / "Showing the
   first 5000 clicks." when the flag is set. check-api.js seeds
   past each cap straight into the throwaway database and asserts
   the flag and the capped length.
7. Timestamp validation accepts non-ISO strings: parseEvent now
   requires strict ISO 8601 with an explicit zone. Unit test added
   for a timezone-less string, a non-ISO string, and a valid
   +05:30 offset; check-api.js asserts the same three over HTTP.
8. check-api.js can orphan the server: listeningPort is awaited
   inside the try/finally, and the server start is a helper so the
   second server gets the same cleanup. Verified by hand with a
   copy whose listening line never matches: it threw, no server
   process remained, and no throwaway database was left behind.
9. Invalid PORT: validated before MongoDB connects; a non-numeric
   or out-of-range PORT exits with one clear line. server-start
   test added for PORT=abc.
10. Static and vendor paths resolve against the working directory:
    both now resolve against the server file. check-api.js starts a
    second server from /tmp and asserts /, /tracker.js and
    /vendor/react.js answer 200.
11. The tracker swallows failed sends: it checks response.ok and
    logs one console warning per session on a rejection or a
    network failure, never throwing into the host page. Smoke step
    13 stubs fetch to answer 400 and checks the warning appears.
12. The 250ms refreshing poller: removed. The indicator is derived
    from fetch starts and settles, and clears when the tab hides.
    Covered by smoke steps 7, 10 and 12.
13. Same-origin CORS behind an HTTPS proxy: app.set('trust proxy',
    1). check-api.js asserts an OPTIONS request with
    X-Forwarded-Proto: https and a matching https origin gets the
    CORS grant.
14. A stored session time in the future never expires: a negative
    gap counts as expired. Smoke step 2b stores an activity time an
    hour ahead, reloads, and checks a fresh session replaces it.
15. Small gaps: GET /api/clicks normalises the url query the way
    ingestion does (check-api.js asserts a URL with a query string
    and a fragment returns the same clicks); smoke.mjs uses a
    random DevTools port and profile directory per run and fails
    fast when the port is taken; a selected page that leaves the
    pages list falls back to the first page with a note (same pin
    shape as defect 2).

### Screenshots

Local only, under docs/redesign/field-notes/screenshots/. They are
PNG files, so the text-only snapshot push cannot carry them; they
stay in the local checkout. Before shots use the old UI with the same
seeded data (2 sessions, 7 events).

- before-dashboard-1440.png, before-dashboard-390.png,
  before-dashboard-768.png, before-demo-1440.png,
  before-demo-390.png, before-trail-1440.png
- after-dashboard-1440.png, after-dashboard-390.png,
  after-dashboard-768.png, after-dashboard-empty-1440.png,
  after-dashboard-empty-390.png, after-clickmap-1440.png,
  after-clickmap-390.png, after-demo-1440.png,
  after-demo-390.png, after-trail-1440.png

### Genuine defects found while working, fixed in this round

- The session row wrapped its 8-character id across two lines at
  every width (grid 1fr auto squeezed it). Rows are now stacked
  lines with the id on its own line.
- dashboard.js shipped with one extra closing paren in the journey
  render (caught by node --check before any browser run, fixed on
  the spot).
- The local /tmp disk filled during verification (a 301M mongod
  data directory on a 512M tmpfs), which killed a throwaway mongod
  mid-startup. The mongod data directories now live under
  ~/workspace/.tmp/ instead. No repo change.

