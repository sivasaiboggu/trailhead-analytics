# Trailhead interface system

Product UI only: a session analytics dashboard and two demo journal pages.
No marketing pages.

## Tokens (public/style.css :root)

- paper #f4f3ed, card #fffefa, ink #1e2b26, muted ink at 72 percent.
- pine #174737: the one primary accent. Pressed nav, selected row, links,
  focus rings. Clay #c54a1c is data only: click dots and marks, never a
  button. One grey family, green-tinted throughout.
- line #c7d1c8 hairlines, line-strong #a8b9af control borders.

## Type

- Display Georgia serif, body Segoe UI system sans. No webfont.
- Display clamp(40px, 7vw, 76px)/1.1, section 28px, body 16px/1.6,
  secondary 13px. Headings balance, measure near 65 characters.

## Radius and spacing

- Cards 12px, controls 8px, chips pills. One radius per level.
- Inter-group gap at least 2x intra-group. Columns 18px apart, rows 4px.
- Hit areas 40px desktop, 44px touch. Inputs 16px on mobile.

## Depth and motion

- Borders carry structure, no shadows, no glass, no gradients except the
  1px graph-paper grid on the click map, which is the working surface.
- Transitions list exact properties only, 120ms ease-out. Press scales
  to 0.97. Reduced motion removes all transitions.

## States

- Every view carries loading, empty, error and retry. Errors name the
  fix. Empty states name the next action. The selected session and page
  stay pinned across auto-refresh; a session that ages out of the newest
  100 says so plainly.

## Copy

- Plain human words, active voice, no em-dashes, no tracked capitals,
  no middle-dot meta strings, no arrows glued to links. One label per
  action everywhere. Numbers come from MongoDB or say they are a demo.
