// The hero app-frame: a live preview of your trails. It reads the
// same /api endpoints as the dashboard below, once, when the page
// loads. With no visits it keeps the honest empty lines already in
// the markup, and a failed fetch leaves them there too. It never
// writes a number it did not fetch.
(function () {
  var frame = document.getElementById('hero-frame')
  if (!frame) return
  var list = frame.querySelector('.app-frame__list')
  var open = frame.querySelector('.app-frame__open')
  var foot = frame.querySelector('.app-frame__foot')
  if (!list || !open) return

  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many) }
  function offset(ms) {
    var s = Math.max(0, Math.round(ms / 1000))
    if (s < 60) return s + 's'
    var m = Math.floor(s / 60)
    if (m < 60) return m + 'm ' + (s % 60) + 's'
    return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'
  }
  function when(e) { return new Date(e.timestamp) }

  fetch('/api/sessions')
    .then(function (r) { if (!r.ok) throw new Error('sessions failed'); return r.json() })
    .then(function (data) {
      var sessions = (data && data.sessions) || []
      if (!sessions.length) {
        if (foot) foot.textContent = 'No visits yet. Open the demo to record your first visit.'
        return
      }
      if (foot) {
        var steps = sessions.reduce(function (total, row) { return total + row.count }, 0)
        foot.textContent = plural(sessions.length, 'visit', 'visits') + ' · ' + plural(steps, 'step', 'steps') + ' on the board'
      }
      list.textContent = ''
      sessions.slice(0, 5).forEach(function (row, i) {
        var item = el('div', 'frame-row' + (i === 0 ? ' is-open' : ''))
        item.appendChild(el('strong', null, row._id.slice(0, 8)))
        item.appendChild(el('span', null, plural(row.count, 'step', 'steps') + ', ' + offset(new Date(row.last) - new Date(row.first))))
        list.appendChild(item)
      })
      return fetch('/api/sessions/' + encodeURIComponent(sessions[0]._id))
        .then(function (r) { if (!r.ok) throw new Error('journey failed'); return r.json() })
        .then(function (journey) {
          var events = (journey && journey.events) || []
          if (!events.length) return
          open.textContent = ''
          // Five lines only: the float card sits over the lower pane,
          // so a sixth line would hide behind it.
          events.slice(0, 5).forEach(function (e) {
            var line = el('div', 'frame-line')
            line.appendChild(el('strong', null, e.type === 'click' ? 'Click' : 'Page opened'))
            line.appendChild(el('span', null, e.url))
            line.appendChild(el('small', null, when(e).toLocaleTimeString() + ', +' + offset(when(e) - when(events[0]))))
            open.appendChild(line)
          })
        })
    })
    .catch(function () { /* the empty lines stay */ })
})()
