# Look Sheet: trailhead-analytics

Written from the design ledger row for this project
(`~/workspace/design-ledger.md`), verified on 2 Dec 2026 to match
that row exactly. No look-sheet file existed in the workdir before
wave 7, so this file records the anchors here for later waves. The
anchors are unchanged since wave 5.

## Signature Idea

This product feels like a wooden noticeboard at the start of a trail
at first light, so everything looks and moves like paper, pine and
clay in morning sun.

## Color

- Paper #F7F4EC, the page.
- Card #FDFCF6, the note surface.
- Ink #292520, the text.
- Muted #6E675A, secondary text.
- Pine #2F5233, the one accent: nav, selected row, links, focus,
  trail line, pins.
- Clay #B4552D, data and warnings only: click dots, compass needle,
  scene sun.
- Hairline #E5DFCF, card borders. Line strong #CFC7B0, control
  borders.
- Sky #EFE8D6, the scene plate sky. Daylight #FBF8EF, the scene
  light pool, no text on it.

No purple, no violet, no indigo, no gradients across hues. One
gradient is allowed only as a small tone shift inside one neutral.

## Type

Spectral only, weights 400/500/600, embedded as woff2. Display
clamp(40px, 6vw, 64px)/1.05 weight 600, section 28px/1.2 weight 600,
body 16px/1.6 weight 400, secondary 13px weight 500, lede 20px/1.5
italic, facts values 28px/1.1 weight 600, summary figures 32px/1.1
weight 600 pine, route meta 14px/500 muted with the distance in 600
ink. Numbers are tabular.

## Shape

Softly rounded: cards and scene plate 10px, controls 8px, pin 2px.
One line style (hairline), one icon (the compass), one texture
(paper). The pin on each note is a small square pine square.

## Space

Airy and steady. Page edges 24 to 32, cards 24, gaps 16, everything
on a 4px scale.

## Movement personality

Quick and snappy, exactly one. One easing curve for everything:
`cubic-bezier(.22,1,.36,1)`. Hover and press 120ms, entrances 220
to 300ms, word reveal 400ms per word with a 60ms stagger, sky light
drift 2000ms once on load, ending at rest. Reduced motion: still,
fades only.

## Signature Moment

The coded ridge scene plate: pale sky, clay sun, three pine ridges,
trail line climbing over the crest. A light pool drifts once across
the sky and settles. One supporting moment per page at most: the
compass needle sweeping while a fetch is in flight on the dashboard,
the headline rising word at a time on the field-notes pages.

## Words

Plain human words, no technical or AI words on the page. Headlines
promise what the reader gets. Buttons start with a verb.
