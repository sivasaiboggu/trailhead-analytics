# Trailhead interface system

Product UI only: a session analytics dashboard and two demo journal pages.
No marketing pages.

Wave 3 identity (1 Dec 2026): a surveyor's field book. Cream
field-book paper, contour lines across the header and the click map,
a compass that points at the view being read, every record as a field
entry on a ruled baseline. One typeface, one action accent.

## Tokens (public/style.css :root)

- paper #f3f0e3, card #fdfcf5, ink #22302a, muted ink at 72 percent.
- pine #174737: the one primary accent. Pressed nav, selected row,
  links, focus rings, compass ring. Clay #c54a1c is data only: click
  dots and the compass needle, never a button. One grey family,
  green-tinted throughout.
- line #c3cec2 hairlines and ruled baselines, line-strong #9db3a4
  control borders. Topo lines are pine at 14 percent, 12 percent on
  the map. Selected row tint is pine at 12 percent.
- No literal color or font past the token block. Tints use color
  values built from the pine token only.

## Type

- One family only: Fraunces, variable woff2 embedded as base64
  in public/style.css (67 KB font, 90 KB encoded, opsz 9 to 144,
  wght 100 to 900). The text-only snapshot push cannot carry a
  .woff2 file, so the font travels as text inside the stylesheet.
- Display clamp(44px, 7vw, 72px)/1.05 weight 600, section 28px/1.2
  weight 600, body 16px/1.6 weight 400, secondary 13px weight 500.
  Headings balance, measure near 65 characters. Fraunces ships no
  tabular figures, so tabular-nums is declared but has no visible
  effect; numbers are kept short.

## Radius and spacing

- Cards 12px, controls 8px, pills only for the compass face and the
  click dots. One radius per level.
- Spacing on a 4px base: 8, 12, 16, 24, 32, 44. Inter-group gap at
  least 2x intra-group. Columns 16px apart, rows 4px.
- Hit areas 40px desktop, 44px touch. Inputs 16px on mobile.

## Depth and motion

- Borders carry structure, no shadows, no glass, no gradients except
  the 1px graph-paper grid on the click map, which is the working
  surface.
- Transitions list exact properties only, 120ms ease-out for press
  and hover. Press scales to 0.97. Reduced motion removes all
  transitions and animations, and the enter effects are scoped to
  no-preference so nothing starts hidden.
- Motion answers an action or a state change. View switch and
  journey change enter once, opacity with translateY 6px, 220ms.
  Map layer enters once, opacity with scale 0.98, 240ms. Selected
  row gains its tint and pine border over 160ms. Loading shows
  skeleton ruled lines with a 1.2s opacity pulse. The compass
  needle points north on Sessions and east on Click map, easing
  400ms; while a fetch is in flight it sweeps a quarter turn every
  450ms, then eases back. No per-item stagger anywhere.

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
