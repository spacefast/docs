---
title: Connectors API
description: Connect a service and grant access to specific tools.
---

> **Go+** Included on Go, Pro, and Enterprise plans. Personal teams receive `feature_unavailable`.

> **Public Beta** Connectors are in Public Beta while the tool catalog, policy engine, and API settle.

Every Connectors API endpoint lives under `/v1/connectors` (OpenAPI tag `Connectors`) on Go, Pro, and Enterprise plans. Personal teams receive [`feature_unavailable`](/errors/feature_unavailable).

For concepts, dashboard workflows, Space roles, CLI commands, and MCP tool execution, see [Connectors](/connectors). For full request and response schemas, see the [REST API reference](/api/reference).

[Compare a read-only call in the CLI, REST API, On-Device MCP, and TypeScript SDK](/connectors#inspect-a-connected-tool). The hosted MCP server and `sf mcp proxy` omit connector tools. For an agent, use [`sf mcp` with a CLI login](/agents/mcp-server#connector-access).

## Scopes and team selection

| Scope | Grants |
| --- | --- |
| `connectors:read` | Read the catalog, connectors, connections, tools, policy rules, and runs |
| `connectors:write` | Register and remove connectors, connect and disconnect accounts, set policy rules. Includes `connectors:read` |
| `connectors:execute` | Create and resume runs. Includes `connectors:read` |

`connectors:write` does not include `connectors:execute`, and `connectors:execute` does not include `connectors:write`.

A signed-in session compiles scopes from the caller's team role: team owners and admins receive all three scopes, and team members receive `connectors:read` and `connectors:execute`. Team policy rules and per-credential connection limits still apply to every member call.

Connector routes are team-scoped and carry no team ID in the path. Pass `?team=<id-or-slug>` whenever your credential can access more than one team; omitting it returns `team_required`.

## Restrict a credential to specific connections

To limit an API key to specific connections, pass `connectorAccess: { connectionIds: ["cxn_…"] }` when calling [`createApiKey`](/api/reference/account/createapikey) or [`updateApiKey`](/api/reference/account/updateapikey). Pass `connectorAccess: null` to lift the restriction. OAuth grants can be limited to specific connections on the consent screen or updated later on **Connected apps**. See [Authentication](/api/authentication).

## Key operations

| Action | Operation | Route |
| --- | --- | --- |
| Register a connector source | [`registerConnector`](/api/reference/connectors/registerconnector) | `POST /v1/connectors` |
| Create an account connection | [`createConnection`](/api/reference/connectors/createconnection) | `POST /v1/connectors/connections` |
| Find accounts | [`listConnections`](/api/reference/connectors/listconnections) | `GET /v1/connectors/connections` |
| Read tool names, input schemas, and policies | [`listConnectionTools`](/api/reference/connectors/listconnectiontools) | `GET /v1/connectors/connections/{connectionId}/tools` |
| Set team policy rules (`approve`, `require_approval`, `block`) | [`createConnectorPolicy`](/api/reference/connectors/createconnectorpolicy) | `POST /v1/connectors/policies` |
| Run a tool or multi-tool sandbox program | [`createConnectorRun`](/api/reference/connectors/createconnectorrun) | `POST /v1/connectors/runs` |
| Check a run without repeating it | [`getConnectorRun`](/api/reference/connectors/getconnectorrun) | `GET /v1/connectors/runs/{runId}` |
| Resume a run paused on approval | [`resumeConnectorRun`](/api/reference/connectors/resumeconnectorrun) | `POST /v1/connectors/runs/{runId}/resume` |

For a single tool, send `input.kind` as `"tool"`, copy its exact `address` and put the provider arguments in `input.args`. On-Device MCP uses [`search_connector_tools` with `action: "execute"`](/connectors#run-a-read-only-tool) and puts the provider arguments in `arguments.arguments`.

Check `data.status` even after HTTP `200` or `201`. If the run failed, inspect `data.error`. For `awaiting_approval`, a person [reviews the action](/tool-approvals#approve-or-deny-a-parked-run). Read the original run for the decision. On a network retry, reuse the same [idempotency key](/api/idempotency) to avoid a second run.

## Errors

| Code | Status | Cause |
| --- | --- | --- |
| [`feature_unavailable`](/errors/feature_unavailable) | `403` | Team plan does not include Connectors |
| `team_required` | `400` | Credential can act for multiple teams and `?team=` was omitted |
| `connector_policy_blocked` | `403` | Team policy blocks this tool call |
| [`approval_policy_blocked`](/errors/approval_policy_blocked) | `403` | Approval policy or Emergency Pause blocked the action |
| `connector_approval_required` | `202` / `403` | Run parked waiting on a Team Review decision in [Approvals](/approvals) |
