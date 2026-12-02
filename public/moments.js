// The page's two dealt moments (Taste Skill) and the hero entrance,
// driven by GSAP core only. Scroll stays with the single Scrolltide
// loop (scroll-engine.js): no second scroll library is loaded on
// this page. Every moment shows its finished state without script,
// under reduced motion, and on a phone.
(function () {
  document.documentElement.classList.add('js')
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var small = window.matchMedia('(max-width: 639px)').matches
  var hasGsap = typeof gsap !== 'undefined'

  // Hero entrance: the lead, the buttons, the fact, the frame and the
  // art strip rise once on load. The h1 keeps its own word reveal.
  var hero = document.querySelector('[data-enter]')
  if (hero && hasGsap && !reduced) {
    var targets = hero.querySelectorAll('.hero__lead, .hero-actions, .hero-fact, .hero__media, .art-strip')
    gsap.from(targets, {
      y: 24, autoAlpha: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08,
      // The inline styles are cleared when the entrance finishes, so
      // nothing can stick half faded if the animation is interrupted.
      onComplete: function () { gsap.set(targets, { clearProps: 'all' }) }
    })
  }

  // letters-assemble: the close statement is two to five words set
  // very large. Its letters start scattered, shifted and turned, and
  // fly into the line one after the other as the statement rises
  // through the screen, whole before it reaches the middle.
  var close = document.querySelector('[data-moment="letters-assemble"]')
  if (close && hasGsap && !reduced && !small && 'IntersectionObserver' in window) {
    var words = close.textContent.trim().split(/\s+/)
    close.textContent = ''
    var letters = []
    words.forEach(function (word, wi) {
      var wrap = document.createElement('span')
      wrap.className = 'letters-word'
      wrap.setAttribute('aria-hidden', 'false')
      word.split('').forEach(function (ch) {
        var s = document.createElement('span')
        s.className = 'letters-letter'
        s.textContent = ch
        wrap.appendChild(s)
        letters.push(s)
      })
      close.appendChild(wrap)
      if (wi < words.length - 1) close.appendChild(document.createTextNode(' '))
    })
    gsap.set(letters, {
      y: 60,
      x: function () { return (Math.random() - 0.5) * 60 },
      rotation: function () { return (Math.random() - 0.5) * 28 },
      opacity: 0
    })
    var played = false
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || played) return
        played = true
        io.disconnect()
        gsap.to(letters, {
          y: 0, x: 0, rotation: 0, opacity: 1,
          duration: 0.9, ease: 'power3.out', stagger: 0.04
        })
      })
    }, { threshold: 0.1, rootMargin: '0px 0px -20% 0px' })
    io.observe(close)
  }

  // iris-opens: the dashboard section sits on a new ground, edge to
  // edge. Inside it an inset panel in the old ground opens a disc in
  // the middle of what is visible, widening with a hairline pine ring
  // at its edge. Each heading, paragraph, button and picture stays
  // hidden until the disc holds all of it, then fades in whole.
  var board = document.querySelector('[data-moment="iris-opens"]')
  var panel = document.getElementById('board-panel')
  if (board && panel && !reduced && !small) {
    board.classList.add('iris-armed')
    var opened = false
    var openIris = function () {
      if (opened) return
      opened = true
      board.classList.add('iris-open')
    }
    if ('IntersectionObserver' in window) {
      var bio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return
          bio.disconnect()
          openIris()
        })
      }, { threshold: 0.15 })
      bio.observe(board)
    }
    // The disc opens even if the observer never fires.
    setTimeout(openIris, 2500)
  }
})()
