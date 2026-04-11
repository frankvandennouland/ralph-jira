---
title: Issue Panel
slug: issue-panel
category: core
tags: [forge, jira, panel, ui]
related:
  - webhook-handler
  - refinement-flow
---

## What

A Forge UI panel rendered inside each Jira ticket showing ralph's confidence score, refinement history, track status, and PR link.

## Why

POs work in Jira, not the platform. The issue panel brings ralph's status directly into the ticket where they're already looking — no context switching needed.

## How

1. **Forge module**: Registered as `jira:issuePanel` in `manifest.yml`. Forge renders it in the ticket's right sidebar.

2. **Data fetching**: The `getPanelData` resolver calls the ralph-platform API to get ticket data and refinement history for the current issue key.

3. **UI rendering**: React components (Forge UI Kit) show:
   - Confidence badge (green >= 80, yellow >= 50, red < 50)
   - Latest analysis from the AI refinement
   - Unanswered questions from the last refinement round
   - Track ID link when ralph is building

## Key Files

- `src/panel.jsx` — React UI component
- `src/index.js` — `getPanelData` resolver
- `manifest.yml` — `jira:issuePanel` module definition
