# Trailhead Analytics, Wave 7 Analysis (Phase 0)

Date: 2 Dec 2026. Base: wave-6 commit `14c870a` ("First light on the
ridge, and numbers that carry the page"). Worker: wave-7 subagent.
No pull request: commit directly to main per Siva's standing rule for
his own projects. No push in this wave; the redesign manifest for
later pushing is `git diff 14c870a..HEAD`. No em-dashes anywhere.

## What it does

Trailhead is a small web analytics tool. A tiny tracker script notes
page views and pointer clicks on a site, and the dashboard shows each
visit as it happened: who came by, what they did, and where they
clicked. The included walking-journal demo (the ridge walk and the
routes list) generates real traffic for both views. One server holds
the tracker, the React dashboard, the API and the MongoDB event store.

## Who uses it

The person keeping the field notes: a site owner who wants to follow
one visit from the first page view to the last click, without a heavy
analytics suite. They open the dashboard, pick a visit, and read how
it went, or switch to the click map to see where clicks landed.

## Project type and stack

Dashboard and tool, with two plain content pages. Node 22, Express 5,
React 18 served from installed dependencies, MongoDB. No build step:
`public/dashboard.js` is plain React without JSX, `public/style.css`
holds the whole look, `public/demo.html` and `public/trail.html` are
the field-notes pages. Tests: `npm test` (node test runner, 9 tests),
`node scripts/check-api.js`, `node scripts/smoke.mjs` (headless
Chrome, needs MongoDB).

## Tone and world

The product's world is a wooden noticeboard at the start of a trail
at first light: paper, pine and clay in morning sun. The tone is
quiet, sure-footed, plain spoken. Numbers are big and steady. The
compass in the header points at the view being read. Every page is
paper, every note is pinned with a small square pine pin.

## Pages and screens

1. Dashboard (`public/index.html` plus `public/dashboard.js`): the
   "Your trails" view. Two tabs, Sessions and Click map, a Refresh
   button, an Updated time, a summary of visits and steps, a list of
   sessions with a journey beside it, and a click map with a trail
   line and clay dots.
2. Field notes, the ridge walk (`public/demo.html`): the ridge scene
   plate, the headline, the facts grid (distance, ascent, time,
   start), route notes in three details, a packing checklist, a link
   to the routes list.
3. Field notes, routes on the list (`public/trail.html`): the same
   ridge scene plate, the headline, three route cards (north ridge,
   river loop, pine hollow), a link back.

Features, content and section order stay unchanged in this wave.

## Signature Studio, Steps 1 to 4

Signature Idea (kept from the ledger, unchanged): "This product
feels like a wooden noticeboard at the start of a trail at first
light, so everything looks and moves like paper, pine and clay in
morning sun."

Look Sheet (kept, anchors verified against `~/workspace/design-ledger.md`
on 2 Dec 2026; the ledger row matches these anchors exactly, so no
change was needed and no new row is added):

- Colors: paper #F7F4EC, card #FDFCF6, ink #292520, pine #2F5233,
  clay #B4552D, sky #EFE8D6.
- Fonts: Spectral only, weights 400/500/600.
- Corner style: softly rounded, cards and scene plate 10px.
- Movement personality: Quick and snappy, exactly one.
- Signature Moment: the coded ridge scene plate (pale sky, clay sun,
  three pine ridges, trail line climbing over the crest). A light pool
  drifts once across the sky and settles.

Ledger check (Step 4): the row already exists, so this wave keeps it
rather than adding a duplicate. Against the other rows it stays
distinct: no other project uses Spectral, pine and clay, or the ridge
scene plate; the only other Quick and snappy project is ai-sdr-agent,
which differs on accent (postmark red), font (Manrope), corners
(16/4/8) and moment (the drafts stamp).

## Skills routed (Phase 1)

Driver: Signature Studio, Steps 1 to 10, in order. The other skills
run only as helpers where a step needs them, and the Look Sheet wins
any disagreement:

- interface-design, better-ui, better-typography, better-layout for
  the dashboard screens (product UI only).
- frontend-design and hallmark for the field-notes pages.
- emil-design-eng and motion-design for the one movement
  personality, Quick and snappy.
- impeccable, better-accessibility and web-design-guidelines as gates
  only, never drivers.
- unslop runs ONLY as the final cleanup pass after Step 9, and must
  not change the Signature Idea. Credit to Damir Sokolovsky with a
  link to github.com/heydamir/unslop stays in the README if the pass
  adds anything; the README already carries the design record.

## What wave 7 changes, and why

Wave 6 polished the look to a high standard. The audit for this wave
found one real gap, not a polish gap: the Signature Moment, the ridge
scene plate, lives only on the two field-notes pages. The dashboard,
the screen people actually use, opens with a bare headline and no
scene at all, so the product's world is missing from its main screen.
That is what this wave fixes, plus two small deepenings:

1. Dashboard hero (Step 5): the ridge scene plate moves onto the
   dashboard as the hero, above the headline, with the same light
   pool drifting once and settling. The headline rises word at a time
   out of a mask, the same word reveal the field-notes pages already
   use, and one plain support line sits under it: who came by, what
   they did, and where they clicked. No section is added or removed;
   the scene, the headline and the support line are the opening of
   the existing screen.
2. The trail line (Look Sheet fidelity): the ledger says the trail
   line climbs over the crest. The wave-6 line stays on the near
   ridge only. This wave redraws it so it climbs the near ridge,
   crosses the crest, and runs down the far side and off the plate.
   Same pale line, same width, same three scene plates.
3. Words (Step 8): the dashboard gains the one support line above.
   Every other word stays, including the tab names the smoke test
   relies on (Sessions, Click map, Refresh, Updated).

What this wave does not do: no new page, no landing page (none
exists), no footer (the pages end with a plain link and a note line,
unchanged), no palette change, no new hue, no new font, no new
corner, no new movement personality, no stock photo. The scene stays
a flat coded SVG, so nothing binary rides the later snapshot push.

## Movement

One personality, Quick and snappy, one easing curve
`cubic-bezier(.22,1,.36,1)` for everything. Hover and press 120ms,
menus and status 200 to 240ms, entrances 220 to 300ms, word reveal
400ms per word with a 60ms stagger, trail draw 900ms with a 100ms
delay, count up 600ms on first mount only, dot entrance 250ms,
needle sweep every 450ms while a fetch is in flight, sky light drift
2000ms once on load, ending at rest. Reduced motion: everything
still, fades only.

## Verification plan (Step 9)

- `npm test` before and after (baseline 9 pass, 0 fail).
- `node scripts/check-api.js` and `node scripts/smoke.mjs` after,
  with the wave-6 MongoDB binary.
- Render dashboard, click map, demo and trail at 1440, 768 and 390
  with the headless Chrome CDP driver, critique each shot against
  the Look Sheet, fix anything below 8 out of 10.
- Step 9 self-tests (cover, swap, squint, five-second, memory,
  neighbor, honesty) scored out of 10 for Idea, Hero, Look,
  Movement, Words, Ease of use, Phone feel.
- Unslop cleanup pass after Step 9, then commit locally.
