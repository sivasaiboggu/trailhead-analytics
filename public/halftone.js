// Halftone print bands for the trail poster.
//
// Tries the shaders.com Halftone component (npm `shaders`, MIT,
// WebGPU) over the ridge photo. If WebGPU is missing, or the photo
// does not load, the canvas stays hidden and the CSS dot pattern
// underneath the canvas shows instead, so the band always reads as
// printed dots. A failed WebGPU attempt is not an error: the band
// records which version is showing in data-halftone.
const PHOTO =
  'https://images.unsplash.com/photo-1497334426377-e0794ccee290?auto=format&fit=crop&w=1600&q=80'

function loadPhoto(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => reject(new Error('photo failed to load'))
    img.src = url
  })
}

async function initBand(canvas) {
  if (!navigator.gpu) return false
  await loadPhoto(PHOTO)
  const { createShader } = await import('/vendor/shaders/js/bundle.js')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
  canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
  await createShader(
    canvas,
    {
      components: [
        { type: 'ImageTexture', props: { url: PHOTO, objectFit: 'cover' } },
        {
          type: 'Halftone',
          props: {
            style: 'classic',
            frequency: 90,
            angle: 45,
            blackColor: '#C05A2E',
            cyanColor: '#C05A2E',
            magentaColor: '#8A3B1A',
            yellowColor: '#E8A87C',
            paperColor: '#F7F4EC',
          },
        },
      ],
    },
    { disableTelemetry: true },
  )
  return true
}

async function init() {
  const bands = [...document.querySelectorAll('canvas[data-halftone]')]
  for (const canvas of bands) {
    try {
      const live = await initBand(canvas)
      canvas.dataset.halftone = live ? 'webgpu' : 'css'
      if (live) canvas.classList.add('is-live')
    } catch {
      canvas.dataset.halftone = 'css'
      canvas.classList.remove('is-live')
    }
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
else init()
