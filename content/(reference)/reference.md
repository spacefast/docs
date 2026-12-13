---
title: Reference
description: Find commands, API operations, project settings, limits, and errors.
sidebar:
  order: -1
  label: Reference overview
---

Check your installed version and use `sf map --json` for its exact arguments. For a project you can follow step by step, start with [Guides](/guides).

| I need | Reference |
| --- | --- |
| A command, flag, or example | [CLI commands](/cli/reference) or [install the CLI](/cli) |
| A request or response | [REST API operations](/api/reference), [authentication](/api/authentication), [pagination](/api/pagination), [rate limits](/api/rate-limits) |
| A TypeScript method | [TypeScript SDK](/api/sdk) |
| A project setting | [Configuration files and precedence](/config-file) |
| A delivery payload | [Webhook events and signatures](/api/webhooks) |
| An error code | [Error catalog](/errors) and [API error responses](/api/errors) |
| A size or usage limit | [Technical limits](/limits), [plan allowances](/pricing), [usage budgets](/usage) |
| A tool for my assistant | [MCP tools](/agents/mcp-tools), [hosted and On-Device setup](/agents/mcp-server), [skills](/skills), [agent workflows](/recipes) |
| A tool from a connected service | [Inspect a connected tool](/connectors#inspect-a-connected-tool), [Connectors API](/api/connectors), [On-Device MCP](/agents/mcp-server#connector-access) |
| Changes to an API endpoint | [API history](/changelog/api) and [endpoint histories](/changelog/api/endpoints) |
| Product updates | [Spacefast changelog](https://spacefast.com/changelog/) |
| Changes in a package release | [Package changelogs](/changelog/packages) and [upgrade guidance](/upgrading) |
| A customer operation in my product | [Partner API](/platforms/api/reference) |

For a traffic report, start with [Requests and bandwidth](/requests). Follow its link to `getSpaceAnalytics` for the HTTP schema. Use the same operation in an authorized MCP client when available. Choose the [authentication method](/api/authentication) that matches the caller.

Before automating writes, check [idempotency](/api/idempotency), [pending operations](/api/long-running-operations) and [error handling](/api/errors). A pending result needs a status check or continuation before you try another write.

## Follow one operation across interfaces

Find up to five Spaces you can access through a team. Each tab makes the same read. Use the same account and team permissions to compare the results.

Sign in with [`sf login`](/cli#authentication) for the CLI or [connect an MCP client](/agents/mcp-server#choose-a-connection). For the API and SDK, set `SPACEFAST_API_KEY` in your shell to a key with `spaces:read`. Run the SDK example in a server-side project with [`@spacefast/sdk` installed](/api/sdk#install).

#### CLI

```bash
sf spaces list --via team --limit 5 --json
```

Reference: [CLI reference for sf spaces list](/cli/reference/spaces#sf-spaces-list)

#### API

```bash
curl --fail-with-body -sS 'https://api.spacefast.com/v1/spaces?via=team&limit=5' \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [GET /v1/spaces](/api/reference/spaces/listspaces)

#### MCP

```json
{
  "name": "listSpaces",
  "arguments": { "via": "team", "limit": 5 }
}
```

Reference: [How to call a tool](/agents/mcp-server#call-a-tool) · [listSpaces](/api/reference/spaces/listspaces)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const { SPACEFAST_API_KEY: apiKey } = process.env;
if (!apiKey) throw new Error("Set SPACEFAST_API_KEY before running this example.");
const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey,
});
const page = await client.get("/v1/spaces", {
  query: { via: "team", limit: 5 },
});
console.log(page.data);
```

Reference: [TypeScript SDK](/api/sdk) · [GET /v1/spaces](/api/reference/spaces/listspaces)

Check the team and slug, then copy the `spc_` ID of the Space you want. Use it to [list that Space's versions](/versions#cli-api-mcp-and-sdk). If the result is empty, check which teams you approved for this credential.

### Publish a change

To publish a folder from your terminal, look up [`sf publish`](/cli/reference/publish). To implement publishing in your own client, start with [the HTTP publish contract](https://spacefast.com/publish-spec.json). Check [long-running operations](/api/long-running-operations) before treating an accepted request as complete.

For changes since your last release, see the [package changelogs](/changelog/packages) and [upgrade guide](/upgrading).
