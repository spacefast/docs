---
title: Building on Spacefast
description: Pick files, a framework, a managed app or a mix.
sidebar:
  order: 5
  label: Choose how to build
---

Start with what the project needs to do. A [Next.js, Astro or Nuxt project](/guides/frameworks) can run on its own. If you already have one, keep it. For a new full-stack app with accounts, editable records or private uploads, start with [SpacePress](/spacepress).

For a workshop site, keep the poster in HTML, let instructors edit the schedule and give each student a private list of reservations. All three can share a domain and a [Space](/spaces).

Spacefast manages [SpacePress](/spacepress) for app features such as editable content, accounts, records and files. You’ll see its name in imports, generated types and runtime diagnostics.

## Choose a starting point

| What changes? | What to use |
| --- | --- |
| You publish a new page or replace images. | [Static files](/guides/recipes/html) or your [framework's build output](/guides/frameworks). |
| A visitor opens a menu, filters a gallery, or runs a calculator. | Browser JavaScript alongside the HTML. |
| A client needs a private link to the same page. | [Space access](/share). You can leave the page static. |
| An editor needs to update copy without a code release. | [Collections](/collections) and a [page](/pages) that displays the schedule. |
| A student signs in and sees their own bookings. | [Sign in with Spacefast](/users) for app users, a [database table](/tables), and [access rules](/protect-pages). |
| A server request needs a JavaScript package or a streaming response. | A [Worker](/functions) on that path. |

### Keep your frontend or start fresh?

| Starting point | Pick this when | Check before you publish |
| --- | --- | --- |
| [HTML and an account page](/guides/static-and-spacepress) | Only one path needs sign-in. | A file at the same path can hide the new route. Try it signed out. |
| [Astro and Collections](/guides/astro-content) | Editors change content while you control the design. | Build-time reads need a rebuild. Read at request time if a published edit must appear immediately. |
| [Next.js](/guides/recipes/next) | An existing app uses server rendering or Route Handlers. | Publish from the project root. Exporting only static files leaves out the server. |
| [A new booking app](/guides/workshop-booking) | You need editable workshops and private reservations together. | Check with two accounts. Neither student should see the other’s bookings. |
| [Connectors and a private dashboard](/guides/private-dashboard) | A service you use already holds the data. | Limit which operations and accounts the dashboard can use. Test with a viewer account. |

If you already use Next.js or Astro, publish from the project root for supported server features. You can also publish the output folder alone for static delivery. The `next` and `astro` starter templates create a framework **with** a managed app. An existing standalone project can skip those templates.

Give each URL one owner. For example, Next.js can own the homepage while the managed app owns the workshop schedule and booking form. When framework rendering uses the version’s Worker, keep JavaScript endpoints in that framework. [See a mixed Next.js project](/guides/next-managed).

Try the [guestbook](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/spacepress-comments) to see a single form and server action. The [walking journal](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/spacepress-kitchen-sink) adds editor updates, reader reports and a JSON endpoint. [Compare frontend examples](/guides/frameworks#try-a-working-project) if you already use Next.js or Astro.

A static page can fetch live data. The file stays the same while the API response changes. Keep secrets and decisions about which records a visitor may read on the server.

Already using a SpacePress layout? Write a basic Terms page in TSX to reuse its header and styles. Eligible fixed pages can prerender. To let editors change the text, read it from an editable record. A sentence written directly in TSX still needs a code change.

<a id="build-with-spacepress"></a>

## Build an app

Write pages and server actions in TypeScript. Use the built-in ORM to work with the [database](/database). Spacefast manages [the framework and WordPress runtime](/wordpress-and-spacefast), including the editor. You can also publish static files and Workers on their own.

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

<a id="spacepress-is-managed-on-spacefast"></a>

## Bringing an existing project?

[Check compatibility](/wordpress-and-spacefast) if you depend on a plugin, theme, or PHP code.

## Share the application rules

Use a [query to read or a mutation to make a change](/actions). Expose an [Ability](/abilities) when an agent or client needs to discover an allowed operation. A [Worker can call the same operation](/guides/worker-actions). Check which identity reaches it and keep the access rules beside the data.

## Capabilities

- [Build pages](/pages) or [edit content](/editor).
- [Handle form submissions](/forms), [send email](/email), and [schedule work](/crons).
- [Choose storage](/database), [accept uploads](/object-storage), or [connect an external service](/connectors).
- [Preview a version](/channels), [collect feedback](/comments), and [roll back a release](/versions). Rolling back code does not restore database rows.

## Local workflow and scaffolding

[Inspect the project structure](/local-development) before running `sf dev`. Use `sf check` to validate the files and `sf publish --target preview` to test a hosted version. [Compare preview and live database behavior](/database).

## CLI, API, MCP, and SDK

### Apply saved runtime changes

Use this after a settings change that requires a runtime update. The operation applies the saved settings to the Space. To send new source files or a changed schema, [publish a version](/publish).

#### CLI

```bash
sf apply --space quiet-harbor --wait
```

Reference: [CLI reference: sf apply](/cli/reference/apply#sf-apply)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/apply \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: POST /v1/spaces/{spaceId}/apply](/api/reference/spaces/applyspaceruntimechanges)

#### MCP

```json
{
  "name": "applySpaceRuntimeChanges",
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
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/apply](/api/reference/spaces/applyspaceruntimechanges)
