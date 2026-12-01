# Trailhead interface system

Product UI only: a session analytics dashboard and two demo journal pages.
No marketing pages.

Wave 4 identity (1 Dec 2026): the trailhead noticeboard. Warm paper
with a single pine green accent, one typeface, every record pinned to
the board like a note. The topo contour motif of wave 3 is gone; the
click map carries one pine trail line instead. The compass stays as
the brand mark and points at the view being read.

## Tokens (public/style.css :root)

- paper #F7F4EC, card #FDFCF6, ink #292520, muted #6E675A.
- pine #2F5233: the one primary accent. Pressed nav, selected row,
  links, focus rings, compass ring, trail line, card pins. Clay
  #B4552D is data and warnings only: click dots and the compass
  needle, never a button. One grey family, warm throughout.
- hairline #E5DFCF, line-strong #CFC7B0 control borders. Selected
  row tint is pine at 8 percent. Trail line is pine at 45 percent.
- No literal color or font past the token block. Tints use color
  values built from the pine token only.
- Contrast, measured: pine on paper 8.04:1, ink on paper 13.85:1,
  ink on card 14.81:1, pine on card 8.60:1, muted on paper 5.09:1,
  muted on card 5.45:1, clay on card 4.78:1. Clay on paper is 4.47:1,
  so clay text sits on card surfaces only; clay on paper is used
  only for non-text marks such as the compass needle.

## Type

- One family only: Spectral, latin woff2 400 and 600 embedded as
  base64 in public/style.css (about 59 KB encoded, 68 KB sheet).
  The text-only snapshot push cannot carry a .woff2 file, so the
  font travels as text inside the stylesheet. No public/fonts/
  directory.
- Display clamp(40px, 6vw, 64px)/1.05 weight 600, section 28px/1.2
  weight 600, body 16px/1.6 weight 400, secondary 13px weight 500.
  Headings balance, measure near 65 characters.

## Radius and spacing

- Cards 10px, controls 8px, card pin 2px. Pills only for the compass
  face and the click dots. One radius per level.
- Spacing on a 4px base: 8, 12, 16, 24, 32, 44. Inter-group gap at
  least 2x intra-group. Columns 16px apart, rows 4px.
- Hit areas 40px desktop, 44px touch. Inputs 16px on mobile.
- Every article card carries a small square pine pin, 8 by 8px,
  centred on its top edge.

## Depth and motion

- Borders carry structure, no shadows, no glass, no decorative
  gradients. The click map keeps a 1px graph-paper grid as its
  working surface.
- One signature ease, cubic-bezier(0.16, 1, 0.3, 1), for 80 percent
  of motion. Duration palette: quick 120ms for press feedback,
  standard 220 to 300ms for view and list entrances, slow 900ms
  for the trail line draw only. Press scales to 0.96 over 120ms.
  Hover states sit behind hover-capable pointers only.
- Motion answers an action or a state change. View switch and
  journey change enter once, opacity with translateY 6px, 220ms.
  Map layer enters once, opacity with scale 0.98, 240ms. The trail
  line draws in over 900ms, then the click dots land while it is
  still drawing, 150ms base delay plus 20ms steps. Session rows
  stagger 60ms, journey items 50ms, map dots 20ms; every stagger
  total stays under 500ms. The summary counts up over 600ms on
  first mount only and writes straight to the span, never through
  state, so the 10 second auto-refresh never replays it.
- The demo and trail headlines reveal word by word, 800ms per word
  with a 70ms stagger, once, through an IntersectionObserver.
  The dashboard headline does not: it already enters with its view.
- Loading shows skeleton ruled lines with a 1.2s opacity pulse.
  The compass needle points north on Sessions and east on Click
  map, easing 400ms; while a fetch is in flight it sweeps a quarter
  turn every 450ms, then eases back. Under reduced motion the needle
  points at the view and stays there.
- Reduced motion is tiered, not a kill switch: travel is removed
  and view, journey, map and status changes keep a 200ms opacity
  fade so nothing teleports. All other motion is scoped to
  no-preference so nothing starts hidden.

## Touch

- Tap highlight is transparent, buttons and links use
  touch-action manipulation, buttons are not selectable. The
  viewport uses viewport-fit cover and the theme color matches
  the paper. No fixed chrome, so no safe-area padding is needed.
  Real-hardware verification is still outstanding.

## States

- Every view carries loading, empty, error and retry. Loading is a
  skeleton of ruled lines with a status label, not a bare word.
  Errors name the fix and carry a full 1px clay border. Empty
  states name the next action. The selected session and page stay
  pinned across auto-refresh; a session that ages out of the newest
  100 says so plainly.

## Copy

- Plain human words, active voice, no em-dashes, no tracked capitals,
  no middle-dot meta strings, no arrows glued to links. One label per
  action everywhere. Numbers come from MongoDB or say they are a demo.
  Test-pinned labels stay exactly as written: nav buttons Sessions,
  Click map, Refresh; status Updated; page titles Trailhead Session
  analytics, Field Notes Demo, Routes on the list Field Notes.
