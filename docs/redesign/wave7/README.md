# Trailhead Analytics, Wave 7 Redesign: The Ridge Comes to the Dashboard

Base: wave-6 commit `14c870a` ("First light on the ridge, and numbers
that carry the page"). Date: 2 Dec 2026. Worker: wave-7 subagent,
reporting to the parent orchestrator. Siva gave the plain-words
go-ahead at 13:23 IST 2 Dec 2026. No pull request: committed directly
to main per Siva's standing rule for his own projects. Nothing pushed
in this wave; the redesign manifest for later pushing is
`git diff 14c870a..HEAD`. No em-dashes anywhere in the message,
comments or docs.

## Direction (Signature Studio, Steps 1 to 10)

- Product: Trailhead shows visits as they happen, who came by, what
  they did, and where they clicked, for the person keeping the field
  notes.
- Character: quiet, paper, sure-footed.
- World: a wooden noticeboard at the start of a trail at first light,
  paper, pine and clay in morning sun.
- Moments: the coded ridge scene plate, now the hero of every page
  including the dashboard; and the trail line climbing over the crest.
- Signature: the small square pine pin on every note, and the compass
  needle that points at the view being read.

The Look Sheet anchors are unchanged from wave 5 and wave 6, and were
verified against `~/workspace/design-ledger.md` this wave: the ledger
row matches the anchors exactly (colors, Spectral only, softly
rounded 10px, Quick and snappy, ridge scene plate), so no change was
needed and no new row was added. The anchors are now also written
down in `look-sheet.md` at the repo root, because no look-sheet file
existed in the workdir before this wave. The Phase 0 analysis is in
`docs/analysis.md`.

## Audit summary

Light slop, same as wave 6. No gradient text, glow, blob, neon border
or glass card anywhere. One accent pine, clay for data and warnings
only. No emoji. One family Spectral, weights 400/500/600. Every
spacing value sits on the 4px scale. What the audit found, measured
in headless Chrome against the wave-6 after shots:

- The Signature Moment lived only on the two field-notes pages. The
  dashboard, the screen people actually use, opened with a bare
  headline and no scene at all, so the product's world was missing
  from its main screen.
- The ledger says the trail line climbs over the crest. The wave-6
  line stayed on the near ridge only, a short S-curve on the right
  half of the plate.
- The dashboard headline had no entrance moment, while the
  field-notes headlines rise word at a time.

## What changed

1. Dashboard hero (Step 5): the ridge scene plate now sits above the
   dashboard headline, in a `.hero` wrapper that matches the page
   width and padding. Same plate as the field-notes pages, same light
   pool drifting once across the sky and settling, same clay sun. The
   plate is static HTML in `public/index.html`, so it shows even
   before React mounts and while the loading message is up.
2. Headline and support line (Steps 5 and 8): the dashboard headline
   "Your trails" now rises word at a time, the same word reveal the
   field-notes pages use, and one plain support line sits under it:
   "Who came by, what they did, and where they clicked." No other
   word changed, including the tab names the smoke test relies on
   (Sessions, Click map, Refresh, Updated).
3. Trail over the crest (Look Sheet fidelity): the trail line in all
   three scene plates now starts at the bottom left, climbs the near
   ridge, crosses the crest, and runs down the far side and off the
   plate. Same pale line, same width, same three plates.
4. One real bug found by the screenshots and fixed: the dashboard
   headline was invisible. Word-reveal runs when its script loads,
   but React 18 mounts the headline after that, so the headline sat
   at opacity 0 with no words split and never revealed. The fix:
   `word-reveal.js` now exposes `window.initWordReveals`, and the
   dashboard App calls it again once mounted. The split is guarded
   per element, so the second call is harmless. After the fix the
   headline reveals on all three widths (measured: revealed true,
   2 words).

## What did not change

No new page, no landing page (none exists), no footer (the pages end
with a plain link and a note line, unchanged), no palette change, no
new hue, no new font, no new corner, no new movement personality, no
stock photo. The scene stays a flat coded SVG, so nothing binary
rides the later snapshot push. Features, content and section order
are unchanged.

## Palette and type

Unchanged from wave 6. Paper #F7F4EC, card #FDFCF6, ink #292520,
muted #6E675A, pine #2F5233, clay #B4552D, sky #EFE8D6, daylight
#FBF8EF. Spectral only, 400/500/600. Contrast pairs unchanged from
wave 6 (pine on paper 8.04:1, ink on paper 13.85:1, muted on paper
5.09:1, clay on card 4.78:1; every text pair 4.5:1 or better).

## Motion timings

One personality, Quick and snappy, one easing curve
`cubic-bezier(.22,1,.36,1)` for everything. Unchanged, plus the
dashboard headline now uses the existing word reveal: 400ms per word
with a 60ms stagger. Sky light drift 2000ms once on load, ending at
rest. Reduced motion: everything still, fades only.

## Step 9 self-tests

Rendered in headless Chrome at 1440, 768 and 390, dashboard, click
map, demo and trail, twelve shots in
`docs/redesign/wave7/screenshots/` (PNG, local only, not committed:
binary images cannot ride a snapshot push). No horizontal overflow at
any width. The sun stays in frame at 390. The click map shows 15
seeded clicks as clay dots with the trail line. The compass needle
points north on Sessions and east on Click map.

- Cover test: hide the logo and name, the ridge scene, paper and
  pine pins still say trailhead noticeboard. Pass.
- Swap test: the ridge scene, trail line and compass belong to this
  product only. Pass.
- Squint test: one clear thing per screen, the scene plate on the
  dashboard, the dots on the map, the facts on the demo. Pass.
- Five-second test: scene, "Your trails", the support line, Sessions
  and Click map say what it is and what to do next. Pass.
- Memory test: the ridge scene with the trail over the crest. Pass.
- Neighbor test: next to grok (dark, mono, midnight desk), atlas
  (dark map room, khaki) and HireMind (forest, pills, arched
  window), this one is light paper, Spectral, pine and the ridge
  scene. Distinct. Pass.
- Honesty test: every number is real seeded data (5 sessions, 25
  steps, 15 clicks), no invented metrics, no testimonials. Pass.

Scores out of 10: Idea 9, Hero 9, Look 9, Movement 9, Words 9,
Ease of use 9, Phone feel 9. Nothing below 8.

Floor checklist: text easy to read everywhere; focus-visible
outlines on every control; 44px targets on coarse pointers; the
scene has role img and a meaningful label; no sideways scroll at any
width; reduced-motion fallback exists; the hero is inline SVG, so
nothing heavy loads on the first screen; every color and font comes
from the Look Sheet.

## Unslop cleanup pass (after Step 9)

Light slop only, polish mode. Checked against the signs list: no
gradient text, glow, blob, neon border, glass card, emoji, eyebrow
label or buzzword anywhere. Spacing stays on the 4px scale: hero
padding 44px, scene margin 24px, lede margin 24px, all matching the
page rhythm. Chrome stays quiet (one pine accent, hairlines); the
richness sits in the scene plate only. The pass changed nothing: the
Signature Idea is untouched and no further fix was needed.

## Tests

Before (base head `14c870a`): `npm test` 9 pass, 0 fail.
After (this wave): `npm test` 9 pass, 0 fail;
`node scripts/check-api.js` passed;
`node scripts/smoke.mjs` passed.
`node --check` passes on `public/dashboard.js` and
`public/word-reveal.js`. No behaviour change beyond the redesign and
the headline reveal fix.

Verification environment notes, recorded plainly. MongoDB was not
installed on this VM, so the wave-6 MongoDB 7.0.14 binary at
`~/workspace/work/mongo/` was reused, with wave-7 data in
`~/workspace/work/mongo-data-wave7/`. The screenshot server ran on
port 3103 with database `trailhead_wave7`, seeded with 5 sessions,
25 steps and 15 clicks; the server was left running for the
coordinator. Screenshots were taken with the CDP driver in
`docs/redesign/wave7/shots.mjs` (adapted from the wave-6 driver, now
with 768 widths and hero measurements), loading each route from a
file:// redirect page, waiting 2.2s for animations to settle.

## Handover (under 120 words)

Trailhead feels like a wooden noticeboard at the start of a trail at
first light, so everything looks and moves like paper, pine and clay
in morning sun. It is different from the other projects because it is
the only one in Spectral with a pine accent and a ridge scene, and
the only dashboard whose hero is a drawn landscape. The one moment
to remember is the ridge scene plate at the top of the dashboard,
with its light pool drifting across the sky and the trail line
climbing over the crest. One thing to check: the dashboard headline
was invisible until this wave fixed the reveal timing, so please
confirm it rises word at a time when you open the dashboard.
