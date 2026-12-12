---
title: Workers
description: Add JavaScript or TypeScript handlers beside your static files.
sidebar:
  order: 4
  label: Workers
---

Workers run JavaScript or TypeScript on the server. Use one to [stream a response](/guides/streaming-ai) or run a compatible npm package. For a booking form that reads and writes [Space DB](/database), a [server action](/actions) is enough.

You can combine both in one Space. A Worker can [call an action to count a student's bookings](/actions#check-which-visitor-the-worker-sees) or [read the workshop catalog](/collections#read-collections-from-workers-and-use-worker-routes). Workers are available on every account. The CLI and config use the name `functions` in `sf functions` and `runtime.kind: "functions"`.

## Where the code lives

`sf publish` inspects your project tree and selects the first matching layout in this order:

| Layout | What it is | Route table |
| --- | --- | --- |
| `.open-next/worker.js` | An OpenNext build of a Next.js app | The build's classified routes, or the whole Space when the publish did not run the build |
| `handler.ts`, `handler.js`, `handler.mjs` | One hand-written Worker at the project root | The whole Space |
| `functions/` with at least one route module | A file router | Only the routes its files declare |
| `sp/app/**/route.ts` with `"use worker";` | App routes marked for the Worker | Merged with `functions/` into the same Worker. Conflicting routes fail `sf check` |

An OpenNext build takes precedence over a stray `handler.ts`. For a [route beside an app page](/http-routes), put `"use worker";` first in the route file. Worker code cannot import `spacepress/server` or your server action module. Call the action through `env.SPACE`.

Run `sf publish --dry-run --json` to inspect the four build slots (`static`, `spacepress`, `worker`, and `config`).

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

The fallback above returns plain text `"Not found"` for every unknown path, including mistyped page URLs. Return an HTML page for browser requests or use `functions/` if the Space needs a custom 404 page; see [Static files first, then the Worker](#static-files-first-then-the-worker). You can also add a streaming AI route to any project with `sf add ai-route` ([`sf add`](/cli/reference/add#sf-add-recipe-directory)).

Requests and responses are standard Web `Request` and `Response` objects with no Spacefast wrapper.

> [!CAUTION]
> **HTTP `429` responses**
>
> Spacefast uses HTTP `429` for edge and platform rate limiting and can replace a Worker's `429` JSON response with a platform HTML page. Do not rely on your handler's response body or headers, including `Retry-After`, reaching the client on a `429`. See [HTTP status codes](/infrastructure/http-status-codes) for every platform-controlled status code.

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

Do not use the removed top-level `functions` config key; it fails publish with [`config_functions_key_removed`](/errors/config_functions_key_removed). Every Worker receives `env.DB` and outbound `fetch()` automatically; leftover `database` or `fetch` keys under `runtime` are ignored with a warning.

## Bindings on `env`

Spacefast injects your Space's variables and platform bindings onto `env`:

| Binding | What it does |
| --- | --- |
| `env.<VAR>` | Space and team [Environment variables](/environment-variables) |
| `env.DB` | Runs [direct SQL on Space DB](/database#direct-sql-from-workers-envdb) on the live version. `env.DB.prepare(sql).bind(...).all()` uses MySQL syntax and skips ORM access rules. |
| `env.SPACE` | Calls [Spacefast Collections](/collections#read-collections-from-workers-and-use-worker-routes) and [server actions](/actions#call-actions-from-workers) in the same version. The generated `sp/_generated/worker.d.ts` provides types. `env.SPACEPRESS` and `env.APP` remain aliases. |
| `env.STORAGE` | Reads and writes runtime [Object storage](/object-storage) (`.upload(file, { public })`, `.get(id)`, `.delete(id)`) |
| `env.CONNECTORS` | Calls declared [Connector roles](/connectors#call-from-workers) (`env.CONNECTORS.<role>.<tool>(args)` or `env.CONNECTORS.call(role, tool, args)`) |

> [!NOTE]
> **`env.DB` works only on the live version**
>
> A preview returns `relay_forbidden` even for a `SELECT`. Use `env.SPACE` to exercise the app's [isolated preview data](/database#how-a-space-gets-a-database). Test direct SQL on a separate test Space's live version.

Spacefast withholds these variable names from `env` rather than blanking them, so your code reads them as absent:

| Withheld names | Why |
| --- | --- |
| `DATABASE_URL`, `DATABASE_URI`, `MYSQL_URL`, `MYSQL_URI`, `MYSQL_DSN`, `POSTGRES_URL`, `POSTGRES_URI`, `POSTGRESQL_URL`, `POSTGRESQL_URI` | Workers reach the database through `env.DB` only |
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
- Cache upstream responses in `env.DB` to avoid repeat calls.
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

Run `sf dev` to try the handler locally. Stop the dev server before running the following checks, or open a second terminal at the project root.

```bash
sf check
sf publish --dry-run --json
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

Everything your Worker logs appears in the runtime log stream with the handler name and request ID on each line. See [Logs](/logs) for filters, retention, and paging, and [`sf functions`](/cli/reference/functions#sf-functions) in the CLI reference.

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
