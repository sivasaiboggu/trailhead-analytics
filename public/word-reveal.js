// Splits a short headline into words and reveals them one by one the
// first time the headline is on screen. The headline is plain text
// until this runs, so it stays readable with no JavaScript, and under
// reduced motion it stays still.
document.documentElement.classList.add('js')

function splitWordReveal(element) {
  if (element.dataset.wordRevealReady === 'true') return
  const text = element.textContent || ''
  const parts = text.split(/(\s+)/)
  let wordIndex = 0
  element.textContent = ''
  element.setAttribute('aria-label', text.trim())
  parts.forEach(part => {
    if (!part.trim()) { element.appendChild(document.createTextNode(part)); return }
    const word = document.createElement('span')
    word.className = 'word-reveal__word'
    word.setAttribute('aria-hidden', 'true')
    word.style.setProperty('--word-index', wordIndex)
    word.textContent = part
    element.appendChild(word)
    wordIndex += 1
  })
  element.dataset.wordRevealReady = 'true'
  element.classList.add('is-ready')
}

function initWordReveals() {
  const elements = Array.from(document.querySelectorAll('[data-word-reveal]'))
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    elements.forEach(element => { splitWordReveal(element); element.classList.add('is-ready', 'is-visible') })
    return
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    })
  }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' })
  elements.forEach(element => { splitWordReveal(element); observer.observe(element) })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWordReveals)
} else {
  initWordReveals()
}

// The dashboard headline is rendered by React after this script runs,
// so the dashboard calls this again once its app has mounted. The split
// is guarded per element, so calling it twice is harmless.
window.initWordReveals = initWordReveals
