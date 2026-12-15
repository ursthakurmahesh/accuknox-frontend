import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App.jsx'
import { findings } from '../data/findings.js'

const firstCritical = findings.find((f) => f.severity === 'critical')

beforeEach(() => {
  window.localStorage.clear()
})

describe('App', () => {
  it('shows the summary tiles after loading', async () => {
    render(<App />)
    expect(screen.getByText('Loading findings')).toBeInTheDocument()
    expect(await screen.findByText(`24 of 24 findings`, { exact: false })).toBeInTheDocument()
    const tiles = screen.getByLabelText('Summary')
    expect(within(tiles).getByText('Total')).toBeInTheDocument()
    expect(within(tiles).getByText(String(findings.length))).toBeInTheDocument()
  })

  it('filters the table down with the search box and can clear it', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('24 of 24 findings', { exact: false })

    await user.type(screen.getByLabelText('Search'), 'CSPM-S3-001')
    expect(screen.getByText('1 of 24 findings', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('S3 bucket allows anonymous read')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear/i }))
    expect(screen.getByText('24 of 24 findings', { exact: false })).toBeInTheDocument()
  })

  it('opens the detail panel for a row and changes its status', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('24 of 24 findings', { exact: false })

    await user.click(screen.getByText(firstCritical.title))

    const panel = screen.getByLabelText(`Details for ${firstCritical.id}`)
    expect(within(panel).getByText(firstCritical.remediation)).toBeInTheDocument()
    expect(within(panel).getByText(firstCritical.evidence)).toBeInTheDocument()

    await user.click(within(panel).getByRole('button', { name: 'resolved' }))
    expect(within(panel).getByRole('button', { name: 'resolved' })).toHaveClass('active')
    expect(window.localStorage.getItem('cloud-posture-dashboard/statuses/v1')).toContain(firstCritical.id)
  })

  it('closes the panel on Escape', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('24 of 24 findings', { exact: false })
    await user.click(screen.getByText(firstCritical.title))
    expect(screen.getByLabelText(`Details for ${firstCritical.id}`)).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByLabelText(`Details for ${firstCritical.id}`)).not.toBeInTheDocument()
  })

  it('shows an empty state when filters match nothing', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('24 of 24 findings', { exact: false })
    await user.type(screen.getByLabelText('Search'), 'zzzz-not-a-finding')
    expect(screen.getByText('No findings match')).toBeInTheDocument()
  })

  it('sorts by severity when the header button is used', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('24 of 24 findings', { exact: false })
    const table = screen.getByRole('table')
    const before = within(table).getAllByRole('row')[1].textContent
    await user.click(screen.getByRole('button', { name: /^Severity/ }))
    const after = within(screen.getByRole('table')).getAllByRole('row')[1].textContent
    expect(after).not.toEqual(before)
    expect(after.toLowerCase()).toContain('low')
  })
})
