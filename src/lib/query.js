// Pure query helpers. Kept out of the components so they can be tested without
// rendering anything.

export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low']

const rank = (severity) => {
  const index = SEVERITY_ORDER.indexOf(severity)
  return index === -1 ? SEVERITY_ORDER.length : index
}

export const EMPTY_FILTERS = {
  search: '',
  severity: 'all',
  account: 'all',
  provider: 'all',
  status: 'all',
}

/** Does one finding survive the current filter set? */
export function matchesFilters(finding, filters) {
  const { search = '', severity = 'all', account = 'all', provider = 'all', status = 'all' } = filters

  if (severity !== 'all' && finding.severity !== severity) return false
  if (account !== 'all' && finding.account !== account) return false
  if (provider !== 'all' && finding.provider !== provider) return false
  if (status !== 'all' && finding.status !== status) return false

  const term = search.trim().toLowerCase()
  if (!term) return true

  // Search across the fields a security engineer would type: resource name,
  // account, control id, and the plain-English title.
  return [finding.title, finding.resource, finding.account, finding.control, finding.service]
    .join(' ')
    .toLowerCase()
    .includes(term)
}

export function applyFilters(findings, filters) {
  return findings.filter((finding) => matchesFilters(finding, filters))
}

/** Counters for the summary tiles. Always computed from the unfiltered set. */
export function summarize(findings) {
  const bySeverity = Object.fromEntries(SEVERITY_ORDER.map((s) => [s, 0]))
  let open = 0

  for (const finding of findings) {
    if (bySeverity[finding.severity] !== undefined) bySeverity[finding.severity] += 1
    if (finding.status !== 'resolved') open += 1
  }

  return { total: findings.length, open, resolved: findings.length - open, bySeverity }
}

export function sortFindings(findings, key = 'severity', direction = 'asc') {
  const sorted = [...findings].sort((a, b) => {
    if (key === 'severity') {
      const diff = rank(a.severity) - rank(b.severity)
      return diff !== 0 ? diff : a.title.localeCompare(b.title)
    }
    if (key === 'detectedAt') return new Date(a.detectedAt) - new Date(b.detectedAt)
    return String(a[key] ?? '').localeCompare(String(b[key] ?? ''))
  })
  return direction === 'desc' ? sorted.reverse() : sorted
}

/** Which filters are narrowing the list right now, for the "clear" affordance. */
export function activeFilterCount(filters) {
  return Object.entries(EMPTY_FILTERS).filter(([key, empty]) => filters[key] !== empty).length
}
