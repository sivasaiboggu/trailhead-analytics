# Wave 8 v2 plan: change the UI completely

Kind: software. Trailhead is session analytics for small sites.

Deal (Taste Skill, run 2 Dec 2026, history in .taste-skill/):
- Hero: split. Text span-5, the real thing span-6 start-7, one opaque float
  card on the picture's lower left, its dot breathing every 2.4 s.
- Palette: the client's own, through `start.mjs brand`: paper #F7F4EC, card
  #FDFCF6, ink #292520, muted #6E675A, pine #2F5233, clay #B4552D for data
  only. The dealt first palette (stone-blueprint, blue accent #2456D6)
  clashes with the client's brand and the standing no-blue rule, so the
  brand route is the one the skill gives for a client's own colours. The
  trailhead noticeboard at first light is a warm paper world; pine is its
  one accent.
- Type: Spectral, the client's own face, embedded as woff2. Display weight
  600 per the brand (the skill prints 400 to 500 for tech). Scale from the
  skill: h1 72/40, h2 48/30, h3 28/24, lead 20/18, body 16, small 14,
  labels 13/500 sentence case.
- Moments: letters-assemble on the close statement; iris-opens on the
  dashboard surface band. Two moments on a long page, in different sections.
- Rhythm surface-pairs; buttons arrow; mark wordmark; nav-mega; footer-dark;
  close-word.
- Nav-mega is a plain bar: the site has three destinations and no invented
  links or menu columns.

Voice card: technical-dry. Pairs: exact, not cold; sure, not loud; dry only
in the empty state. Person: "you" for what the buyer gets; the product is
the subject in feature lines. Sentences 8 to 16 words. Humour: none in the
hero. House words: visit, trail, note, board. Never: virtue words about
ourselves, a pun on the name, a strip of claims.

## Sections (landing, order kept)

1. Header: fixed bar, compass mark + Trailhead, Open demo (main action,
   button), About, See your trails. scroll-padding-top 72px.
2. Hero, split, one screen. Left: h1 "Session analytics for small sites"
   (32 characters, 3 lines), lede 28 words, Open demo / See your trails,
   hard fact "One small script on your page. Nothing to sign up for to try
   it." Right: app-frame window, live: the visits list beside the open
   visit, fed by the same /api endpoints; honest empty state when there is
   no data. Float card: "Ridge walk, 8.4 km, 620 m up", dot breathing.
   Generative art full-bleed behind, lighter wash. Art controls as a slim
   foot strip: one line with the morning and Try another morning, plus a
   details disclosure holding the sliders. Hero entrance via GSAP.
3. Notes, "What Trailhead keeps note of", one screen. Section h2 first,
   then three notes in different shapes: wide walk list, mini-map card,
   plain card. Content unchanged.
4. Journey, Scrolltide trail stage, 380svh. Camera move and route drawing
   stay. Deepened: waypoint markers (north gate, first wooden bridge,
   second cairn, lunch rock, all real stops from the demo pages) that fill
   as the pin passes; a climbed readout 0 to 620 m tied to the drawn
   fraction; a cairn at the crest. Three steps unchanged.
5. Dashboard, "Your trails", surface band, iris-opens moment, two screens.
   Section h2 (was h1 in React), lede kept. Complete app redesign: fact
   strip, session rows as cards with a pine rule and a pin on the selected
   row, journey as a vertical timeline with clay dots on a pine line, click
   map in a bigger framed plate with its legend. All logic unchanged.
6. Close + footer, one footer.closing, footer-dark. close-word:
   letters-assemble statement "Start with the demo", lede, big Open demo
   button, the name Trailhead set across the wrap. Footer: company block,
   two honest link columns (Trails, Routes), legal row with brand and year
   only. No Privacy or Terms links: no such pages exist in the brief.

## Field-notes pages (complete redesign, content kept)

- demo.html: scene plate, h1 "The ridge walk", lede, facts as a four-up
  strip, route notes left and packing checklist right (real checkboxes,
  square pine boxes), link to the routes list, tracker note.
- trail.html: scene plate, h1 "Routes on the list", lede, three routes as
  a ruled list with distance figures on the right, back link, tracker note.
- about.html: rebuilt with the brand skill. What it is (wide), How it
  works (three numbered steps, the order is the content), Who it is for,
  then the close and the dark footer.

## Skills used, only these four

Taste Skill (deal, plan, moments, checkers, gate), Algorithmic Art (First
Light Lines, seed 20261202, kept), Meng To Three.js and GSAP (rising clay
sun in the trail stage; GSAP core re-added for the hero entrance and the
letters moment only, no ScrollTrigger), Scrolltide AI Studio (trail stage:
one scroll loop, camera move, route that draws itself, SELENE trajectory).

GSAP note: the Scrolltide round removed GSAP because ScrollTrigger was a
second scroll library. GSAP core returns for entrance and moment
choreography only. ScrollTrigger stays out: the single Scrolltide loop
owns scroll.

## Honest numbers

8.4 km, 620 m, about 3 hours, 5.1 km, 3.2 km, 90 minutes: all from the
demo and trail pages. 100 visits, 1000 steps, 5000 clicks: the truncation
limits in the dashboard code. The populated dashboard shots use sample
data served by the screenshot server only (shots.mjs SAMPLE=1); the live
state without MongoDB is the empty state, and the README says so.
