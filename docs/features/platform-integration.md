---
title: Platform Integration
slug: platform-integration
category: core
tags: [platform, api, tickets, refinement, integration]
related:
  - issue-panel
  - webhook-handler
  - refinement-flow
---

## What

The Forge app communicates with ralph-platform to display ticket status in Jira and notify the platform when tickets change status.

## Why

The Forge app is a thin UI layer in Jira. All data (tickets, refinements, track status) lives in ralph-platform. The integration keeps Jira always showing current ralph state.

## How

### Data flow: platform → Jira (display)
```
Encore backend (ticketing service)
  │ stores: tickets, refinements, provider configs
  │
  ▼
Forge resolver (getPanelData)
  │ calls: GET /tickets, GET /tickets/:id/refinements
  │
  ▼
Issue panel UI
  │ displays: confidence, refinement history, track status
```

### Event flow: Jira → platform (notification)
```
PO moves ticket to new column
  │
  ▼
Forge trigger (onIssueUpdated)
  │ detects: status change in changelog
  │
  ▼
POST /sync/tickets on ralph-platform
  │ notifies: runner of status change
  │
  ▼
Runner processes ticket (refinement / ralph trigger)
```

### No direct CLI interaction
The Forge app never calls the ralph CLI. It only talks to the Encore backend API. The runner handles all CLI execution.

## Cross-repo dependencies

```
ralph-jira (Forge app)
  │
  ├── reads from: ralph-platform Encore API (tickets, refinements)
  ├── notifies: ralph-platform on ticket status changes
  │
  ▼
ralph-platform (Encore backend + runner)
  │
  ├── stores: ticket state, refinement rounds
  ├── runner: polls Jira, executes ralph, syncs status back
  │
  ▼
ralph (CLI) — executed by runner, never called by Forge
```

## Key Files

**This repo (ralph-jira):**
- `src/index.js` — `getPanelData` resolver, `onIssueUpdated` webhook handler
- `src/panel.jsx` — issue panel UI

**ralph-platform (separate repo):**
- `ticketing/ticketing.go` — `SyncTickets()`, `ListTickets()`, `GetRefinements()`
- `runner/ticket_sync.go` — Jira polling, status sync
- `runner/jira.go` — Jira REST client

## Related

- [[issue-panel]] — displays data fetched from platform
- [[webhook-handler]] — sends events to platform
- [[refinement-flow]] — the AI analysis loop orchestrated by the platform runner
