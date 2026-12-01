# Trailhead Analytics, Wave 5 Redesign: The Trailhead Noticeboard, Deepened

Base: github.com/sivasaiboggu/trailhead-analytics, head `706584ea`
("Redesign the dashboard as a trailhead noticeboard"). Date: 1 Dec 2026.
Worker: wave-5 subagent, reporting to the parent orchestrator. No pull
request: committed directly to main per Siva's standing rule for his own
projects. No em-dashes anywhere in the message, comments or docs.

## Direction

- Product: Trailhead shows visits as they happen, who came by, what they
  did, and where they clicked, for the person keeping the field notes.
- Character: quiet, paper, sure-footed.
- World: a wooden noticeboard at the start of a trail, morning light,
  pine ridge beyond.
- Moments: the click map, one pine trail line with clay dots; and a coded
  ridge scene plate on the two field-notes pages, layered pine ridges
  under a pale sky.
- Signature: the small square pine pin on every note, and the compass
  needle that points at the view being read.

Wave 4 already cleaned the worst slop, so this wave is light-to-medium
polish: it deepens the wave-4 character instead of inventing a new look.
The audit and the direction are also written into the wave-5 brief file.

## Scrolltide direction (Siva, 1 Dec 21:02 IST)

Siva shared an X post by @amananimates pointing at scrolltide.co and said
"Like this i want". The suggested match for trailhead was "Stay for the
first snow.", mountain scenery with a serif headline and an italic script
accent. Its language is taken and its pink and lavender palette and fjord
subject are not, since the noticeboard's own world is cream paper, pine
ridge and clay. What it changes here: a scenic ground built in code on
the demo and trail pages (the ridge plate), and the existing subheads on
those pages set as the italic accent line under the large serif headline.
No new copy was written for the accent and no new font file was added:
Spectral italic is not embedded, so the italic is the browser's oblique
of the embedded Spectral faces, and it reads cleanly in the screenshots.
The dashboard keeps the click map as its one moment and gets no scene,
so no screen carries two bright elements. Motion still comes from the
unslop motion pass, not from the video, which is a static collage.

No paid image was generated. The scene is inline SVG in the two HTML
pages. If a photographic version is ever wanted, the prompt is: "First
light over a pine ridge above a trailhead: layered mountain ridges in
muted pine green, a pale clay sun low in a cream sky, a thin pale trail
switchbacking over the nearest ridge, a few dark pine triangles at the
foot of the slope, soft morning haze, muted natural palette of cream,
bark brown, pine green and clay, calm empty sky in the upper third, no
text, no people, no buildings, wide 16:9". It would be saved as
`public/scene-ridge.webp` and the SVG plate would come out.

## Audit summary

Light slop. No gradient, glow, blob, neon border or glass card anywhere.
One accent pine, clay for data and warnings only. No emoji. One family,
Spectral, weights 400/500/600. Every spacing value already sat on the
4px scale. What the audit found: the summary read "1 visits" with one
visit; the demo facts table filled only the left third; each trail route
card held two lines in a tall card with an empty lower half; the journey
card stretched tall and empty beside a long sessions list; the two
click-map note paragraphs sat loose; the demo and trail pages had no
scenic ground at all; two easing curves lived in the sheet; the word
reveal ran 800ms per word; row and journey staggers capped at 8 and 9
items. All of these are fixed below.

## What changed, per unslop pass

1. Spacing: the dashboard columns now use `align-items:start`, so the
   journey card hugs its content instead of stretching tall and empty.
   The click-map notes are one class with 8px gaps and 16px above the
   map. The facts grid uses 16px row gaps and 32px column gaps. Nothing
   else moved; every value stays on the 4px scale.
2. Color: the palette is unchanged. One token added, `--sky:#efe8d6`,
   the pale paper sky inside the scene plate, which carries no text.
   The click-map graph paper stays two 1px linear-gradients forming the
   working surface, counted as 0 decorative gradients.
3. Icons: nothing changed. The compass stays the only icon, no emoji
   anywhere.
4. Copy: the summary labels are plural aware, so one visit reads
   "1 visit" and one step reads "1 step". No other words changed. The
   trail route lead facts ("8.4 km, about 3 hours") moved onto their own
   quiet meta line above the description, using the same words.
5. Type: the demo and trail subheads became the italic accent line,
   20px italic Spectral in muted, 18px at 390. Headings stay Spectral
   600, body 400, numbers tabular. No new family, no new weight.
6. Layout: the demo facts table became a two-column definition grid
   (label small and muted above a 20px value), one column at 390, so it
   fills the page width instead of leaving an empty band. Trail route
   descriptions now run the full card width instead of stopping at
   65ch, so the cards read shorter and fuller. Section order and all
   content stay.
7. Details: the scene plate uses the card radius, 10px, with a hairline
   border and hidden overflow, so it nests with the cards. The plate
   carries `role="img"` and an aria-label. The pin, focus ring and
   selected-row tint are untouched.
8. Visuals: the ridge scene plate, inline SVG, sits at the top of the
   demo and trail pages: pale sky, a clay sun at 28 percent opacity,
   three pine ridges at 10, 18 and 34 percent, pine triangles at 45
   percent, and one pale trail line switchbacking over the near ridge.
   It is the one scenic moment on those pages. The click-map trail line
   and clay dots are untouched.
9. Motion: one easing curve now, `cubic-bezier(0.22, 1, 0.36, 1)`, for
   everything including the compass needle, which used its own curve
   before. The word reveal is 400ms per word with a 60ms stagger and a
   12px rise, down from 800ms, 70ms and 20px. Row and journey staggers
   cap at 6 items (5 steps of 60ms and 50ms). Dot stagger caps at 12
   steps, kept as chart choreography while the trail line draws. The
   900ms trail draw, the 600ms count up, the loading skeleton pulse and
   the needle sweep while fetching are all kept, each with the reason
   recorded in the wave-4 record. Article entrance stagger is 60ms and
   120ms, inside the 40 to 60ms token band. Reduced motion is unchanged.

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
| clay | #B4552D | data and warnings only: click dots, compass needle, scene sun |
| hairline | #E5DFCF | card borders |
| line-strong | #CFC7B0 | control borders |
| sky | #EFE8D6 | scene plate sky, no text on it |

## Type

One family only: Spectral, latin woff2 400 and 600, embedded as base64
in `public/style.css`. Display clamp(40px, 6vw, 64px)/1.05 weight 600,
section 28px/1.2 weight 600, body 16px/1.6 weight 400, secondary 13px
weight 500, lede 20px/1.5 italic, facts values 20px weight 600.
Headings balance. The italic lede is a synthesized oblique of the
embedded faces, since no italic face is embedded.

## Contrast pairs, measured 1 Dec 2026

Recomputed after this wave, identical to wave 4 because the palette did
not change: pine on paper 8.04:1, ink on paper 13.85:1, ink on card
14.81:1, pine on card 8.60:1, card on pine 8.60:1, muted on paper
5.09:1, muted on card 5.45:1, clay on card 4.78:1, clay on paper
4.47:1. Clay on paper is just under 4.5, so clay text is used only on
card surfaces; clay on paper is only non-text marks like the compass
needle and the scene sun. The lede is muted on paper at 5.09:1 and the
route meta is muted on card at 5.45:1. Every text pair is 4.5:1 or
better.

## Motion timings

One easing curve for everything: `cubic-bezier(0.22, 1, 0.36, 1)`.
Hover and press 120ms, menus and status 200 to 240ms, entrances 220 to
300ms, word reveal 400ms per word with a 60ms stagger, trail draw
900ms with a 100ms delay, count up 600ms on first mount only, dot
entrance 250ms, skeleton pulse 1.2s while loading only, needle sweep
every 450ms while a fetch is in flight. At most one entrance on load
per screen. No ambient layer at rest, by design.

## Tests

Before (base head `706584ea`): `npm test` 9 pass, 0 fail;
`node scripts/check-api.js` passed; `node scripts/smoke.mjs` passed.
After (this wave): `npm test` 9 pass, 0 fail;
`node scripts/check-api.js` passed; `node scripts/smoke.mjs` passed.
`node --check` passes on `public/dashboard.js` and
`public/word-reveal.js`. No behaviour change beyond the redesign.

Verification environment notes, recorded plainly. MongoDB was not
installed on this VM, so the worker downloaded the MongoDB 7.0.14
tarball from fastdl.mongodb.org, ran it from `~/workspace/work/mongo/`
with data in `~/workspace/work/mongo-data/` (the /tmp tmpfs is 512M
and filled up on the first install attempt; the install was moved to
the workspace disk). The first MongoDB 7 binary segfaulted on
`--version` under parallel-worker load and worked on a retry; the
server on port 3101 was slow to report listening on its first start
and answered after a few seconds. The first after-state smoke run ran
7 minutes 42 seconds and was killed by the worker while still passing
its steps (it had reached the heatmap step); the re-run passed in 78
seconds with no code change, so the slow run is recorded as load, not
a failure. The screenshot server and the worst-case server on ports
3101 and 3102 were left running for the coordinator; the throwaway
databases are `trailhead_wave5` and `trailhead_wave5_worst`.

## Break-UI re-check

A worst-case render was run with a 135-character page URL and 150
clicks, at 390 and 1440. No breaks found. The long URL wraps cleanly
over 4 lines via overflow-wrap anywhere. "1 visit" plural is correct.
150 dots render inside the card. The Page select holds the long URL
without overflowing. No horizontal overflow at 390 or 1440
(scrollWidth equals innerWidth in the shot logs).

## Screenshots

Local only, under `docs/redesign/wave5/screenshots/`, never pushed.
18 files in `before/` and `after/` (9 each: dashboard 1440, 390, 768;
click map 1440, 390; demo 1440, 390; trail 1440, 390), plus 3 in
`after-worst/` (worst-dashboard 390 and 1440, worst-clickmap 390).
No overflow at 1440, 768 or 390. The demo 1440 after shot shows the
ridge plate, the italic lede and the facts grid. The dashboard 1440
after shot shows the journey card hugging its content. The trail 1440
after shot shows the meta lines and full-width descriptions.

## Checklist (unslop)

Direction written and followed. Every spacing value on the 4px scale.
Icons, labels and numbers each in one aligned column. One tinted
neutral ramp, three text roles, one accent with enough contrast. No hue
gradients, gradient text, glows, colored shadows or color blobs. No
emoji. One icon set at one size and stroke. Type chosen for the
character, weights 400 to 600, no uppercase tracked labels, no italic
for emphasis (the lede italic is the Scrolltide accent line, not
emphasis), no negative tracking on small text. No exclamation marks, no
trailing periods on short strings, no greeting headline, no unverified
claims. Numbers in one format with tabular figures. Nested radii add
up. Table row states read apart. Buttons share the control radius. The
first screen is composed as a whole. No looping or bouncy motion, one
easing curve, no animated layout properties. Template check: the screen
only fits a trailhead noticeboard, with its pine ridge plate, its pins
and its compass.

## Outstanding

- Real-hardware mobile verification: the touch work was verified in
  emulated 390px Chrome only, not on a real phone.
- The DevTools 2 to 5x slow-motion review was not run; durations and
  easings were code-reviewed against the unslop tokens.
- No em-dashes anywhere in the message, comments or docs, verified by
  grep.

## Credit

Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)),
https://github.com/heydamir/unslop, CC BY 4.0.
