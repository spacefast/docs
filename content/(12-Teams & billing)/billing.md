---
title: Plans and billing
description: Change or cancel a plan, read it through the API, and what happens when a payment fails
sidebar:
  order: 11
  label: Payments and invoices
---

Manage your plan here. Prices, allowances, and limits for every plan are on [Pricing and limits](/pricing).

## Upgrade, downgrade or cancel

Open your team's [**Settings → Billing**](https://my.spacefast.com/?to=/:team/settings/billing) to change or cancel a plan. Only owners and admins can change billing. Choose **Open billing portal** for invoices and payment methods.

Upgrades apply immediately and are prorated. Downgrades apply at renewal. Cancellation stops renewal, with access continuing until the paid period ends. There are no refunds. Review the price and effective date before confirming.

## Read the plan through the API

[`GET /v1/teams/{teamId}/entitlements`](/api/reference/teams/getteamentitlements) and [`GET /v1/teams/{teamId}/plan-policy`](/api/reference/teams/getteamplanpolicy) return the resolved `planCode` and active limits. Public plan codes are stable: `free` (Personal), `go` (Go), `plus` (Pro), and `enterprise` (Enterprise).

Use the returned entitlements for feature checks. Read subscription and payment status with [`GET /v1/teams/{teamId}/billing`](/api/reference/teams/getteambilling), or inspect the team's saved payment card from the terminal with [`sf billing card`](/cli/reference/billing#sf-billing-card).

## Credits, plan codes, and held purchases

- **Team credits:** List credits granted to a team with [`listTeamCredits`](/api/reference/teams/listteamcredits) (`GET /v1/teams/{teamId}/billing/credits`) and redeem one for a plan duration or billing-period usage credit with [`redeemTeamCredit`](/api/reference/teams/redeemteamcredit) (`POST /v1/teams/{teamId}/billing/credits/{creditId}/redeem`).
- **Plan codes:** Inspect a redeem code (granted plan, seat count, duration, and eligibility) with [`getPlanCode`](/api/reference/teams/getplancode) (`GET /v1/plan-codes/{code}`), and apply it to a team with [`redeemPlanCode`](/api/reference/teams/redeemplancode) (`POST /v1/plan-codes/{code}/redeem`). Each person redeems a code once, and each team receives it once.
- **Held purchases:** Inspect, confirm, or cancel a held team purchase (such as a domain checkout awaiting confirmation) with [`sf purchases inspect`](/cli/reference/purchases#sf-purchases-inspect-id), [`sf purchases confirm`](/cli/reference/purchases#sf-purchases-confirm-id), and [`sf purchases cancel`](/cli/reference/purchases#sf-purchases-cancel-id) (or `/v1/teams/{teamId}/purchases/{purchaseId}`).

## When a payment fails

Your Spaces keep serving through a grace period, but you cannot change anything.

| Stage | How long | What visitors get | What you get |
| --- | --- | --- | --- |
| Past due | 7 days from the failed payment | Spaces serve normally | Reads work. Every write returns `402` [`tenant_past_due`](/errors/tenant_past_due) |
| Suspended | After the grace period ends | Every Space serves `402` with a **This space is paused** page | Reads work. Every write returns `403` [`tenant_suspended`](/errors/tenant_suspended) |

Settle the payment in the billing portal to restore access. API reads remain available in either state.

## CLI, API, MCP, and SDK

### Read team billing details

#### CLI

```bash
sf billing card --team team_example
```

Reference: [CLI reference: sf billing card](/cli/reference/billing#sf-billing-card)

#### API

```bash
curl -sS https://api.spacefast.com/v1/teams/team_example/billing \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/teams/{teamId}/billing](/api/reference/teams/getteambilling)

#### MCP

```json
{
  "tool": "getTeamBilling",
  "arguments": {
    "teamId": "team_example"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: getTeamBilling](/api/reference/teams/getteambilling)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const billing = await client.get("/v1/teams/{teamId}/billing", {
  path: { teamId: "team_example" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/teams/{teamId}/billing](/api/reference/teams/getteambilling)

## Billing is dashboard-only

Plans, checkout, and cancellation live in the dashboard. There is no `sf` command and no API endpoint for changing a plan. API keys and agent credentials cannot make those changes.

Agents can read [plan entitlements](#read-the-plan-through-the-api) and [usage](/usage) through the API.
