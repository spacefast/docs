---
title: Usage
description: How to read your team's and each Space's current usage
sidebar:
  order: 10
  label: Usage and budgets
---

Check your current usage here. Allowances, unit prices, and what each meter counts are on [Pricing and limits](/pricing).

[Plan for a busy month](/guides/launch-budget) with an example email schedule and a budget.

## Read current usage

Open your team's [**Settings → Usage**](https://my.spacefast.com/?to=/:team/settings/usage) to see usage against each plan limit. Features outside your plan show **Not included in this plan**.

[**Settings → Billing**](https://my.spacefast.com/?to=/:team/settings/billing) carries a shorter set of meters next to the plan card: Storage, Team members, Custom domains, and Publishes today. Each one highlights when you reach 80% of the limit.

Two endpoints return the numbers those pages draw. [`GET /v1/teams/{teamId}/usage`](/api/reference/teams/getusage) gives team counters plus a per-Space storage breakdown. [`GET /v1/spaces/{spaceId}/usage`](/api/reference/spaces/getspaceusage) gives one Space's measured period. From a terminal, run [`sf usage`](/cli/reference/usage#sf-usage).

## What gets metered

### Current team counters

| Meter | Field | What it counts | At the limit |
| --- | --- | --- | --- |
| Spaces | `spaces` | Live Spaces in the team | Blocks at the plan limit. `409` [`quota_exceeded`](/errors/quota_exceeded) |
| Custom domains | `domains` | External domain groups against the plan quota | Blocks. `409` [`domain_quota_exceeded`](/errors/domain_quota_exceeded) |
| Team members | `members` | Billable team members | Blocks at the plan limit. `409` [`team_member_quota_exceeded`](/errors/team_member_quota_exceeded) |
| Storage | `storageBytes` | Disk your Spaces occupy | Displayed only. Nothing blocks |
| Publishes | `buildsDeploysToday` | Publishes and builds since the UTC day started, pooled | Warns only. Publishing continues |

The response also carries `storageQuotaBytes`, `storageOverageBytes`, `buildsDeploysDaily`, and `buildsDeploysThisMonth`, so you can compute headroom.

### Current per-Space measurements

[`GET /v1/spaces/{spaceId}/usage`](/api/reference/spaces/getspaceusage) returns one settled period.

| Field | What it measures |
| --- | --- |
| `storageBytes` | Average bytes on disk during the period, not the size of what you uploaded |
| `computeSeconds` | Compute the Space consumed |
| `bandwidthBytes` | Bytes the Space served |
| `emailCount` | Emails the Space sent |
| `functionInvocations` | Function calls, counted where the Space is known |
| `functionErrors` | Those calls that ended in an error |

These measurements are usage counters, not invoice line items.

## Usage budgets

Cap monthly spending for a team, subteam, or Space in team **Settings**, from the CLI with [`sf budget`](/cli/reference/budget#sf-budget) ([`sf budget set`](/cli/reference/budget#sf-budget-set-amount), [`sf budget list`](/cli/reference/budget#sf-budget-list), [`sf budget clear`](/cli/reference/budget#sf-budget-clear-budget)), or through the API:

- [`GET /v1/teams/{teamId}/usage/budgets`](/api/reference/teams/listusagebudgets) lists active budgets.
- [`PUT /v1/teams/{teamId}/usage/budgets`](/api/reference/teams/setusagebudget) creates or updates a budget.
- [`DELETE /v1/teams/{teamId}/usage/budgets/{budgetId}`](/api/reference/teams/clearusagebudget) removes a budget.

When a budget is reached, new builds and Workers pause and return [`usage_budget_exceeded`](/errors/usage_budget_exceeded). See [Pricing and limits](/pricing#can-i-cap-my-spending) for default budgets and pause thresholds.

## Measurement timing

Storage is measured by the infra that serves your Spaces, and it lags the present by about an hour. `storageCalculatedAt` tells you how far back the weakest measurement behind the total reaches.

Nothing is deduplicated. A file present in two Spaces sits on two disks and counts twice in your team total.

The newest measurement period is always dropped, because partial ingestion underreports it. When the measuring infrastructure is unreachable, usage comes back as `null` rather than a zero or a cached guess. A blank meter means unmeasured, not empty.

Function invocation counts are pushed after each request finishes, so they can arrive late.

## CLI, API, MCP, and SDK

### Read team usage and spend

#### CLI

```bash
sf usage --team team_example
```

Reference: [CLI reference: sf usage](/cli/reference/usage#sf-usage)

#### API

```bash
curl -sS https://api.spacefast.com/v1/teams/team_example/usage \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/teams/{teamId}/usage](/api/reference/teams/getusage)

#### MCP

```json
{
  "tool": "getUsage",
  "arguments": {
    "teamId": "team_example"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: getUsage](/api/reference/teams/getusage)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const usage = await client.get("/v1/teams/{teamId}/usage", {
  path: { teamId: "team_example" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/teams/{teamId}/usage](/api/reference/teams/getusage)
