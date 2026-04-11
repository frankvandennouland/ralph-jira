# Ralph Jira

Atlassian Forge app that connects [Ralph](https://github.com/frankvandennouland/ralph) to Jira. POs describe features in Jira tickets, Ralph builds them autonomously. Status syncs bidirectionally.

## What It Does

**Issue Panel** — inside each Jira ticket, shows:
- Ralph confidence score (from AI refinement)
- Refinement chat history (AI questions + PO answers)
- Track status (planning → building → in review → done)
- PR link when created

**Activity Feed** — Ralph status updates appear in the ticket's activity.

**Webhook** — `trigger:jira:issue:updated` fires when a ticket moves columns. Notifies the ralph-platform runner instantly (no polling delay).

## How It Works

```
Jira Board                     Ralph Platform
┌──────────┐                  ┌──────────────┐
│ Backlog  │                  │              │
│ Refine   │ ◄── AI comments ─┤ Runner polls │
│ Ready    │ ── webhook ──────►│ ralph plan   │
│ Building │ ◄── status sync ──┤ ralph run    │
│ Review   │ ◄── PR link ──────┤              │
│ Done     │ ◄── auto-close ───┤              │
└──────────┘                  └──────────────┘
```

1. PO writes a ticket and moves it to "Refinement"
2. Runner detects, runs AI analysis, posts questions as Jira comments
3. PO answers in Jira, AI re-evaluates (repeat until confidence >= 80%)
4. PO moves to "Ready for Ralph" — runner triggers `ralph plan` + `ralph run`
5. Status syncs back to Jira as phases complete
6. PR link posted when done, ticket auto-transitions to "In Review"

## Forge Modules

| Module | Key | Purpose |
|--------|-----|---------|
| `jira:issuePanel` | `ralph-panel` | Status panel inside tickets |
| `jira:issueActivity` | `ralph-activity` | Activity feed entries |
| `trigger:jira:issue:updated` | `on-issue-updated` | Instant webhook on status change |

## Setup

Requires [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/) and access to the ralph-platform API.

```bash
npm install
forge deploy
forge install --site your-site.atlassian.net
```

Set the platform URL as a Forge environment variable:
```bash
forge variables set PLATFORM_URL https://your-platform-url
```

## Development

```bash
forge tunnel    # Local development with hot reload
forge lint      # Check for issues
forge deploy    # Deploy to your Atlassian org
```

## Column Mapping

Jira board columns map to Ralph statuses. Configurable per project via `provider_configs` in ralph-platform:

| Ralph Status | Default Jira Column |
|-------------|-------------------|
| backlog | Backlog |
| refining | Refinement |
| ready | Ready for Ralph |
| planning | Planning |
| building | Building |
| reviewing | In Review |
| needs_input | Needs Input |
| done | Done |
