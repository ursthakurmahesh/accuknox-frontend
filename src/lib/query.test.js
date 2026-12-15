import { describe, expect, it } from 'vitest'
import { findings } from '../data/findings.js'
import {
  activeFilterCount,
  applyFilters,
  EMPTY_FILTERS,
  matchesFilters,
  sortFindings,
  summarize,
} from './query.js'

describe('matchesFilters', () => {
  it('keeps everything with the empty filter set', () => {
    expect(findings.filter((f) => matchesFilters(f, EMPTY_FILTERS))).toHaveLength(findings.length)
  })

  it('filters by severity', () => {
    const critical = applyFilters(findings, { ...EMPTY_FILTERS, severity: 'critical' })
    expect(critical.length).toBeGreaterThan(0)
    expect(critical.every((f) => f.severity === 'critical')).toBe(true)
  })

  it('filters by account and provider together', () => {
    const rows = applyFilters(findings, { ...EMPTY_FILTERS, account: 'corp-azure', provider: 'Azure' })
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((f) => f.account === 'corp-azure' && f.provider === 'Azure')).toBe(true)
  })

  it('searches resource, control id and title, case-insensitively', () => {
    expect(applyFilters(findings, { ...EMPTY_FILTERS, search: 'CSPM-S3-001' })).toHaveLength(1)
    expect(applyFilters(findings, { ...EMPTY_FILTERS, search: 'arn:aws:s3' }).length).toBeGreaterThan(1)
    expect(applyFilters(findings, { ...EMPTY_FILTERS, search: 'MFA' }).length).toBeGreaterThan(0)
  })

  it('ignores surrounding whitespace in the search term', () => {
    expect(applyFilters(findings, { ...EMPTY_FILTERS, search: '   mfa  ' }).length).toBe(
      applyFilters(findings, { ...EMPTY_FILTERS, search: 'mfa' }).length,
    )
  })

  it('returns nothing when the filters cannot be satisfied at once', () => {
    const rows = applyFilters(findings, { ...EMPTY_FILTERS, account: 'prod-aws', provider: 'Azure' })
    expect(rows).toEqual([])
  })
})

describe('summarize', () => {
  it('counts totals, open work and severities', () => {
    const summary = summarize(findings)
    expect(summary.total).toBe(findings.length)
    expect(summary.open + summary.resolved).toBe(findings.length)
    expect(summary.bySeverity.critical).toBe(findings.filter((f) => f.severity === 'critical').length)
  })

  it('treats in_review as still open', () => {
    const rows = [
      { severity: 'high', status: 'in_review' },
      { severity: 'low', status: 'resolved' },
    ]
    expect(summarize(rows).open).toBe(1)
  })

  it('is stable on an empty list', () => {
    expect(summarize([])).toEqual({
      total: 0,
      open: 0,
      resolved: 0,
      bySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
    })
  })
})

describe('sortFindings', () => {
  it('orders by severity rank, worst first', () => {
    const sorted = sortFindings(findings, 'severity', 'asc')
    expect(sorted[0].severity).toBe('critical')
    expect(sorted.at(-1).severity).toBe('low')
  })

  it('reverses on desc', () => {
    const sorted = sortFindings(findings, 'severity', 'desc')
    expect(sorted[0].severity).toBe('low')
  })

  it('sorts by detection time', () => {
    const sorted = sortFindings(findings, 'detectedAt', 'asc')
    const times = sorted.map((f) => new Date(f.detectedAt).getTime())
    expect([...times].sort((a, b) => a - b)).toEqual(times)
  })

  it('does not mutate the input array', () => {
    const copy = [...findings]
    sortFindings(findings, 'title', 'desc')
    expect(findings).toEqual(copy)
  })
})

describe('activeFilterCount', () => {
  it('counts only filters that differ from the default', () => {
    expect(activeFilterCount(EMPTY_FILTERS)).toBe(0)
    expect(activeFilterCount({ ...EMPTY_FILTERS, severity: 'high', search: 's3' })).toBe(2)
  })
})
