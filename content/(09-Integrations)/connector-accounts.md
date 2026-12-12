---
title: Shared or visitor accounts
description: Choose whose account a connector uses, bind a Space role, and check which visitors can read or change data.
sidebar:
  order: 2
  label: Shared or visitor accounts
---

> **Public beta** Connectors require a Go, Pro, or Enterprise plan.

Use a team connection for a shared dashboard and a visitor connection for a personal calendar. A personal connection lets a team member share data on a private Space, so check the audience before you bind one.

Start by [connecting a service](/connectors#connect-a-service) and [declaring a role](/connectors#declare-a-role). The role's `as` setting decides which account answers. The default is `team`.

[Build a personal calendar](/guides/visitor-accounts) and compare the results in two browser profiles.

## Access, writes, and previews

| `as` | Whose account | Who reads through it | Who writes through it |
| --- | --- | --- | --- |
| `team` | A team connection with site serving on | Everyone who can open the Space | A signed-in current member of the owning team |
| `personal` | The connection of the person who bound it | Everyone who can open the Space (private Spaces only) | A signed-in current member of the owning team |
| `visitor` | Each viewer's own connection | That viewer | That viewer |

The connectors route sits behind the Space's own access check, so data is never more public than the pages. A private Space stays private; a share link or password admits viewers with that link or password for reads. Team connector policy still applies to every call: blocked tools are refused, and **Ask first** tools answer `approval_pending`.

Four guardrails protect shared accounts and previews:

- **`team` on a public, link-shared, or password-protected Space:** Serves only after a team owner or admin allows public serving with `sf connectors public-serving set crm --enable --space example` (API: `setSpaceConnectorPublicServing`). Until then, calls answer `connection_forbidden`. Rebinding the role resets the allowance.
- **`personal` requires a private Space:** Works only while the Space is private with no share link or password; otherwise calls answer `connection_forbidden`.
- **Shared writes require a team member:** Anyone else reading an allowed `team` role gets `connector_write_sign_in_required` on writes. Send viewers to sign in with `space.access.signIn()`.
- **Previews protect live bindings:** Preview and held versions never auto-bind roles (promoting or rolling back binds them then). Previews can read through already-bound `team` or `personal` roles, but non-read-only tools on shared bindings fail with `connector_preview_write_not_allowed` until promoted. `visitor` roles work normally in previews.

**Visitor accounts** require a connector with an OAuth sign-in method (API-key-only connectors answer `connector_oauth_required`; missing team OAuth apps answer `connector_oauth_app_required`). A `visitor` role's `connectUrl` is `/__spacefast/connectors/<role>/connect`, which signs the viewer in if needed, sends them to the provider, and returns them to `/` (or `?return_to=/some/path`). A same-origin `POST` to `/__spacefast/connectors/<role>/disconnect` disconnects the viewer's account. Inspect or revoke visitor accounts with `sf connectors visitors list --space example` and `sf connectors visitors revoke 42 calendar --space example` (API: `listVisitorConnectionUsers`, `revokeVisitorConnection`).

## Bind an account and site serving

A `team` or `personal` role needs a bound account (`visitor` roles bind nothing; each viewer connects their own).

Publishing a live version as a human team owner or admin (with `connectors:write` and access to the account) binds a role automatically when exactly one eligible connection exists. When two or more eligible connections exist, or on publishes by team members without `connectors:write`, API keys, or settings republishes, the role stays unbound. The publish receipt lists roles that still need a binding or site serving. Bind remaining roles from the Space's **Integrations** page, `sf connectors bind`, or the API ([`listSpaceConnectorBindings`](/api/reference/spaces/listspaceconnectorbindings), [`bindSpaceConnector`](/api/reference/spaces/bindspaceconnector)):

```bash
sf connectors bindings --space example
sf connectors bind crm cxn_abc123 --space example
```

A `team` connection serves Space viewers only after site serving is turned on. Until then, the role's state is `needs_serving_grant` and calls answer `connection_forbidden`.

Owners and admins can turn serving on from the connection in the dashboard or with `sf connectors connections update cxn_abc123 --serving`. Anyone else can request it:

```bash
sf connectors serving create crm --space example
```

That returns a pending request (`csr_…`), or approves immediately if you already have permission. Owners and admins receive a notification and decide in the dashboard or CLI:

```bash
sf connectors serving list
sf connectors serving approve csr_abc123
sf connectors serving deny csr_abc123
```

Owners and admins can also restrict serving approvals to admins and allowlist which connectors may serve Spaces with `sf connectors serving set`. The API operations are `requestSpaceConnectorServing`, `listConnectorServingRequests`, `approveConnectorServingRequest`, and `denyConnectorServingRequest`.

## Check the audience after a change

1. Open the Space as a viewer who has no team role. Use a harmless read and check that it returns only the intended data.
2. For a visitor role, connect two separate test accounts in different browser profiles. Check that the responses follow the account in each profile.
3. After replacing a binding, check the [role state](/connectors#states-and-errors) and site serving permissions again. Rebinding resets the permission to serve a team account on a public or link-shared Space.

For an end-to-end example, [build a private dashboard](/guides/private-dashboard). For a specific tool call that needs a decision, see [Tool policies and approvals](/tool-approvals).
