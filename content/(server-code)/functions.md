---
title: Workers
description: Run JavaScript for a route or framework build.
sidebar:
  order: 5
---

A Worker runs JavaScript or TypeScript on the server. Use one to [stream a response](/guides/streaming-ai), run a compatible npm package or render a page with a supported [framework](/guides/frameworks). A prebuilt page or image can be served directly.

For a workshop sign-up form, start with a [mutation](/actions). If a JavaScript endpoint needs the same app data, [call the query or mutation by name](#call-the-app-from-javascript). Spacefast runs both in the same Space.

There is one Worker per version. It can handle many paths. If a framework already uses the Worker, add the handler in that framework's routing system. Workers are available on every account. The CLI and config use the name `functions` in `sf functions` and `runtime.kind: "functions"`.

## Where the code lives

`sf publish` inspects your project tree and selects the first matching layout in this order:

| Layout | What it is | Route table |
| --- | --- | --- |
| `.open-next/worker.js` | An OpenNext build of a Next.js app | The build's classified routes, or the whole Space when the publish did not run the build |
| `handler.ts`, `handler.js`, `handler.mjs` | One hand-written Worker at the project root | The whole Space |
| `functions/` with at least one route module | A file router | Only the routes its files declare |
| `sp/app/**/route.ts` with `"use worker";` | App routes marked for the Worker | Merged with `functions/` into the same Worker. Conflicting routes fail `sf check` |

An OpenNext build takes precedence over a stray `handler.ts`. For a [route beside an app page](/http-routes), put `"use worker";` first in the route file. Worker code cannot import `spacepress/server` or your server action module. Call the action through `env.SPACE`.

Run `sf check` and `sf publish --target preview --dry-run --json`. Review the files, managed app, Worker and routing settings in the plan (`static`, `spacepress`, `worker` and `config`). [Check which route answers](/guides/route-checks) when a file, rewrite and server route overlap.

### Static files first, then the Worker

Under [default routing](/request-lifecycle), a matching file answers a page request before the Worker runs.

A root `handler.ts` claims every remaining path after matching files and app routes. Its response is final. To serve a custom 404 page, return HTML from the handler's fallback for browser requests, or use the `functions/` file router.

With the `functions/` file router, an unclaimed path never wakes the Worker. If no app page answers, Spacefast can serve your SPA `fallback`, then the nearest `404.html`, then the Spacefast error page. See [Redirects and rewrites](/redirects) and [Customization and error pages](/customization).

### The `functions/` file router

Each module's filename is its route, and the HTTP methods it exports are the methods it answers. Nothing is inferred from a module graph, so the route table is exact.

- functions/
  - index.ts
  - hello.ts
  - blog/
    - index.ts
  - haiku/
    - "[topic].ts"
  - posts/
    - "[...rest].ts"

| File | Route |
| --- | --- |
| `functions/index.ts` | `/` |
| `functions/hello.ts` | `/hello` |
| `functions/blog/index.ts` | `/blog` |
| `functions/haiku/[topic].ts` | `/haiku/:topic` |
| `functions/posts/[...rest].ts` | `/posts` and everything under it |

Route modules can use `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, or `.cjs`. Spacefast never routes files starting with `_` or `.`, `.d.ts` files, or `*.test.*` / `*.spec.*` files. A catch-all `[...rest]` must be terminal; Spacefast skips one in the middle of a path.

A path that exists for other HTTP methods answers `405` with an `Allow` header.

## Write a handler

A `functions/` route module exports one function per HTTP method, or a default export for every method. `context` carries `params`, `env`, and `ctx`, and a catch-all binds the remainder of the path as `params.splat`.

This route answers `GET` and `POST` at `/haiku/:topic`:

```ts functions/haiku/[topic].ts
export async function GET(request: Request, context: { params: Record<string, string> }) {
  return Response.json({ topic: context.params.topic });
}

export async function POST(request: Request) {
  const body = await request.json();
  return Response.json({ received: body }, { status: 201 });
}
```

A root Worker default-exports a handler object with a `fetch` method:

```ts handler.ts
export default {
  async fetch(request: Request, env: Record<string, string>): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/hello") return Response.json({ hello: "world" });
    return new Response("Not found", { status: 404 });
  },
};
```

The fallback above returns plain text `"Not found"` for every unknown path, including mistyped page URLs. Return an HTML page for browser requests or use `functions/` if the Space needs a custom 404 page. See [Static files first, then the Worker](#static-files-first-then-the-worker). You can also add a streaming AI route to any project with `sf add ai-route` ([`sf add`](/cli/reference/add#sf-add-recipe-directory)).

Requests and responses are standard Web `Request` and `Response` objects with no Spacefast wrapper.

> [!CAUTION]
> **HTTP `429` responses**
>
> Spacefast uses HTTP `429` for edge and platform rate limiting and can replace a Worker's `429` JSON response with a platform HTML page. Do not rely on your handler's response body or headers, including `Retry-After`, reaching the client on a `429`. See [HTTP status codes](/infrastructure/http-status-codes) for every platform-controlled status code.

## Call the app from JavaScript

A student searches for workshops. The Worker reads the search term from the request and calls `env.SPACE.action("findWorkshops", { term })`. The [query](/search-and-feeds#search-workshops) selects published titles and slugs. The Worker returns the result as JSON. [Build the endpoint](/guides/worker-actions) and check it against sample data in a preview.

Use `env.SPACE.action` for both named queries and mutations. Keep input validation, access checks and database writes in the app operation. A `"use worker"` route runs in JavaScript and cannot rely on the app's page-level `access` export. [Check who the caller is](/actions#check-which-visitor-the-worker-sees) before returning private data or accepting a write.

An [Ability](/abilities) lets a permitted caller discover the operation. For a `"use worker"` route, [build the app to generate the Worker types](/local-development#check-a-worker-build).

## Configure in `spacefast.config.ts`

Most projects need no `runtime` block because detection picks up `functions/`, `handler.ts`, and `.open-next/worker.js` automatically. Add `runtime` in `spacefast.config.ts` (or `sf.jsonc`) when you need a custom entry path or compatibility date:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  runtime: {
    kind: "functions",
    entry: "src/worker.ts",
    compatibilityDate: "2026-07-01",
  },
});
```

| Key | Type | Default | What it does |
| --- | --- | --- | --- |
| `entry` | string | detected | Path to the Worker entry module; naming a missing file fails the publish instead of falling back to static |
| `compatibilityDate` | `YYYY-MM-DD` | `2026-07-01` | Runtime semantics the Worker was built against, frozen per version |

The removed top-level `functions` config key fails publish with [`config_functions_key_removed`](/errors/config_functions_key_removed). Leftover `database` or `fetch` keys under `runtime` are ignored with a warning.

## Bindings on `env`

Spacefast injects your Space's variables and platform bindings onto `env`:

| Binding | What it does |
| --- | --- |
| `env.<VAR>` | Space and team [Environment variables](/environment-variables) |
| `env.SPACE` | Calls [queries and mutations](/actions#call-actions-from-workers) and [collection operations](/collections#read-collections-from-workers-and-use-worker-routes) in the same version. `env.SPACEPRESS` and `env.APP` remain aliases. |
| `env.CONNECTORS` | Calls declared [Connector roles](/connectors#call-from-workers) (`env.CONNECTORS.<role>.<tool>(args)` or `env.CONNECTORS.call(role, tool, args)`) |
| `env.DB` | Low-level [SQL interface](/database#direct-sql-from-workers-envdb) on the live version. It skips app access rules. Previews return `relay_forbidden` even for a read. |

For [object storage](/object-storage#use-storage-from-a-worker), publish your Worker with SpacePress and use `createSpaceServer(request, env).storage.objects` from `@spacefast/space/server`. Direct use of `env.STORAGE` is deprecated. A standalone Worker can still serve files published with the site.

Use `env.SPACE` to exercise the app's [isolated preview data](/database#how-a-space-gets-a-database).

Spacefast withholds these variable names from `env` rather than blanking them, so your code reads them as absent:

| Withheld names | Why |
| --- | --- |
| `DATABASE_URL`, `DATABASE_URI`, `MYSQL_URL`, `MYSQL_URI`, `MYSQL_DSN`, `POSTGRES_URL`, `POSTGRES_URI`, `POSTGRESQL_URL`, `POSTGRESQL_URI` | Database connection strings are withheld from Workers. |
| `SPACE` (when the version includes an app) | Reserved for `env.SPACE`. `sf check` and `sf publish` reject a colliding `SPACE` variable or binding |
| Names starting with `SPACEFAST_` or `ZERO_` | Reserved platform namespace |

## Outbound HTTP

`fetch()` works in every Worker. Reachability depends on whether the Space is claimed:

| Space | Reaches |
| --- | --- |
| Claimed | Any public HTTP or HTTPS host |
| Unclaimed | Trusted list only: `api.anthropic.com`, `api.openai.com`, `api.github.com`, `api.stripe.com`, `api.groq.com`, `api.mistral.ai`, `api.together.xyz`, `generativelanguage.googleapis.com`, `openrouter.ai` |

Requests to other hosts from an unclaimed Space return `403`. Claiming the Space opens outbound access immediately without republishing.

Outbound Worker requests leave from Cloudflare's shared network addresses, not from a dedicated IP for your Space. Upstream APIs that rate-limit by IP can count traffic from other Spaces against yours, and there is no fixed IP to add to an allowlist:

- Authenticate with your own API key so upstream limits apply per key instead of per IP.
- Retry `429` responses with backoff; if `Retry-After` exceeds the request window, return an error and retry from a later request or [cron run](/crons).
- Reuse public responses within the upstream service's caching rules. Keep private responses out of shared caches.
- Call public, secret-free APIs directly from the browser when cross-origin requests are allowed.

## Limits

| Limit | Value |
| --- | --- |
| Uncompressed compiled bundle | 24 MiB |
| Routes per version | 256 |
| Next cache seed, one entry | 2 MiB minus 8,192 bytes |
| Next cache seed, total | 8 MiB |

The 24 MiB bundle limit includes compiled JavaScript, embedded modules, and the JSON manifest that describes them. Every plan uses the same 24 MiB bundle limit. See [Limits](/limits) for full Space limits.

## Local development and logs

Run `sf dev` to try a `functions/` handler locally. For a `"use worker"` route, [check the build and use a preview](/local-development#check-a-worker-build). Run these checks from the project root.

```bash
sf check
sf publish --target preview --dry-run --json
```

For a direct publish, the dry run prepares the bundle and reports unsupported imports or syntax errors. If the project has a build command, the dry run shows the plan. Run `sf build` to validate the output and check that it includes the Worker entry or `functions/` routes.

### Verify the published handler

For the `functions/haiku/[topic].ts` example above, publish from the project directory. A direct publish returns `data.version.id`. A remote build returns `data.versionId`. This example uses `jq` to read either receipt and fetch the matching version.

```bash
version=$(sf publish --wait --json | jq -er '.data.version.id // .data.versionId') &&
  sf fetch /haiku/winter --verify "$version" --output winter.json
```

Open `winter.json` and check for `{"topic":"winter"}`. Version verification confirms which version served the request. The body tells you whether the handler returned the expected result. To follow requests as they arrive, run this in another terminal.

```bash
sf logs runtime --follow
```

Everything your Worker logs appears in the runtime log stream with the handler name and request ID on each line. Use [Edge Logs and app logs](/logs) to compare the request at the edge with what the handler logged, and [`sf functions`](/cli/reference/functions#sf-functions) in the CLI reference.

## CLI, API, MCP, and SDK

### Inspect Space runtime status

#### CLI

```bash
sf runtime status --space quiet-harbor
```

Reference: [CLI reference: sf runtime status](/cli/reference/runtime#sf-runtime-status-space)

#### API

```bash
curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/runtime \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/runtime](/api/reference/runtime/getspaceruntime)

#### MCP

```json
{
  "name": "getSpaceRuntime",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: getSpaceRuntime](/api/reference/runtime/getspaceruntime)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const runtime = await client.get("/v1/spaces/{spaceId}/runtime", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/runtime](/api/reference/runtime/getspaceruntime)
