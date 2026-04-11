---
title: Webhook Handler
slug: webhook-handler
category: core
tags: [forge, webhook, trigger, status]
related:
  - issue-panel
  - refinement-flow
---

## What

A Forge trigger that fires when a Jira issue is updated. Detects status column changes and notifies the ralph-platform runner instantly — no polling delay.

## Why

The runner polls Jira every 60 seconds. The webhook provides instant notification when a PO moves a ticket to "Ready for Ralph", cutting the response time from up to 60s to near-zero.

## How

1. **Forge trigger**: `trigger:jira:issue:updated` fires on any issue field change in the configured project.

2. **Status detection**: The `onIssueUpdated` handler checks `changelog.items` for a status field change. Non-status changes are ignored.

3. **Platform notification**: Calls `POST /sync/tickets` on the ralph-platform with the new status. The platform runner picks this up immediately.

## Key Files

- `src/index.js` — `onIssueUpdated` handler
- `manifest.yml` — trigger definition
