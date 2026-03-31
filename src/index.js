import Resolver from '@forge/resolver';
import { fetch } from '@forge/api';

const PLATFORM_URL = process.env.RALPH_PLATFORM_URL || 'http://thematrix.tailc46834.ts.net:8090';
const API_KEY = process.env.RALPH_API_KEY || '';

const resolver = new Resolver();

// ---- Panel Data ----

resolver.define('getPanelData', async ({ context }) => {
  const issueKey = context.extension.issue.key;

  try {
    // Fetch ticket data from ralph-platform
    const resp = await fetch(`${PLATFORM_URL}/runner/jira/tickets`, {
      headers: { 'Authorization': `Bearer ${API_KEY}` },
    });
    const data = await resp.json();
    const tickets = data.tickets || [];
    const ticket = tickets.find(t => t.providerId === issueKey);

    return {
      issueKey,
      configured: data.configured || false,
      ticket: ticket || null,
    };
  } catch (err) {
    return {
      issueKey,
      configured: false,
      ticket: null,
      error: err.message,
    };
  }
});

// ---- Activity Data ----

resolver.define('getActivityData', async ({ context }) => {
  const issueKey = context.extension.issue.key;
  // TODO: fetch refinement history from platform API
  return { issueKey, activities: [] };
});

// ---- Trigger: Issue Updated ----

resolver.define('onIssueUpdated', async ({ payload }) => {
  const { issue, changelog } = payload;
  if (!changelog || !changelog.items) return;

  const statusChange = changelog.items.find(item => item.field === 'status');
  if (!statusChange) return;

  const issueKey = issue.key;
  const newStatus = statusChange.toString;

  console.log(`Issue ${issueKey} moved to: ${newStatus}`);

  // Notify ralph-platform about the status change
  try {
    await fetch(`${PLATFORM_URL}/runner/jira/poll`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
    });
  } catch (err) {
    console.error(`Failed to notify platform: ${err.message}`);
  }
});

export const handler = resolver.getDefinitions();
