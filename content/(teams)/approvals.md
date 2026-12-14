---
title: Approvals and Emergency Pause
description: Review agent requests, set rules, and pause changes.
sidebar:
  order: 9
  label: Approvals and policies
---

Spacefast routes personal agent prompts, **Team Reviews** (grant approvals, tag revisions, connector serving requests, and parked connector calls), approval policies, and **Emergency Pause** through **Approvals** (`/approvals`).

For what an agent can never do without a person, handoff links, and how device login consents work, see [What agents are allowed to do](/agents/permissions).

## Approval inbox and Team Reviews

When an agent requests a risky mutation, or when a team action requires review, it stops and creates an approval item on `/approvals` and in the dashboard notification bell:

- **Personal approvals:** Standing-access requests or one-time suspended calls for risky actions such as publishing over a live Space, rolling back, buying a domain, or changing DNS.
- **Team Reviews:** Team owners and admins review team-scoped actions in the same inbox, including Space access grant approvals, [Tag Manager](/tag-manager) revision approvals, connector serving requests, and parked [Connectors](/connectors) runs.

Only a signed-in person can approve or deny a request. Agents can read status with [`getApproval`](/api/reference/agent/getapproval), while humans decide requests via [`decideApproval`](/api/reference/agent/decideapproval) (`PATCH /v1/approvals/{approvalId}`), [`approveApproval`](/api/reference/agent/approveapproval), or [`denyApproval`](/api/reference/agent/denyapproval). Decisions stay valid for about 10 minutes, and denying is final.

## Approval policies, rules, and simulation

Policies layer from organization and team down to individual Spaces and agent grants. Inspect your effective policy or dry-run an action before running it:

| Scope | Operations | Routes |
| --- | --- | --- |
| Effective policy & dry run | [`getApprovalPolicy`](/api/reference/agent/getapprovalpolicy), [`simulateApprovalPolicy`](/api/reference/agent/simulateapprovalpolicy) | `GET /v1/approvals/policy`, `POST /v1/approvals/policy/simulate` |
| Personal standing rules | [`listApprovalRules`](/api/reference/agent/listapprovalrules), [`createApprovalRule`](/api/reference/agent/createapprovalrule), [`revokeApprovalRule`](/api/reference/agent/revokeapprovalrule) | `GET / POST /v1/approvals/rules`, `DELETE /v1/approvals/rules/{ruleId}` |
| Per-agent grant override | [`getGrantApprovalPolicy`](/api/reference/account/getgrantapprovalpolicy), [`setGrantApprovalPolicy`](/api/reference/account/setgrantapprovalpolicy) | `GET / PUT /v1/me/grants/{grantId}/approvals/policy` |
| Per-Space policy & rules | [`getSpaceApprovalPolicy`](/api/reference/spaces/getspaceapprovalpolicy), [`setSpaceApprovalPolicy`](/api/reference/spaces/setspaceapprovalpolicy), [`listSpaceApprovalRules`](/api/reference/spaces/listspaceapprovalrules), [`createSpaceApprovalRule`](/api/reference/spaces/createspaceapprovalrule), [`deleteSpaceApprovalRule`](/api/reference/spaces/deletespaceapprovalrule) | `GET / PUT /v1/spaces/{spaceId}/approvals/policy`, `/v1/spaces/{spaceId}/approvals/rules` |
| Per-team policy & rules | [`getTeamApprovalPolicy`](/api/reference/teams/getteamapprovalpolicy), [`setTeamApprovalPolicy`](/api/reference/teams/setteamapprovalpolicy), [`listTeamApprovalRules`](/api/reference/teams/listteamapprovalrules), [`createTeamApprovalRule`](/api/reference/teams/createteamapprovalrule), [`deleteTeamApprovalRule`](/api/reference/teams/deleteteamapprovalrule) | `GET / PUT /v1/teams/{teamId}/approvals/policy`, `/v1/teams/{teamId}/approvals/rules` |
| Enterprise effective policy | [`getEnterpriseEffectivePolicy`](/api/reference/teams/getenterpriseeffectivepolicy) | `GET /v1/teams/{teamId}/approvals/enterprise-policy` |

When an action is blocked by a rule or pause, Spacefast returns [`approval_policy_blocked`](/errors/approval_policy_blocked). Call `POST /v1/approvals/policy/simulate` to inspect which policy or pause matched.

## Emergency Pause

Emergency Pause halts agent mutations (such as Space writes and join-link creation) at the Space or team level without revoking credentials, interrupting human dashboard edits, or blocking read-only calls:

- **Space Emergency Pause:** [`setSpaceEmergencyPause`](/api/reference/spaces/setspaceemergencypause) (`PATCH /v1/spaces/{spaceId}/approvals/policy`).
- **Team Emergency Pause:** [`setTeamEmergencyPause`](/api/reference/teams/setteamemergencypause) (`PATCH /v1/teams/{teamId}/approvals/policy`).

Saving other approval categories preserves an active Emergency Pause so routine policy edits cannot accidentally lift the pause on a Space or team.

For a full account-wide stop that revokes every credential acting as you (and cancels unredeemed handoff links) while leaving team-owned automation intact, use **Account settings → Connected apps → Stop All Agent Access**.

## Code & deploy policy and session approval rules

- **Code & deploy policy:** Source edits, builds, and deployments follow the Space's unified approval policy (`code_and_deploy`). Read it with [`getApprovalPolicy`](/api/reference/agent/getapprovalpolicy) (`GET /v1/approvals/policy`) and configure it per Space via [`setSpaceApprovalPolicy`](/api/reference/spaces/setspaceapprovalpolicy) or personal standing rules via [`createApprovalRule`](/api/reference/agent/createapprovalrule). The legacy `GET / PUT /v1/spaces/{spaceId}/work-mode` endpoints (`getSpaceWorkMode` / `setSpaceWorkMode`) are deprecated and no longer listed in MCP.
- **Session approval rules:** Hosted MCP can remember approved safe calls for the current session so you do not re-approve identical actions. Sibling sessions sharing one OAuth grant keep separate rules, and ineligible actions fall back to a one-time approval.

## CLI, API, and SDK

### Inspect an agent approval request

These examples read an approval by its `apr_` ID. For a paused MCP call, [follow the resume instructions](/agents/mcp-server#approvals) with its `executionId`. Only a person can decide the approval.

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
