---
title: Transfer a Space
description: Move a Space and eligible domains to another team.
sidebar:
  order: 7
  label: Transfer ownership
---

Moving a Space changes the team that owns it. The published version keeps serving, but access and integrations can change immediately. If a client is taking over, [prepare the handoff](/guides/client-handoff) first.

To change where a website runs, [point its domain at a Space](/guides/domain-move). You can also [transfer the domain registration](/domains/transfers) or [export a repository to GitHub](/source#connect-an-empty-github-repository) separately.

## Who can move a Space

An owner or admin of the sending team can start a transfer. A team member can also use the [dashboard](/teams#move-a-space-to-another-team) to move a Space they created if all these conditions hold.

- Nobody else has published to the Space.
- The publish history has no builds from a connected repository or versions with an unknown publisher.
- The Space has no custom domain, database, or paid resource.

For an account credential, [`getSpace`](/api/reference/spaces/getspace) reports `viewerCanTransfer` on a claimed Space. Check the individual Space. The list response omits this field.

## Check custom domains

A [custom domain](/domains) normally stays attached when the Space moves. Check the receiving team's [domain allowance](/pricing#domains) for any domains that count toward it. The move leaves registration and DNS management with the team that holds them.

If the sending team serves the hostname through [Spacefast DNS](/domains/dns), check where the Space is going.

- **Within the same parent team and its subteams**, the domain stays with the team that manages its DNS and continues to serve the Space.
- **Outside that group**, Spacefast blocks the move with `domain_in_use`. Plan the [domain change](/guides/domain-move) first. Detaching the hostname interrupts service at that address until you reconnect it.

## Start a transfer

Check your role on the receiving team before starting the move. Some transfers take effect immediately.

| Your access on the receiving team | Result |
| --- | --- |
| You can accept transfers as an owner or admin. | The Space moves immediately. |
| You are a member who can create Spaces there. | The Space moves immediately if it has no custom domain, database, or paid resource. Otherwise it waits for acceptance. |
| You can't create Spaces there or you don't belong to the team. | The request waits for an owner or admin of the receiving team to accept. |

While the request is pending (`pending_confirmation`), the sending team retains control.

A pending transfer expires after **7 days**. Only one transfer can be pending for a Space at a time, and conflicting mutations while a transfer is in progress fail with [`space_transferring`](/errors/space_transferring).

As an owner or admin, start a move with [`sf spaces transfer`](/cli/reference/spaces#sf-spaces-transfer-team) or [`createSpaceTransfer`](/api/reference/spaces/createspacetransfer) (`POST /v1/space-transfers`):

```bash
sf spaces transfer target-team --space my-space
```

## List, inspect, accept, and cancel transfers

Team owners and admins manage pending and past transfers with [`sf transfers`](/cli/reference/transfers#sf-transfers-list):

```bash
sf transfers list --team target-team
sf transfers inspect trf_123
sf transfers accept trf_123 --yes
sf transfers cancel trf_123
```

- `sf transfers list` returns incoming and outgoing transfers, defaulting to `pending_confirmation`, up to the newest 100. Filter with `--status pending_confirmation|completed|canceled|expired` or `--space spc_...`.
- `sf transfers accept` runs as an owner or admin of the receiving team and moves ownership immediately.
- `sf transfers cancel` ends a pending transfer until it is accepted. The sending team withdraws and the receiving team declines; both record `canceled`.

Over HTTP, the matching routes are [`listSpaceTransfers`](/api/reference/spaces/listspacetransfers) (`GET /v1/space-transfers`), [`getSpaceTransfer`](/api/reference/spaces/getspacetransfer) (`GET /v1/space-transfers/{transferId}`), [`acceptSpaceTransfer`](/api/reference/spaces/acceptspacetransfer) (`POST /v1/space-transfers/{transferId}/accept`), and [`cancelSpaceTransfer`](/api/reference/spaces/cancelspacetransfer) (`DELETE /v1/space-transfers/{transferId}`).

## What moves and what resets

Ownership transfers keep the Space serving while stripping credentials and bindings that belonged to the previous team.

### Moves with the Space

- Live serving state, published versions, and Space slug aliases.
- Attached custom domains, subject to the [DNS and quota checks](#check-custom-domains).
- Plain (non-secret) Space environment variables.
- Tags and [Comments](/comments).
- Usage metering and billing under the receiving team's budgets. [Boost](/pricing#per-space-boost) ends when the Space moves outside its parent team and subteams.

### Revoked or cleared on transfer

- **Owning-team grants and Space API keys**: Spacefast revokes the previous team's owning grants and Space-granted API keys immediately.
- **Secret environment variables**: Spacefast clears secret values so code published by the receiving team cannot read the previous owner's secrets.
- **Connected Git repositories**: Spacefast clears provider credentials and source-sharing flags (`reauthorization_required`). Reconnect the repository from the receiving team to resume automated builds.
- **Connectors**: Spacefast removes Space connector bindings and visitor connections; visitors reconnect under the new team.
- **Labels and primary contact**: Spacefast removes Space labels, releases any team system-space designation, and clears an ineligible primary contact.
- **Public grants on private-only teams**: if the receiving team has **Private spaces only** enabled, Spacefast revokes every public grant on arrival.
- **Other pending transfers**: Spacefast supersedes any competing pending transfer requests for the Space.

## Parent-team transfer policies

On Enterprise plans, a parent team owner or admin can turn on `restrictSpaceTransfer` so Spaces in the parent team and its [subteams](/subteams) can move only within that team family.

- Subteams inherit the policy and cannot override it; attempting to change the rule from a subteam returns [`transfer_policy_managed_by_parent`](/errors/transfer_policy_managed_by_parent).
- Attempting to transfer a Space outside the parent team and its subteams fails with [`transfer_outside_parent_team`](/errors/transfer_outside_parent_team).
- The parent team also controls which administrators receive subteam transfer request notifications ([`transfer_request_notification_policy_managed_by_parent`](/errors/transfer_request_notification_policy_managed_by_parent)).

## Error codes

| Code | What happened |
| --- | --- |
| [`space_transferring`](/errors/space_transferring) | Another operation is blocked while a transfer is in progress; complete or cancel the transfer first |
| [`transfer_target_same_as_source`](/errors/transfer_target_same_as_source) | The target team already owns the Space |
| [`transfer_not_cancelable`](/errors/transfer_not_cancelable) | The transfer is past the point where it can be canceled |
| [`transfer_source_changed`](/errors/transfer_source_changed) | The Space changed since the transfer was created; review and confirm again |
| [`transfer_outside_parent_team`](/errors/transfer_outside_parent_team) | The parent team restricts outgoing transfers to itself and its subteams |
| [`transfer_policy_managed_by_parent`](/errors/transfer_policy_managed_by_parent) | Only the parent team can change this transfer restriction |
| [`transfer_request_notification_policy_managed_by_parent`](/errors/transfer_request_notification_policy_managed_by_parent) | Only the parent team controls subteam transfer notification recipients |
| [`transfer_cross_tenant_unsupported`](/errors/transfer_cross_tenant_unsupported) | Spaces cannot move across tenants |
| [`transfer_team_to_customer_unsupported`](/errors/transfer_team_to_customer_unsupported) | A team's Space can move only to another team, not to a partner customer |
| [`transfer_push_failed`](/errors/transfer_push_failed) | The source runtime could not push Space blobs into the transfer bucket; retry |
| [`transfer_verify_failed`](/errors/transfer_verify_failed) | The target runtime could not verify transferred blobs; retry |

## CLI, API, MCP, and SDK

### Request a Space transfer

#### CLI

```bash
sf spaces transfer team_destination --space quiet-harbor
```

Reference: [CLI reference: sf spaces transfer TEAM](/cli/reference/spaces#sf-spaces-transfer-team)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/space-transfers \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"spaceId":"spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c","to":{"principalType":"team","principalId":"team_destination"}}'
```

Reference: [API reference: POST /v1/space-transfers](/api/reference/spaces/createspacetransfer)

#### MCP

```json
{
  "name": "createSpaceTransfer",
  "arguments": {
    "body": {
      "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
      "to": {
        "principalType": "team",
        "principalId": "team_destination"
      }
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: createSpaceTransfer](/api/reference/spaces/createspacetransfer)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const transfer = await client.post("/v1/space-transfers", {
  body: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    to: { principalType: "team", principalId: "team_destination" },
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/space-transfers](/api/reference/spaces/createspacetransfer)
