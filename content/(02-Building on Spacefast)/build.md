---
title: Building on Spacefast
description: Choose static files, SpacePress, or Workers for each part of a project.
sidebar:
  order: 1
  label: Choose how to build
---

Keep a basic page in HTML if you or your agent can update it by publishing a file. Add server code for tasks such as checking a reservation or saving a message. A single Space can serve an HTML home page, a SpacePress account page, and a Worker API under the same domain.

## Choose a starting point

| What changes? | What to use |
| --- | --- |
| You publish a new page or replace images. | [Static files](/guides/recipes/html) or your [framework's build output](/guides/frameworks). |
| A visitor opens a menu, filters a gallery, or runs a calculator. | Browser JavaScript alongside the HTML. |
| A client needs a private link to the same page. | [Space access](/share). You can leave the page static. |
| An editor needs to update copy without a code release. | A [collection](/collections) and a [page](/pages) that displays its content. |
| A student signs in and sees their own bookings. | [App users](/users), a [table](/tables), and [access rules](/protect-pages). |
| A server request needs a JavaScript package or a streaming response. | A [Worker](/functions) on that path. |

A static page can fetch live data. The file stays the same while the API response changes. Keep secrets and decisions about which records a visitor may read on the server.

Already using a SpacePress layout? Write a basic Terms page in TSX to reuse its header and styles. Eligible fixed pages can prerender. To let editors change the text, read it from an editable record. A sentence written directly in TSX still needs a code change.

## Build with SpacePress

[SpacePress](/spacepress) is a TypeScript framework for pages, content, and app logic. Spacefast runs the compiled app on managed WordPress. [Compare the roles of WordPress, SpacePress, and Spacefast](/wordpress-and-spacefast).

**Private beta.** Check **Team settings → Labs → SpacePress**. A team owner or admin can request access. Wait for the status to show **On** before publishing an app. Static files and Workers work without SpacePress.

### New project

Pick a [starter](/guides/starters) explicitly. This creates a Notes collection and a form that greets the visitor. The greeting doesn't save a note.

```bash
sf init field-school --template app
cd field-school
sf check
```

Open `sp/app/page.tsx` to see the page. Follow [the task app guide](/guides/recipes/spacepress-app) to save records.

### Existing Space

Start in the source directory that you already publish. Use [the mixed project guide](/guides/static-and-spacepress) to add an account page alongside HTML. Keep the existing Space link and check the preview before promoting it.

## SpacePress is managed on Spacefast

Spacefast manages WordPress core, the runtime, and its built-in capabilities. [Check compatibility](/wordpress-and-spacefast) if you depend on a plugin, theme, or PHP code. For an older Zero project, [identify your migration path](/guides/zero-migration) before changing files.

## Capabilities

- [Build pages](/pages), [edit content](/editor), or [run a store](/woocommerce).
- [Handle form submissions](/forms), [send email](/email), and [schedule work](/crons).
- [Choose storage](/database), [accept uploads](/object-storage), or [connect an external service](/connectors).
- [Preview a version](/channels), [collect feedback](/comments), and [roll back a release](/versions). Rolling back code does not restore database rows.

## Local workflow and scaffolding

[Inspect the project structure](/local-development) before running `sf dev`. Use `sf check` to validate the files and `sf publish --target preview` to test a hosted version. [Compare preview and live database behavior](/database).

## CLI, API, MCP, and SDK

### Apply saved runtime changes

#### CLI

```bash
sf apply --space quiet-harbor --wait
```

Reference: [CLI reference: sf apply](/cli/reference/apply#sf-apply)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/apply \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

Reference: [API reference: POST /v1/spaces/{spaceId}/apply](/api/reference/spaces/applyspaceruntimechanges)

#### MCP

```json
{
  "tool": "applySpaceRuntimeChanges",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: applySpaceRuntimeChanges](/api/reference/spaces/applyspaceruntimechanges)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const result = await client.post("/v1/spaces/{spaceId}/apply", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: {},
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/apply](/api/reference/spaces/applyspaceruntimechanges)
