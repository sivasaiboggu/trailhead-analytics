// Mounts the ReactDrops Glass Slab Logo as the Trailhead wordmark.
// Plain entry around the vendored component: it renders into the
// #glass-wordmark div on the landing page, over the ridge photo.
// If the bundle never loads, the div keeps its plain wordmark.
import { createRoot } from 'react-dom/client'
import { GlassSlabLogo } from './glass-slab-logo'

// Ridge at first light, by Ricardo Gomez Angel on Unsplash.
// Same photo as the hero, so the glass sits on the same morning.
const PHOTO =
  'https://images.unsplash.com/photo-1497334426377-e0794ccee290?auto=format&fit=crop&w=1600&q=80'

// Terracotta ramp, light at the top of the stack, deep at the foot.
const TERRACOTTA = ['#E8A87C', '#D97B4A', '#C05A2E', '#A34A24', '#7E3416']

function mount() {
  const el = document.getElementById('glass-wordmark')
  if (!el || (el as unknown as { _glassMounted?: boolean })._glassMounted) return
  ;(el as unknown as { _glassMounted?: boolean })._glassMounted = true
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // The glass sits on the ridge photo only when the photo actually
  // loads. A failed backdrop image would leave the component's own
  // <img> showing a broken icon, so render without it instead and
  // the discs stand on the hero photo behind the mount.
  let done = false
  const render = (withPhoto: boolean) => {
    if (done) return
    done = true
    createRoot(el).render(
      <GlassSlabLogo
        logo="/wordmark.svg"
        backgroundImage={withPhoto ? PHOTO : undefined}
        backgroundColor="transparent"
        colors={TERRACOTTA}
        backgroundTint="#C05A2E"
        backgroundTintOpacity={0.12}
        intro={!reduced}
        style={{ height: '100%', width: '100%' }}
        aria-label="Trailhead"
      />,
    )
  }
  const probe = new Image()
  probe.onload = () => render(true)
  probe.onerror = () => render(false)
  setTimeout(() => render(false), 2500)
  probe.src = PHOTO
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
else mount()
