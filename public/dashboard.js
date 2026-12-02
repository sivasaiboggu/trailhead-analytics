const h = React.createElement
const { useState, useEffect, useRef, useCallback } = React

// Requests in flight across all dashboard views. The auto-refresh poller
// (M1) waits for this to reach zero before scheduling the next fetch, so a
// slow request is never cut off mid-flight.
let inFlight = 0
const settleWaiters = []
function trackFetch(promise) {
  inFlight++
  const done = () => {
    inFlight--
    if (inFlight === 0) settleWaiters.splice(0).forEach(f => f())
  }
  promise.then(done, done)
  return promise
}

// One hung request must not stall auto-refresh forever: every fetch gets
// a 10 second abort, and a timeout settles like any other failure, which
// clears inFlight and shows the error state.
const FETCH_TIMEOUT_MS = 10000

// Fetches one path for the current revision. A superseded request is
// aborted, and a stale response is ignored. Data is tagged with its path:
// when the path changes the old data is cleared, so an error never shows
// another session's journey under a last-good-data banner. result.loading
// tells the view a refresh is in progress; result.error keeps the old
// data beside the failure when it still belongs to the same path.
function useData(path, revision, hooks = {}) {
  const [result, set] = useState({})
  const latest = useRef(0)
  useEffect(() => {
    if (!path) return
    const seq = ++latest.current
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS)
    set(prev => prev.path === path ? { ...prev, loading: true, error: undefined } : { path, loading: true })
    hooks.onStart?.()
    trackFetch(fetch(path, { signal: ctrl.signal }).then(r => {
      if (!r.ok) throw Error('Request failed')
      return r.json()
    }).then(data => {
      if (seq !== latest.current) return
      set({ path, revision, data, loading: false })
      hooks.onSuccess?.()
    }).catch(e => {
      if (seq !== latest.current) return
      set(prev => ({ ...prev, path, revision, loading: false, error: e.message }))
      hooks.onError?.()
    }).finally(() => { clearTimeout(timer); hooks.onSettle?.() }))
    return () => { latest.current++; ctrl.abort(); clearTimeout(timer) }
  }, [path, revision])
  return result
}
// rows is the array to render, or null while it belongs to no path yet.
// note carries a truncation line when the response says results were cut.
function content(result, rows, empty, render, note) {
  if (result.error && !rows) return h('p', { role: 'alert' }, 'Could not load data. Use Refresh to try again.')
  if (!rows) return h('div', { className: 'skeleton', role: 'status', 'aria-label': 'Loading' },
    h('span', { className: 'sk-line' }), h('span', { className: 'sk-line mid' }), h('span', { className: 'sk-line short' }))
  return h(React.Fragment, null,
    result.loading ? h('p', null, 'Refreshing…') : null,
    result.error ? h('p', { role: 'alert' }, 'Refresh failed. Showing what loaded before.') : null,
    note ? h('p', null, note) : null,
    rows.length ? render(rows) : h('p', null, empty))
}
// Counts read as words, so "1 step" never comes out as "1 steps".
function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many) }
// A number that counts up to its value when its view first loads. Later
// updates set the value at once, so the 10 second auto-refresh never
// replays the count. Under reduced motion it shows the value at once.
// The count writes straight to the span instead of going through state,
// so the count does not re-render the view on every frame.
function CountUp({ value }) {
  const ref = useRef(null)
  const done = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (done.current) { el.textContent = String(value); return }
    done.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = String(value); return }
    let raf
    const start = performance.now()
    const tick = now => {
      const p = Math.min(1, (now - start) / 600)
      el.textContent = String(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return h('span', { ref }, '0')
}
function offset(ms) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return s + 's'
  const m = Math.floor(s / 60)
  if (m < 60) return m + 'm ' + (s % 60) + 's'
  return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'
}
// Journey rows show the event time the tracker sent; the sessions list shows
// the server receipt span. Both order by event time, then receipt time.
const when = e => new Date(e.timestamp)
function Sessions({ revision, onSuccess, onError, onStart, onSettle }) {
  const list = useData('/api/sessions', revision, { onSuccess, onError, onStart, onSettle })
  const [selected, select] = useState('')
  // The selection is pinned the first time data loads. A newer session
  // arriving during auto-refresh must not switch the journey out from
  // under the reader; only a click on another row changes it.
  useEffect(() => {
    if (!selected && list.data?.sessions?.length) select(list.data.sessions[0]._id)
  }, [list.data])
  const rows = list.data && list.path === '/api/sessions' ? list.data.sessions : null
  const id = selected || null
  const journeyPath = id && '/api/sessions/' + encodeURIComponent(id)
  const journey = useData(journeyPath, revision, { onStart, onSettle })
  const journeyRows = journey.data && journey.path === journeyPath ? journey.data.events : null
  // A pinned session can age out of the newest 100. Its journey then comes
  // back empty, which is not the same as a session with no events, so the
  // dashboard says so plainly instead of "Nothing happened on this visit."
  const agedOut = list.data && id && !list.data.sessions.some(r => r._id === id) && journeyRows !== null && journeyRows.length === 0
  const steps = rows ? rows.reduce((total, row) => total + row.count, 0) : 0
  return h(React.Fragment, null,
    rows && rows.length ? h('p', { className: 'summary' },
      h('span', null, h('strong', null, h(CountUp, { value: rows.length })), rows.length === 1 ? ' visit' : ' visits'),
      h('span', null, h('strong', null, h(CountUp, { value: steps })), steps === 1 ? ' step' : ' steps')) : null,
    h('div', { className: 'columns' },
    h('article', null, h('h2', null, 'Sessions'), content(list, rows, 'Open the demo to record your first visit.', rows => rows.map((row, i) =>
      h('button', { key: row._id, className: 'row row-in', style: { animationDelay: Math.min(i, 5) * 60 + 'ms' }, title: row._id, 'aria-pressed': row._id === id, onClick: () => select(row._id) },
        h('strong', null, row._id.slice(0, 8)), h('span', null, plural(row.count, 'step', 'steps') + ', ' + offset(new Date(row.last) - new Date(row.first)) + ', started ' + new Date(row.first).toLocaleTimeString()), h('small', null, row.firstUrl), h('small', null, 'Last seen ' + new Date(row.last).toLocaleString()))),
      list.data?.truncated ? 'Showing the first 100 visits.' : null)),
    h('article', { className: 'journey', key: id }, h('h2', null, 'How this visit went'), !id ? h('p', null, 'Pick a visit to see what happened.') :
      agedOut ? h('p', { role: 'alert' }, 'This visit slipped out of the newest 100. Pick another visit to see how it went.') :
      content(journey, journeyRows, 'Nothing happened on this visit.', rows => h('ol', null, rows.map((e, i) =>
        h('li', { key: e._id, className: 'item-in', style: { animationDelay: Math.min(i, 5) * 50 + 'ms' } }, h('strong', null, e.type === 'click' ? 'Click' : 'Page opened'), h('time', null, when(e).toLocaleString() + ', +' + offset(when(e) - when(rows[0]))), h('small', null, e.url),
          e.type === 'click' && h('small', null, 'Clicked at (' + e.x + ', ' + e.y + ')')))),
        journey.data?.truncated ? 'Showing the first 1000 steps.' : null))))
}
function Heatmap({ revision, onSuccess, onError, onStart, onSettle }) {
  const pages = useData('/api/pages', revision, { onSuccess, onError, onStart, onSettle })
  const [selected, select] = useState('')
  // The page is pinned the first time data loads, the same way the
  // session is pinned. If it later leaves the pages list, the first page
  // is shown instead, with a note saying so, so the select never blanks.
  useEffect(() => {
    if (!selected && pages.data?.length) select(pages.data[0])
  }, [pages.data])
  const urls = pages.data && pages.path === '/api/pages' ? pages.data : null
  const pageGone = selected && urls && !urls.includes(selected)
  const url = !pageGone && selected ? selected : urls?.[0]
  const clicksPath = url && '/api/clicks?url=' + encodeURIComponent(url)
  const clicks = useData(clicksPath, revision, { onStart, onSettle })
  const points = clicks.data && clicks.path === clicksPath ? clicks.data.clicks : null
  return h('article', null, h('h2', null, 'Click map'), content(pages, urls, 'Take a walk through the demo to add a page.', urls =>
    h('div', null,
      pageGone ? h('p', { role: 'alert' }, 'That page is no longer on the list. Showing the first page instead.') : null,
      h('label', null, 'Page ', h('select', { value: url, onChange: e => select(e.target.value) }, urls.map(u => h('option', { key: u }, u)))),
      content(clicks, points, 'Nobody has clicked on this page yet.', points => {
        const cells = {}
        for (const p of points) {
          const cell = Math.min(9, Math.floor(10 * p.x / p.width)) + ',' + Math.min(9, Math.floor(10 * p.y / p.height))
          cells[cell] = (cells[cell] || 0) + 1
        }
        const max = Math.max(...Object.values(cells))
        return h('div', null, h('p', { className: 'note' }, plural(points.length, 'click', 'clicks') + '. Each spot sits where it fell on the whole page. Darker spots got more clicks.'),
          h('div', { className: 'map', role: 'img', 'aria-label': 'Click positions from top left to bottom right' },
            h('svg', { className: 'trail', viewBox: '0 0 320 180', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
              h('path', { pathLength: '100', d: 'M28,152 C60,128 84,142 118,108 C152,74 196,92 232,58 C258,36 282,44 296,26' })),
            points.map((p, i) => {
            const cell = Math.min(9, Math.floor(10 * p.x / p.width)) + ',' + Math.min(9, Math.floor(10 * p.y / p.height))
            const strength = cells[cell] / max
            const style = { left: (100 * p.x / p.width) + '%', top: (100 * p.y / p.height) + '%', opacity: 0.35 + 0.65 * strength, width: (14 + 10 * strength) + 'px', height: (14 + 10 * strength) + 'px' }
            // The trail line draws first, then the dots land while it is
            // still drawing, so the map reads as one sequence, not two.
            if (points.length <= 100) { style.animationDelay = 150 + Math.min(i, 12) * 20 + 'ms' }
            return h('i', { key: i, className: points.length <= 100 ? 'dot-in' : undefined, style })
          })))
      }, clicks.data?.truncated ? 'Showing the first 5000 clicks.' : null))))
}
function App() {
  const [view, set] = useState('Sessions')
  const [revision, refresh] = useState(0)
  // The headline is rendered by React after word-reveal.js runs, so the
  // word reveal is started again once the app has mounted. The split is
  // guarded per element, so a second call changes nothing on the static
  // pages, which have no React mount.
  useEffect(() => {
    if (typeof window.initWordReveals === 'function') window.initWordReveals()
  }, [])
  const [updated, setUpdated] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [failed, setFailed] = useState(false)
  const [sweep, setSweep] = useState(0)
  const activeFetches = useRef(0)
  // "Updated" advances only when the active view's data loads (L2).
  const markUpdated = useCallback(() => { setUpdated(new Date().toLocaleTimeString()); setFailed(false) }, [])
  const markFailed = useCallback(() => setFailed(true), [])
  // The refreshing indicator is derived from fetch starts and settles,
  // not from a timer that re-renders the app four times a second.
  const markStart = useCallback(() => { activeFetches.current++; setRefreshing(true) }, [])
  const markSettle = useCallback(() => {
    activeFetches.current = Math.max(0, activeFetches.current - 1)
    if (activeFetches.current === 0) setRefreshing(false)
  }, [])
  useEffect(() => {
    let stopped = false
    let timer
    const tick = () => {
      if (stopped || document.hidden) return
      if (inFlight > 0) { timer = setTimeout(tick, 1000); return }
      refresh(v => v + 1)
      timer = setTimeout(tick, 10000)
    }
    timer = setTimeout(tick, 10000)
    // The poller pauses while the tab is hidden and resumes when it comes
    // back, so the dashboard only refreshes while it is visible.
    const onVisibility = () => {
      clearTimeout(timer)
      if (document.hidden) { activeFetches.current = 0; setRefreshing(false) }
      else if (!stopped) timer = setTimeout(tick, 10000)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => { stopped = true; clearTimeout(timer); document.removeEventListener('visibilitychange', onVisibility) }
  }, [])
  // The compass needle points at the view being read: north for
  // Sessions, east for Click map. While a fetch is in flight it
  // sweeps a quarter turn every 450ms, then eases back to the
  // bearing of the current view. The bearing lives on the header
  // element as a CSS variable, so the needle transition runs in
  // the stylesheet and stays still under reduced motion.
  useEffect(() => {
    if (!refreshing) return
    setSweep(view === 'Click map' ? 90 : 0)
    // Under reduced motion the needle points at the view and stays there;
    // the sweep is travel, so it stays off and the bearing still shows.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setSweep(s => (s + 90) % 360), 450)
    return () => clearInterval(t)
  }, [refreshing, view])
  useEffect(() => {
    const header = document.querySelector('header.site')
    if (header) header.style.setProperty('--bearing', (refreshing ? sweep : (view === 'Click map' ? 90 : 0)) + 'deg')
  }, [view, refreshing, sweep])
  const hooks = { onSuccess: markUpdated, onError: markFailed, onStart: markStart, onSettle: markSettle }
  return h(React.Fragment, null, h('h1', { 'data-word-reveal': true }, 'Your trails'),
    h('p', { className: 'lede' }, 'Who came by, what they did, and where they clicked.'),
    h('nav', null, ...['Sessions', 'Click map'].map(v => h('button', { key: v, 'aria-pressed': view === v, onClick: () => set(v) }, v)),
      h('button', { className: 'refresh', onClick: () => refresh(v => v + 1) }, 'Refresh'),
      updated && h('small', { className: 'status' }, 'Updated ' + updated),
      refreshing && h('small', { className: 'status' }, 'Refreshing…'),
      failed && !refreshing && h('small', { className: 'status' }, 'Refresh failed. Showing what loaded before.')),
    h('div', { className: 'view', key: view }, h(view === 'Sessions' ? Sessions : Heatmap, { revision, ...hooks })))
}
ReactDOM.createRoot(document.getElementById('app')).render(h(App))
