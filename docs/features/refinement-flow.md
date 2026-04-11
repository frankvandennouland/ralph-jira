---
title: Refinement Flow
slug: refinement-flow
category: workflow
tags: [refinement, confidence, jira, comments]
related:
  - issue-panel
  - webhook-handler
---

## What

AI-driven ticket refinement that happens in Jira comments. Ralph analyzes the ticket, posts clarifying questions, and tracks confidence until the feature is well-specified enough to build autonomously.

## Why

Vague tickets produce bad code. The refinement flow catches ambiguity before ralph starts building — asking the PO specific questions in the familiar Jira interface rather than failing after expensive agent runs.

## How

1. **Trigger**: PO moves ticket to "Refinement" column. Runner detects via poll or webhook.

2. **Analysis**: Runner builds a prompt from ticket title, description, and existing comments. Calls `claude -p` for AI analysis.

3. **Scoring**: The AI returns a confidence score (0-100), questions, and analysis.

4. **Comment**: Results posted as a Jira comment in Atlassian Document Format (ADF).

5. **Loop**: PO answers questions in Jira. Next poll picks up the new comment, feeds it into the next analysis round. Repeats until confidence >= threshold (default 80%) or max rounds reached (default 5).

6. **Ready**: When confidence is high enough, ralph posts a summary and suggests moving to "Ready for Ralph".

## Key Files

- `runner/ticket_sync.go` (in ralph-platform) — detects refinement status, triggers analysis
- `runner/jira.go` (in ralph-platform) — Jira REST client, ADF comment posting
- `src/index.js` — webhook handler for instant detection
- `src/panel.jsx` — displays refinement history in the issue panel

## Configuration

Configured via `provider_configs` in ralph-platform:
- `confidence_threshold` — minimum score to suggest "Ready" (default: 80)
- `max_refinement_rounds` — stop after N rounds (default: 5)
- `column_mapping` — maps Jira columns to ralph statuses
