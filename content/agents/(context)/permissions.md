---
title: What agents are allowed to do
description: Choose what an agent can do and revoke access.
sidebar:
  order: 1
  label: Access and permissions
---

You approve an agent's scopes and teams, with your team role as the ceiling. Revoking its connection removes that access; the account-wide stop does not revoke team-owned automation.

## How an agent gets access

An agent can get access in four ways, each approved in your browser:

| Method | How it starts | What the agent ends up holding |
|---|---|---|
| Device login | The agent runs [`sf login`](/cli/reference/login#sf-login) and shows you a code | An API key, scoped to what you ticked, good for 30 days or 7 days idle |
| API key | You create a key and store it in the agent's secret settings | A key with the permissions from the preset and your expiry |
| Hosted MCP | The agent sends you to a consent screen | An OAuth token for the scopes and teams you allowed |
| Handoff link | You mint a one-use link from the dashboard | An API key bound to one Space or one page |

See [sign in and security](/authentication) for device login steps, [API keys and tokens](/api-keys) for keys and presets, and [the Spacefast MCP server](/agents/mcp-server) for MCP connections.

## What you are approving

Interactive approval screens ask for two things: how much the agent may do, and where.

**Access.** The device page names the profile it asked for. **Read-only access** reads your teams, Spaces, and domains and changes nothing. **Agent access** can create and publish Spaces, and manage their access, domains, and DNS. It can invite team members, create teams, and register sign-in apps. Its limits line says that to delete Spaces it asks you first, and your OK lasts five minutes. A team admin confirms every purchase, and it can't remove team members or change roles or billing.

**Teams.** You pick **All teams** ("Includes teams you join or create later"), **Choose teams** with a picker, or **No team access** ("Sign-in only. This device can't touch any team").

Open **Customize Access** to untick individual permissions. The list only ever contains what the agent asked for. You can narrow the request, never widen it.

Two behaviors matter more than the checkboxes:

- **Your role is the real ceiling.** In each team the agent gets the smaller of what you approved and what your own role allows there. The approval page says so: "In each team, access is still capped by your role there." Get promoted and the same credential can do more. Get removed and it can do nothing there, with no re-approval either way.
- **All teams means all teams, always.** A credential approved for all teams follows the teams you join later, and loses the ones you leave.

## What always needs a person

Spacefast refuses these actions for every agent credential, at every permission level, returning [`authorization_level_not_allowed`](/errors/authorization_level_not_allowed):

- Cancelling or resending an invitation
- Changing a member's role
- Removing a member
- Accepting a team invitation
- Approving or denying an approval request

Accepting an invitation is the one that surprises people. Do it in the dashboard, and the agent credentials you already approved pick the new team up on their own.

An agent that logged in with anything other than **All teams** also cannot create a team. Re-approve it for all teams, or create the team yourself.

## Approvals

When an agent hits something risky, it stops and asks. The request appears on the [**Approvals**](https://my.spacefast.com/approvals) page and in the notification bell in the dashboard header.

`/approvals` is titled **Approvals**, with "Waiting on you, highest impact first." Each pending row says what kind of decision it is:

- "Standing access, it changes what the agent may do on its own." The agent is asking to hold a permission for a while.
- "One suspended call, runs once after you approve." One paused operation, nothing more.

Press **Review** to see the rationale the agent gave, which Space or domain it touches, and for standing access, what it already has next to what it is adding. Then approve or deny. Over the REST API, agents can inspect approval status with [`getApproval`](/api/reference/agent/getapproval); only a signed-in person can call [`approveApproval`](/api/reference/agent/approveapproval) or [`denyApproval`](/api/reference/agent/denyapproval).

- A decision is good for about 10 minutes, and never outlives the agent's own access.
- **Denying is final.** The agent cannot re-ask on the same request. It has to start over.
- Decided requests move to a **Decided** table with **What**, **Outcome**, and **Decided** columns. Outcomes are **Approved**, **Completed**, **Executing**, **Denied**, or **Expired**.

Only risky operations prompt: publishing over a live Space, deploying, rolling a version back, buying a domain, and changing DNS. Routine publishing doesn't, because people stop reading a prompt that appears on every publish.

### Approval inbox, Team Reviews, session rules, and Emergency Pause

Spacefast routes personal approval prompts, **Team Reviews** (grant approvals, tag revisions, connector serving requests, and parked connector calls), approval policies, and **Emergency Pause** through one approval system. See [Approvals and Emergency Pause](/approvals) for every policy scope, dry-run simulation (`POST /v1/approvals/policy/simulate`), and Pause endpoint:

- **Team Reviews:** Team owners and admins review team-scoped actions in the same inbox. Access checks scope visible rows and personal rules to the teams and Spaces you administer.
- **Session approval rules:** Hosted MCP can remember approved safe calls for the current session so you do not re-approve identical actions. Sibling sessions sharing a grant keep separate rules, and ineligible actions fall back to a one-time approval.
- **Emergency Pause:** A field-level pause stops agent mutations (such as Space writes and join-link creation) while keeping human dashboard work and read-only calls running. Saving other approval categories preserves Pause.
- **Policy concurrency:** Team and Space approval policy writes (`PUT /v1/teams/{teamId}/approvals/policy`, `PUT /v1/spaces/{spaceId}/approvals/policy`) accept an optional `expectedRevision` body field using the `revision` returned by `getTeamApprovalPolicy` or `getSpaceApprovalPolicy` (always returned by current servers, including before any policy is saved) and return HTTP `409` ([`approval_policy_changed`](/errors/approval_policy_changed)) if the policy changed since you read it; omitting `expectedRevision` saves without a concurrency check.

Ask for one of those risky actions to see the approval flow end to end.

**Roll this Space back to the previous version.**

> Roll this Space back to the previous version.

## Handoffs

A handoff is a one-use link that gives a local coding agent access to one Space, or to the page you are viewing. You mint it, the agent redeems it, and the link expires.

1. **Mint the link**

    Open **/start**, pick your agent, and follow the setup. Each agent has its own page at `/start/<agent>`. Spacefast shows the link once at creation and never shows it again.

2. **Hand it to the agent**

    The agent redeems it with [`sf login`](/cli/reference/login#sf-login) (`sf login --handoff`) and pastes the link when prompted, or pipes it on stdin. The CLI refuses a handoff link passed as a command argument so it stays out of your shell history and process list.

3. **Track its status**

    The team's [**Agents**](https://my.spacefast.com/?to=/:team/agents) page has a **Handoff links** section. Rows show **Active**, **Redeemed**, **Expired**, or **Revoked**, which Space the link publishes to, when it was created, and how many times it was fetched.

A handoff link lives 15 minutes and can be redeemed once. A team can have 10 pending at a time. Selecting **Revoke** on an active row stops it immediately whether it was redeemed or not; anything the agent already published remains live.

## Turning access off

[**Account settings → Connected apps**](https://my.spacefast.com/account/connected-apps) lists everything acting as you, labeled **Agent**, **App**, **CLI**, **One-time handoff**, **API key**, or **Machine OAuth client**. Opening one shows which teams it reaches, which permissions it holds, and its recent activity.

- Revoking one connection kills the whole thing: its API keys, its OAuth tokens, its handoff links, and any temporary elevation.
- **Stop All Agent Access** is the account-wide emergency stop. It revokes everything acting as you and cancels handoff links that were never redeemed. Team-owned automation is not yours alone, so it survives.

Team owners and admins have the same control from the team's [**Agents**](https://my.spacefast.com/?to=/:team/agents) page, under **Who can act here**. **Remove from team** takes an agent's reach into that one team away and leaves the rest alone.

## CLI, API, and SDK

### Inspect an agent approval request

Use the approval ID from a pending request. If your MCP client has a paused execution, [continue the saved call](/agents/mcp-server#approvals) using its execution ID. `getApproval` is an HTTP operation.

#### CLI

```bash
sf api GET /v1/approvals/apr_example
```

Reference: [CLI reference: sf api METHOD [PATH]](/cli/reference/api#sf-api-method-path)

#### API

```bash
curl -sS https://api.spacefast.com/v1/approvals/apr_example \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/approvals/{approvalId}](/api/reference/agent/getapproval)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const approval = await client.get("/v1/approvals/{approvalId}", {
  path: { approvalId: "apr_example" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/approvals/{approvalId}](/api/reference/agent/getapproval)
