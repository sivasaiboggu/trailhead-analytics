# Wave 10: trail poster, glass wordmark, halftone print

Wave 9 direction, kept: trail poster. Terracotta `#C05A2E`,
Archivo bold, 0px sharp corners, brisk movement, real ridge photo
full-bleed, poster type over it. Wave 10 adds the two mapped tools
as signature layers on that direction. It does not redesign from
scratch: every feature and all content stay, the tracker, session
timeline and click map keep working.

## What changed

- `public/index.html`: poster hero (full-bleed ridge photo, glass
  wordmark, headline, lede, two actions, one fact), halftone band,
  new live preview section holding the app-frame and the morning
  lines band with its controls, honest FAQ (five questions, plain
  answers, no invented claims), photo credit in the footer legal
  line.
- `public/style.css`: Archivo variable font embedded (one woff2,
  weight 100 to 900, replacing Spectral), terracotta accent,
  0px radii, snappier easing `cubic-bezier(.16,1,.3,1)`, word
  reveal 300ms with a 40ms stagger. The board stays quiet: pine
  rule, steady numbers, no decoration.
- `public/about.html`: rebuilt with the updated brand skill (step
  6 test): real ridge photo plate with a halftone band under it,
  same What/Who/How content, photo credit in the footer.
- `public/halftone.js`: Halftone print bands. Tries the
  shaders.com Halftone component (WebGPU) over the ridge photo;
  a CSS dot pattern sits under every band and shows whenever
  WebGPU or the photo is unavailable.
- `components/glass-slab-logo/`: vendored ReactDrops Glass Slab
  Logo source (registry `glass-slab-logo.json`, license headers
  intact), plus `mount-entry.tsx` which renders it into
  `#glass-wordmark`. Built with `npm run build:glass` (esbuild)
  into `public/glass/`. The mount preloads the photo and passes
  `backgroundColor="transparent"`, so the discs sit on the hero
  photo and never on a white slab or a broken image icon.
- `public/wordmark.svg`: TRAILHEAD in Archivo 900 with the font
  embedded, ink on transparent.
- `server.js`: serves the `shaders` package under
  `/vendor/shaders` for the Halftone import.
- `wave10.test.js`: 7 new tests. `wave8.test.js`: only the hero
  test changed, from split hero to poster hero.

## The two tools, honestly

- Glass Slab Logo: USED. React is already wired into the served
  pages (the dashboard renders with UMD React), so the condition
  held. There is no npm package for the component: it installs
  through the shadcn registry (`npx shadcn@latest add
  https://reactdrops.dev/r/glass-slab-logo.json`), so the registry
  source was vendored and bundled with esbuild instead. The discs
  render in headless Chrome (WebGL2, verified in screenshots).
- Halftone: WebGPU INITIALISES but its pixels cannot be verified
  in this VM's headless screenshots. `navigator.gpu` exists,
  `createShader` resolves with no errors for both the plain photo
  and the Halftone stack, but even the plain photo through WebGPU
  screenshots blank, while WebGL canvases capture fine: the
  headless SwiftShader path does not composite WebGPU pixels into
  screenshots. Two findings along the way: the plain `shaders/js`
  entry references `process` and cannot load as a browser module,
  so `halftone.js` imports the `shaders/js/bundle.js` CDN entry
  instead. What shows in this environment is the CSS fallback
  (terracotta dots over the photo), verified in every screenshot.
  In a real browser the WebGPU layer tries first and only covers
  the CSS dots when it is live.

## Photo

Ridge at first light: "Sunrise Silhouette Over Mountain Ridges"
by Ricardo Gomez Angel on Unsplash, 13 June 2017.
`https://images.unsplash.com/photo-1497334426377-e0794ccee290?auto=format&fit=crop&w=2400&q=80`,
curl-verified HTTP 200, image/jpeg. Remote URL in the page, so the
repo stays text-only. `public/share.jpg` is a local copy for the
og:image, gitignored, never committed. Headless Chrome on this VM
cannot reach external HTTPS, so the photo is blocked in the audit
screenshots and the terracotta fallback ground is what was checked.
The live photo still needs a look in a real browser.

## Verification

- Tests: 25 passing, 0 failing (18 baseline, 7 new).
- Shots: 16 captures (landing, demo, trail, about at 1440/768/390,
  plus scroll stops at the preview, the trail stage and the FAQ).
  0px overflow at 390, 768 and 1440. Zero console errors.
  Archivo resolves (`document.fonts.check` true). Glass canvas,
  hero art canvas and the Three.js sun all present on the landing.
  Halftone bands report `css` in this environment, as expected.
- Copy lint: no em-dashes outside the test regexes that check for
  them, no placeholder or cliche copy. Secret scan: 0 hits.
- No MongoDB on this VM (no Docker, no mongod), so the dashboard
  and the live preview show their honest empty states in the audit
  server, same as wave 8. The real server path is unchanged and
  covered by the unit tests.

## Needs Siva

- Look at the live photo and the WebGPU halftone layer in a real
  browser (both are blocked or unverifiable in headless Chrome
  here).
- Push this commit to GitHub when ready (local commit only here).
