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
    result.error ? h('p', { role: 'alert' }, 'Refresh failed. Showing the last good data.') : null,
    note ? h('p', null, note) : null,
    rows.length ? render(rows) : h('p', null, empty))
}
// Counts read as words, so "1 event" never comes out as "1 events".
function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many) }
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
  // dashboard says so plainly instead of "No events in this session."
  const agedOut = list.data && id && !list.data.sessions.some(r => r._id === id) && journeyRows !== null && journeyRows.length === 0
  return h('div', { className: 'columns' },
    h('article', null, h('h2', null, 'Sessions'), content(list, rows, 'Open the demo to record your first session.', rows => rows.map(row =>
      h('button', { key: row._id, className: 'row', title: row._id, 'aria-pressed': row._id === id, onClick: () => select(row._id) },
        h('strong', null, row._id.slice(0, 8)), h('span', null, plural(row.count, 'event', 'events') + ', ' + offset(new Date(row.last) - new Date(row.first)) + ', started ' + new Date(row.first).toLocaleTimeString()), h('small', null, row.firstUrl), h('small', null, 'Last seen ' + new Date(row.last).toLocaleString()))),
      list.data?.truncated ? 'Showing the first 100 sessions.' : null)),
    h('article', { className: 'journey', key: id }, h('h2', null, 'User journey'), !id ? h('p', null, 'Select a session to see its events.') :
      agedOut ? h('p', { role: 'alert' }, 'This session left the newest 100 sessions. Pick another session to see its journey.') :
      content(journey, journeyRows, 'No events in this session.', rows => h('ol', null, rows.map(e =>
        h('li', { key: e._id }, h('strong', null, e.type === 'click' ? 'Click' : 'Page view'), h('time', null, when(e).toLocaleString() + ', +' + offset(when(e) - when(rows[0]))), h('small', null, e.url),
          e.type === 'click' && h('small', null, 'Position (' + e.x + ', ' + e.y + ')')))),
        journey.data?.truncated ? 'Showing the first 1000 events.' : null)))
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
  return h('article', null, h('h2', null, 'Click map'), content(pages, urls, 'Visit the demo to add a page.', urls =>
    h('div', null,
      pageGone ? h('p', { role: 'alert' }, 'The page you had open is no longer listed. Showing the first page instead.') : null,
      h('label', null, 'Page URL ', h('select', { value: url, onChange: e => select(e.target.value) }, urls.map(u => h('option', { key: u }, u)))),
      content(clicks, points, 'This page has no recorded clicks.', points => {
        const cells = {}
        for (const p of points) {
          const cell = Math.min(9, Math.floor(10 * p.x / p.width)) + ',' + Math.min(9, Math.floor(10 * p.y / p.height))
          cells[cell] = (cells[cell] || 0) + 1
        }
        const max = Math.max(...Object.values(cells))
        return h('div', null, h('p', null, plural(points.length, 'click', 'clicks') + '. Positions relative to the full document'),
          h('p', null, 'Darker = more clicks in that spot'),
          h('div', { className: 'map', role: 'img', 'aria-label': 'Click positions from top left to bottom right' },
            h('svg', { className: 'contours', viewBox: '0 0 320 180', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
              h('path', { d: 'M30,90 C60,30 140,18 190,40 C240,62 290,40 305,85 C280,140 190,165 130,150 C80,138 10,140 30,90 Z' }),
              h('path', { d: 'M70,90 C90,55 145,48 180,62 C215,76 255,60 268,88 C250,120 190,132 145,122 C105,114 55,120 70,90 Z' }),
              h('path', { d: 'M110,90 C122,72 152,68 172,76 C192,84 218,76 228,90 C214,108 178,112 152,106 C130,101 100,106 110,90 Z' })),
            points.map((p, i) => {
            const cell = Math.min(9, Math.floor(10 * p.x / p.width)) + ',' + Math.min(9, Math.floor(10 * p.y / p.height))
            const strength = cells[cell] / max
            return h('i', { key: i, style: { left: (100 * p.x / p.width) + '%', top: (100 * p.y / p.height) + '%', opacity: 0.35 + 0.65 * strength, width: (14 + 10 * strength) + 'px', height: (14 + 10 * strength) + 'px' } })
          })))
      }, clicks.data?.truncated ? 'Showing the first 5000 clicks.' : null))))
}
function App() {
  const [view, set] = useState('Sessions')
  const [revision, refresh] = useState(0)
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
    const t = setInterval(() => setSweep(s => (s + 90) % 360), 450)
    return () => clearInterval(t)
  }, [refreshing, view])
  useEffect(() => {
    const header = document.querySelector('header.site')
    if (header) header.style.setProperty('--bearing', (refreshing ? sweep : (view === 'Click map' ? 90 : 0)) + 'deg')
  }, [view, refreshing, sweep])
  const hooks = { onSuccess: markUpdated, onError: markFailed, onStart: markStart, onSettle: markSettle }
  return h(React.Fragment, null, h('h1', null, 'Visitor activity'),
    h('nav', null, ...['Sessions', 'Click map'].map(v => h('button', { key: v, 'aria-pressed': view === v, onClick: () => set(v) }, v)),
      h('button', { className: 'refresh', onClick: () => refresh(v => v + 1) }, 'Refresh'),
      updated && h('small', { className: 'status' }, 'Updated ' + updated),
      refreshing && h('small', { className: 'status' }, 'Refreshing…'),
      failed && !refreshing && h('small', { className: 'status' }, 'Refresh failed. Showing the last good data')),
    h('div', { className: 'view', key: view }, h(view === 'Sessions' ? Sessions : Heatmap, { revision, ...hooks })))
}
ReactDOM.createRoot(document.getElementById('app')).render(h(App))
