# Trailhead Analytics, Wave 6 Polish: First Light on the Ridge

Base: github.com/sivasaiboggu/trailhead-analytics, head `c2041d7b`
("Polish the noticeboard: ridge scene on the field notes pages, tidier
facts and routes, one easing curve"). Date: 2 Dec 2026. Worker: wave-6
subagent, reporting to the parent orchestrator. No pull request:
committed directly to main per Siva's standing rule for his own
projects. No em-dashes anywhere in the message, comments or docs.

## Direction

- Product: Trailhead shows visits as they happen, who came by, what
  they did, and where they clicked, for the person keeping the field
  notes.
- Character: quiet, paper, sure-footed.
- World: a wooden noticeboard at the start of a trail, morning light,
  pine ridge beyond, first snow light on the far ridge.
- Moments: the click map, one pine trail line with clay dots; and the
  coded ridge scene plate on the two field-notes pages, now with pale
  first light drifting across the sky and settling still, plus the
  facts and summary numbers set like widget cards, bold tabular
  figures that carry the page.
- Signature: the small square pine pin on every note, and the compass
  needle that points at the view being read.

Wave 5 already built the character, so this wave is polish: it deepens
the ridge scene and fixes the numbers, and changes nothing else about
the look. The audit and the direction are also written into the wave-6
brief file.

## Scrolltide placements

The "first snow" language from wave 5 stays: pale sky, clay sun,
layered pine ridges, one pale trail line. Wave 6 adds the shader idea
drawn in code: a soft pool of pale light drifts once across the scene
sky and settles still, never a loop. The card language from the
samuelbushii video (bold tabular numerals, restrained color, generous
white space) is applied to the facts grid, the dashboard summary and
the route metas. The PinUI arch does not fit here: the ridge scene is
already the one hero illustration, and an arch would be a second one,
so it was not forced. No footer treatment: no landing or footer surface
exists on these pages, they end with a plain link and a note line.

No paid image was generated. The scene stays inline SVG in the two
HTML pages. The photographic prompt from wave 5 still stands if a
photo version is ever wanted; it would be saved as
`public/scene-ridge.webp` and the SVG plate would come out.

## Audit summary

Light slop. No gradient text, glow, blob, neon border or glass card
anywhere. One accent pine, clay for data and warnings only. No emoji.
One family Spectral, weights 400/500/600. Every spacing value already
sat on the 4px scale. What the audit found, measured in headless
Chrome against the wave-5 after shots (my fresh demo-1440 render is
byte-identical to the wave-5 after shot, so the before state is exact):

- The dashboard summary numbers did not render as the intended 32px
  pine. `.summary span` also matches the CountUp span nested inside
  the strong, so the numbers rendered at 14px muted and the strong
  collapsed to 15px tall. The CSS said 32px and the screen said 14px.
- The demo facts values were 20px semibold ink and read as body text,
  not figures.
- The route meta numbers sat in a 14px muted line and did not carry
  their cards.
- The scene sky was a flat #efe8d6 rect, so the sky read as a flat
  backdrop, not first light. The clay sun was a flat disc with a hard
  edge. The trail line ended mid-air on the near ridge.
- At 390 the scene plate cropped the sun out of frame, so the plate
  read as green bands only.
- The two click-map note paragraphs sat loose as two separate lines.
- Route cards ended with a full empty line below the description.

## What changed, per unslop pass

1. Spacing: the two click-map notes became one paragraph, with 12px
   below it to the map (was 8px plus 16px across two paragraphs).
   Route cards keep their 24px padding; the empty lower half is now
   filled by the bolder meta figure, not by moving boxes. Every value
   stays on the 4px scale.
2. Color: no palette change and no new hue. The scene gains a pale
   light pool in near-card white and a soft clay halo disc behind the
   sun, both from the existing ramp, plus a haze band softening the
   far ridge into first-snow light. The haze is one vertical linear
   gradient, a tone shift inside the sky neutral, and the daylight is
   one radial gradient from near-card white to transparent, also one
   neutral; unslop allows a gradient as a small tone shift inside one
   neutral. The click-map graph paper stays two 1px linear-gradients
   forming the working surface, counted as functional, not decorative.
3. Icons: nothing changed. The compass stays the only icon, no emoji
   anywhere.
4. Copy: the click-map notes merged into one sentence with the same
   words: the count, then "Each spot sits where it fell on the whole
   page. Darker spots got more clicks." No other words changed.
5. Type: the summary selector is now `.summary>span`, so the CountUp
   span inside the strong inherits the intended 32px pine figure
   instead of rendering at 14px muted. Measured after the fix: the
   strong is 35px tall at 32px pine. Facts values go from 20px to
   28px semibold, the token card-figure size. Each route meta now
   leads with its distance in semibold ink, the rest stays muted.
6. Layout: no section or order change. The sun moves left in the
   scene viewBox, from x 880 to x 700, so it stays in frame at 390,
   where the slice fit cropped it out before.
7. Details: the scene plate keeps its 10px radius, hairline and
   aria-label. The drifting light element lives inside the aria-hidden
   SVG. Pins, focus ring and selected-row tint untouched.
8. Visuals: the ridge scene deepens with the shader idea drawn in
   code. A wide pale pool of light drifts once across the sky and
   settles still, the sun gains a soft halo disc, a haze band softens
   the far ridge, and the trail line climbs a little further over the
   near ridge crest. The first version of the light pool was a flat
   ellipse at 50 percent opacity and read as a pale oval object in the
   sky, so it was reworked into a radial gradient with no edge at all.
   The scene stays a flat coded SVG.
9. Motion: the one easing curve is unchanged. It was checked against
   the easing references: `cubic-bezier(.22,1,.36,1)` is easeOutQuint,
   the standard slightly snappy ease-out, and no better feel showed
   up, so the curve stays exactly as it is. The light drift is one
   2000ms run on the same curve that ends at rest, never a loop, and
   it sits at its resting place under reduced motion. The slow-motion
   review was run as a CDP frame sample this wave: the light sat at
   -110px mid drift, -7px near the end and 0px settled, while the
   word reveal rose to full opacity, one short entrance.

## Palette

Human-chosen, no AI colors, no purple-blue gradients, no violet or
indigo anywhere. Unchanged from wave 5, plus two no-text tones used
only inside the scene plate.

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
| daylight | #FBF8EF | scene light pool, no text on it |

## Type

One family only: Spectral, latin woff2 400 and 600, embedded as base64
in `public/style.css`. Display clamp(40px, 6vw, 64px)/1.05 weight 600,
section 28px/1.2 weight 600, body 16px/1.6 weight 400, secondary 13px
weight 500, lede 20px/1.5 italic, facts values 28px/1.1 weight 600,
summary figures 32px/1.1 weight 600 pine, route meta 14px/500 muted
with the distance in 600 ink. Headings balance. The italic lede is a
synthesized oblique of the embedded faces, since no italic face is
embedded.

## Contrast pairs, measured 2 Dec 2026

Recomputed after this wave with a WCAG ratio script, identical to wave
5 because the palette did not change: pine on paper 8.04:1, ink on
paper 13.85:1, ink on card 14.81:1, pine on card 8.60:1, card on pine
8.60:1, muted on paper 5.09:1, muted on card 5.45:1, clay on card
4.78:1, clay on paper 4.47:1. Clay on paper is just under 4.5, so clay
text is used only on card surfaces; clay on paper is only non-text
marks like the compass needle, the scene sun and its halo. The lede is
muted on paper at 5.09:1, the route meta is muted on card at 5.45:1,
its distance is ink on card at 14.81:1, the summary figure is pine on
paper at 8.04:1, the facts values are ink on paper at 13.85:1. Every
text pair is 4.5:1 or better.

## Motion timings

One easing curve for everything: `cubic-bezier(0.22, 1, 0.36, 1)`.
Hover and press 120ms, menus and status 200 to 240ms, entrances 220 to
300ms, word reveal 400ms per word with a 60ms stagger, trail draw
900ms with a 100ms delay, count up 600ms on first mount only, dot
entrance 250ms, skeleton pulse 1.2s while loading only, needle sweep
every 450ms while a fetch is in flight, sky light drift 2000ms once
on load, ending at rest. At most one entrance on load per screen. No
ambient layer at rest, by design; the drift settles into stillness.

## Tests

Before (base head `c2041d7b`): `npm test` 9 pass, 0 fail;
`node scripts/check-api.js` passed; `node scripts/smoke.mjs` passed.
After (this wave): `npm test` 9 pass, 0 fail;
`node scripts/check-api.js` passed; `node scripts/smoke.mjs` passed.
`node --check` passes on `public/dashboard.js` and
`public/word-reveal.js`. No behaviour change beyond the polish.

Verification environment notes, recorded plainly. MongoDB was not
installed on this VM, so the wave-5 MongoDB 7.0.14 binary at
`~/workspace/work/mongo/` was reused, with wave-6 data in
`~/workspace/work/mongo-data-wave6/`. The screenshot server ran on
port 3101 with database `trailhead_wave6`, seeded with 5 sessions and
12 clicks; the worst-case server ran on port 3102 with database
`trailhead_wave6_worst`. Both servers were left running for the
coordinator. Screenshots were taken with a small CDP driver
(`~/workspace/work/wave6/shots.mjs`) in headless Chromium, loading
each route from a file:// redirect page, waiting 2.2s for animations
to settle. The slow-motion review was a CDP frame sample
(`~/workspace/work/wave6/frames.mjs`), not the DevTools slow-motion
setting. One frames run hung on a stale Chrome process and was killed
and re-run clean; the re-run produced the timings above.

## Break-UI re-check

A worst-case render was run with a 135-character page URL and 150
clicks, at 390 and 1440. No breaks found. The long URL wraps cleanly
over 4 lines via overflow-wrap anywhere. "1 visit" plural is correct,
and it now reads as a 32px pine figure. 150 dots render inside the
card. The Page select holds the long URL without overflowing. No
horizontal overflow at 390 or 1440 (scrollWidth equals innerWidth in
the shot logs).

## Screenshots

Local only, under `docs/redesign/wave6/screenshots/`, never pushed.
9 files (dashboard 1440, 390, 768; click map 1440, 390; demo 1440,
390; trail 1440, 390), plus 3 in `after-worst/`
(worst-dashboard 390 and 1440, worst-clickmap 390). No overflow at
1440, 768 or 390. The demo 1440 after shot shows the softened light
pool, the sun with its halo, the hazed far ridge and the 28px facts.
The dashboard 1440 after shot shows the summary figures at 32px pine.
The trail 1440 after shot shows the bold ink distances in the route
metas.

## Checklist (unslop)

Direction written and followed. Every spacing value on the 4px scale.
Icons, labels and numbers each in one aligned column. One tinted
neutral ramp, three text roles, one accent with enough contrast. No
hue gradients, gradient text, glows, colored shadows or color blobs;
the two scene gradients are tone shifts inside one neutral each. No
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
- No em-dashes anywhere in the message, comments or docs, verified by
  grep.

## Credit

Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)),
https://github.com/heydamir/unslop, CC BY 4.0.
