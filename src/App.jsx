import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { findings as seedFindings, accounts, providers } from './data/findings.js'
import {
  applyFilters,
  activeFilterCount,
  EMPTY_FILTERS,
  SEVERITY_ORDER,
  sortFindings,
  summarize,
} from './lib/query.js'

const STORAGE_KEY = 'cloud-posture-dashboard/statuses/v1'
const STATUSES = ['open', 'in_review', 'resolved']

function loadSavedStatuses() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'hydrate':
      return action.statuses
    case 'set-status':
      return { ...state, [action.id]: action.status }
    case 'reset':
      return {}
    default:
      return state
  }
}

const severityLabel = (value) => value.charAt(0).toUpperCase() + value.slice(1)

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sort, setSort] = useState({ key: 'severity', direction: 'asc' })
  const [selectedId, setSelectedId] = useState(null)
  const [statuses, dispatch] = useReducer(reducer, {})

  // Stand-in for the API call: one tick of loading so the skeleton is real.
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    dispatch({ type: 'hydrate', statuses: loadSavedStatuses() })
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses))
    } catch {
      // A blocked storage write must never break triage.
    }
  }, [statuses])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedId(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const all = useMemo(
    () => seedFindings.map((finding) => ({ ...finding, status: statuses[finding.id] ?? finding.status })),
    [statuses],
  )

  const summary = useMemo(() => summarize(all), [all])
  const visible = useMemo(
    () => sortFindings(applyFilters(all, filters), sort.key, sort.direction),
    [all, filters, sort],
  )

  const selected = all.find((finding) => finding.id === selectedId) ?? null
  const narrowing = activeFilterCount(filters)

  const setFilter = useCallback((key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }, [])

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    )
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <h1>Cloud Posture Dashboard</h1>
          <p className="subtitle">
            Misconfigurations across {accounts.length} cloud accounts, newest first. Click a finding to
            triage it.
          </p>
        </div>
        <div className="tiles" aria-label="Summary">
          <Tile label="Total" value={summary.total} />
          <Tile label="Open" value={summary.open} tone="warn" />
          <Tile label="Critical" value={summary.bySeverity.critical} tone="critical" />
          <Tile label="Resolved" value={summary.resolved} tone="good" />
        </div>
      </header>

      <section className="filters" aria-label="Filters">
        <label className="field search">
          <span>Search</span>
          <input
            type="search"
            placeholder="resource, control id, account"
            value={filters.search}
            onChange={(event) => setFilter('search', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Severity</span>
          <select value={filters.severity} onChange={(event) => setFilter('severity', event.target.value)}>
            <option value="all">All severities</option>
            {SEVERITY_ORDER.map((severity) => (
              <option key={severity} value={severity}>
                {severityLabel(severity)}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Account</span>
          <select value={filters.account} onChange={(event) => setFilter('account', event.target.value)}>
            <option value="all">All accounts</option>
            {accounts.map((account) => (
              <option key={account} value={account}>
                {account}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Provider</span>
          <select value={filters.provider} onChange={(event) => setFilter('provider', event.target.value)}>
            <option value="all">All providers</option>
            {providers.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Status</span>
          <select value={filters.status} onChange={(event) => setFilter('status', event.target.value)}>
            <option value="all">Any status</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.replace('_', ' ')}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="clear"
          onClick={() => setFilters(EMPTY_FILTERS)}
          disabled={narrowing === 0}
        >
          Clear{narrowing ? ` (${narrowing})` : ''}
        </button>
      </section>

      <p className="count" role="status">
        {loading
          ? 'Loading findings'
          : `${visible.length} of ${all.length} findings${narrowing ? ' match the current filters' : ''}`}
      </p>

      <main className={selected ? 'layout with-panel' : 'layout'}>
        <div className="table-wrap">
          {loading ? (
            <div className="skeleton" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="skeleton-row" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="empty">
              <h2>No findings match</h2>
              <p>Loosen a filter or clear the search to see the full list again.</p>
              <button type="button" onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear filters
              </button>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th scope="col">
                    <button type="button" onClick={() => toggleSort('severity')}>
                      Severity {sort.key === 'severity' ? (sort.direction === 'asc' ? '\u2191' : '\u2193') : ''}
                    </button>
                  </th>
                  <th scope="col">
                    <button type="button" onClick={() => toggleSort('title')}>
                      Finding {sort.key === 'title' ? (sort.direction === 'asc' ? '\u2191' : '\u2193') : ''}
                    </button>
                  </th>
                  <th scope="col">Resource</th>
                  <th scope="col" className="col-account">Account</th>
                  <th scope="col" className="col-detected">
                    <button type="button" onClick={() => toggleSort('detectedAt')}>
                      Detected {sort.key === 'detectedAt' ? (sort.direction === 'asc' ? '\u2191' : '\u2193') : ''}
                    </button>
                  </th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((finding) => (
                  <tr
                    key={finding.id}
                    className={finding.id === selectedId ? 'selected' : undefined}
                    onClick={() => setSelectedId(finding.id)}
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedId(finding.id)
                      }
                    }}
                    aria-selected={finding.id === selectedId}
                  >
                    <td>
                      <span className={`badge ${finding.severity}`}>{finding.severity}</span>
                    </td>
                    <td>
                      <span className="title">{finding.title}</span>
                      <span className="control">{finding.control}</span>
                    </td>
                    <td className="mono">{finding.resource}</td>
                    <td className="col-account">{finding.account}</td>
                    <td className="nowrap col-detected">{formatDate(finding.detectedAt)}</td>
                    <td>
                      <span className={`status ${finding.status}`}>{finding.status.replace('_', ' ')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {selected && (
          <aside className="panel" aria-label={`Details for ${selected.id}`}>
            <div className="panel-head">
              <span className={`badge ${selected.severity}`}>{selected.severity}</span>
              <button type="button" className="close" onClick={() => setSelectedId(null)} aria-label="Close details">
                Close
              </button>
            </div>
            <h2>{selected.title}</h2>
            <p className="panel-id">
              {selected.id} &middot; {selected.control} &middot; {selected.provider} {selected.service}
            </p>

            <dl>
              <dt>Resource</dt>
              <dd className="mono">{selected.resource}</dd>
              <dt>Account</dt>
              <dd>{selected.account}</dd>
              <dt>Detected</dt>
              <dd>{formatDate(selected.detectedAt)}</dd>
              <dt>Evidence</dt>
              <dd>{selected.evidence}</dd>
            </dl>

            <h3>Remediation</h3>
            <p>{selected.remediation}</p>

            <h3>Status</h3>
            <div className="status-actions">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={selected.status === status ? 'active' : undefined}
                  onClick={() => dispatch({ type: 'set-status', id: selected.id, status })}
                >
                  {status.replace('_', ' ')}
                </button>
              ))}
            </div>
            <p className="hint">Status changes stay in this browser; there is no backend in this build.</p>
          </aside>
        )}
      </main>

      <footer className="footer">
        <span>Fixture data, 24 findings, three accounts.</span>
        <button type="button" onClick={() => dispatch({ type: 'reset' })}>
          Reset local triage
        </button>
      </footer>
    </div>
  )
}

function Tile({ label, value, tone }) {
  return (
    <div className={tone ? `tile ${tone}` : 'tile'}>
      <span className="tile-value">{value}</span>
      <span className="tile-label">{label}</span>
    </div>
  )
}
