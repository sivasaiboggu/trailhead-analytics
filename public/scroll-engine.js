// TrailScroll: one rAF loop for the page, ported from the Scrolltide
// engine pattern (SELENE, patterns/engine.md). Lenis advances first,
// then every scroll-driven part reads its own position and writes
// styles directly. Nothing goes through framework state while
// scrolling, and there is no second scroll library.
(function () {
  function clamp(v, min, max) {
    if (min === undefined) min = 0
    if (max === undefined) max = 1
    return Math.min(max, Math.max(min, v))
  }
  function lerp(a, b, t) { return a + (b - a) * t }
  // Where v sits between a and b, clamped to 0-1. The unit every
  // beat is written in.
  function range(v, a, b) { return clamp((v - a) / (b - a)) }
  function smoothstep(t) { return t * t * (3 - 2 * t) }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3) }

  // Scroll progress through a tall section whose child is sticky.
  // 0 when the section top meets the viewport top, 1 when the
  // sticky child is about to unpin.
  function pinProgress(el) {
    var rect = el.getBoundingClientRect()
    var vh = window.innerHeight
    return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect: rect, vh: vh }
  }

  var subscribers = new Set()
  var lenis = null
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function startScroll() {
    // Smoothing is the only change to how the page scrolls, and
    // reduced motion turns it off. The mapping still applies: the
    // visitor drives the page with the scrollbar.
    if (!reduced && typeof Lenis !== 'undefined') {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 })
    }
    var raf = 0
    var loop = function (time) {
      if (lenis) lenis.raf(time)
      subscribers.forEach(function (fn) { fn(time) })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return function () {
      cancelAnimationFrame(raf)
      if (lenis) lenis.destroy()
      lenis = null
    }
  }

  function onFrame(fn) {
    subscribers.add(fn)
    return function () { subscribers.delete(fn) }
  }

  // Run render(p) for one pinned section, only while it is on screen
  // and only when its progress actually moved. This guard is what
  // keeps a long page cheap.
  function drive(section, render) {
    var last = -1
    return onFrame(function () {
      var state = pinProgress(section)
      if (state.rect.bottom < 0 || state.rect.top > state.vh) return
      if (Math.abs(state.p - last) < 0.00005) return
      last = state.p
      render(state.p, state.rect, state.vh)
    })
  }

  // In-page links go through Lenis so they glide instead of jumping.
  function scrollToTarget(hashOrY) {
    var target = typeof hashOrY === 'number' ? hashOrY : document.querySelector(hashOrY)
    if (target == null) return
    if (lenis) lenis.scrollTo(target, { duration: 1.6 })
    else if (typeof target === 'number') window.scrollTo({ top: target })
    else target.scrollIntoView()
  }

  window.TrailScroll = {
    clamp: clamp, lerp: lerp, range: range, smoothstep: smoothstep,
    easeOutCubic: easeOutCubic, pinProgress: pinProgress,
    startScroll: startScroll, onFrame: onFrame, drive: drive,
    scrollToTarget: scrollToTarget,
    get reduced() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startScroll)
  } else {
    startScroll()
  }
})()
