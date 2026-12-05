// Bundles the vendored ReactDrops Glass Slab Logo into public/glass/.
// The component is TypeScript React with a Web Worker, and this repo
// has no build step, so esbuild (a dev dependency) turns it into one
// plain module the landing page can load. Run: npm run build:glass
// The worker chunk lands beside the bundle; both stay same-origin.
import * as esbuild from 'esbuild'

await esbuild.build({
  entryPoints: ['components/glass-slab-logo/mount-entry.tsx'],
  bundle: true,
  format: 'esm',
  splitting: true,
  outdir: 'public/glass',
  minify: true,
  jsx: 'automatic',
  logLevel: 'info',
})
