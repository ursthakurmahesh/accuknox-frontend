# Cloud Posture Dashboard

A small React app for triaging cloud misconfigurations across several accounts:
one table, five filters, a detail panel, and per-finding status you can change.

**About the brief:** AccuKnox's Front-End Trainee form said the technical problems
were attached, but no statement was attached to the shortlist email and the form
carried no link to one. Rather than guess at a brief, this is built against
AccuKnox's own product area, cloud security posture. If they send the real
statement, I will redo it against that.

## What it does

- **Summary tiles** for total, open, critical and resolved findings, computed from
  the full set so they never change while you filter.
- **Filters**: free-text search over title, resource, control id, account and
  service; severity, account, provider and status dropdowns; a clear button that
  tells you how many filters are active.
- **Sortable table** by severity, finding name or detection time, worst first by
  default.
- **Detail panel** on row click with the resource, the evidence line, the
  remediation steps, and status buttons for open / in review / resolved. Escape
  closes it, Enter or Space opens a row from the keyboard.
- **States that exist on purpose**: a loading skeleton, an empty state when the
  filters match nothing, and a "n of 24 findings" count that follows the filters.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # 20 tests
npm run build     # static bundle in dist/
```

## How it is put together

```
src/App.jsx             the screen: state, filters, table, panel
src/lib/query.js        pure filter, sort and summary helpers
src/data/findings.js    24 fixture findings across three accounts
src/lib/query.test.js   14 tests over the helpers
src/test/App.test.jsx   6 tests over the rendered screen
```

The filter, sort and count logic lives in `src/lib/query.js` as pure functions, so
the tests cover the interesting cases (combined filters, whitespace, empty input,
sort stability, no mutation of the source array) without mounting React. The
component tests then check the wiring a person actually touches: typing in search,
clearing filters, opening a row, changing a status, Escape, and the empty state.

Triage state is a reducer keyed by finding id, persisted to `localStorage` so a
refresh does not lose it. There is no backend in this build; the loading tick is a
timer standing in for the API call, and the detail panel says so in one line
rather than pretending.

## Decisions worth explaining

**Status is local, and the UI admits it.** A dashboard that looks like it saves to
a server and does not is worse than one that says it is a prototype.

**Summary tiles ignore the filters.** They answer "how bad is the estate", not
"how bad is what I am looking at". The count line under the filters answers the
second question.

**Severity ordering is explicit.** `SEVERITY_ORDER` drives both the badge colour
and the sort rank, so a new severity cannot silently sort to the bottom of the
list.

## What I would change next

- Move the fixture to a typed API client with pagination and server-side filters;
  the table already takes its rows from one array, so the seam is small.
- Add bulk actions (select several findings, suppress or assign) and an undo for
  status changes.
- Make the detail panel a real drawer with focus trapping and a route (`/finding/F-003`)
  so a finding can be linked in a ticket.
- Chart open findings by account over time; that is the view an owner asks for on
  the second day, not the first.
