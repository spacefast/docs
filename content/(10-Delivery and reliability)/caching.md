---
title: Caching
description: Control how browsers and the edge reuse responses.
sidebar:
  order: 3
  label: Caching and freshness
---

Public static files use one of three default cache policies. Protected responses, conditional routing, cache-bypass rules, and header overrides change that. To get a fresh response from the edge, republish.

## Default policies

Public static files use these defaults unless a cache-bypass rule, header override, or [no-cache rule](#responses-that-are-never-cached) applies:

| Policy | `Cache-Control` |
| --- | --- |
| Immutable | `public, max-age=31536000, immutable` |
| HTML | `public, s-maxage=600, max-age=0, must-revalidate` |
| Every other file | `public, s-maxage=86400, max-age=0, must-revalidate` |

In the last two policies, `max-age=0` makes browsers revalidate on every load, and the `ETag` turns unchanged requests into `304` responses. Shared caches keep HTML for 10 minutes and other files for 1 day, so visitors see a new publish as soon as the shared copy refreshes.

HTML always uses the 10-minute policy so a missed purge never leaves a page stale for long.

## Which files are immutable

A file receives the one-year immutable policy when either condition holds:

- **Its filename carries a content hash**: Detection is strict so version numbers and dates are not cached for a year by mistake.

| Filename | Immutable | Why |
| --- | --- | --- |
| `app.3f9c2d1a4b5e6f70.js` | Yes | Hex digest with both letters and digits |
| `index-DiwrgTda.js` | Yes | Chunk ID with uppercase and lowercase characters |
| `jquery-3.7.1.min.js` | No | Version number, not a digest |
| `photo_20240115.jpg` | No | Date |
| `hero-image1.jpg` | No | Counter |

- **It sits under a build output directory** and is not `.html`, `.htm`, `.php`, `.txt`, or `.xml`: `_next/static/`, `_app/immutable/`, `_nuxt/`, `_astro/`, and `_spacefast/platform/`.

Outside those directories, an unhashed file receives the one-day shared policy. Precompressed sidecars such as `app.js.gz` serve only at their literal URL and are never substituted for `app.js`.

## Configure caching in `spacefast.config.ts`

### Bypass the edge cache

Use `cache.bypass` in [`spacefast.config.ts`](/config-file) to serve matching requests fresh from origin instead of the edge cache:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  cache: {
    bypass: [
      { name: "fresh-api", match: { path: "/api/*" } },
      { name: "previews", match: { query: { preview: { op: "exists" } } } },
    ],
  },
});
```

You can also add cache-bypass rules without publishing via [`sf rules add`](/cli/reference/rules#sf-rules-add) (`--kind cache-bypass`) or the dashboard's [**Traffic Rules**](https://my.spacefast.com/?to=/:team/:space/rules) page. See [Traffic Rules](/traffic-rules) for the full match grammar and limits.

<a id="overriding-the-policy"></a>

### Override `Cache-Control` for browsers

A matching `Cache-Control` rule in [`spacefast.config.ts`](/config-file#redirects-rewrites-headers-and-traffic-rules) (or an optional `_headers` file) is sent verbatim to browsers:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  headers: [
    {
      source: "/data/catalog.json",
      headers: [{ key: "Cache-Control", value: "public, max-age=60" }],
    },
  ],
});
```

Publish emits a `header_cache_control_platform_managed` warning because custom `Cache-Control` headers apply to browser responses while shared edge caching stays platform-managed. See [Response headers](/headers).

## Responses that are never cached

| Response | `Cache-Control` |
| --- | --- |
| Anything on a protected Space, or served to an admitted visitor | `private, no-store` |
| Any URL carrying a share-link token in `?__=` | `private, no-store` |
| Any request that is not `GET` or `HEAD` | `private, no-store` |
| Any URL touched by a conditional routing rule | `no-store` |
| The `405` response | `no-store` |

The non-`GET` rule has no exceptions. Because the shared cache keys on host, path, and query without method, caching a `POST` response could replay it to a `GET`.

## Testing before promotion

Previews are private by default. An authenticated preview response uses `private, no-store`, so it cannot demonstrate the cache behavior of a public live response.

Before promotion, inspect the exact build output you intend to publish with [`sf routing inspect`](/cli/reference/routing#sf-routing-inspect):

```bash
sf routing inspect --routing ./dist --url https://example.com/path
```

Replace `./dist` with your build's publish root and repeat `--url` to match more URLs. This shows compiled custom header rules, not the complete runtime response or managed edge cache policy. See [Response headers](/headers).

[`sf routing compute`](/cli/reference/routing#sf-routing-compute) (`sf routing compute --space my-space`, or [`computeSpaceRouting`](/api/reference/spaces/computespacerouting) over HTTP) resolves routing with current variables for the ready pending version if one exists, otherwise the live version. It does not accept `--url` or select an arbitrary version. An authenticated request to a preview can inspect its response headers, while its private cache policy stays intentional.

To observe live edge caching, run [`sf promote`](/cli/reference/promote#sf-promote-version) (`sf promote <version>`) and request the public live URL without private access credentials. Run [`sf rollback`](/cli/reference/rollback#sf-rollback-version) (`sf rollback <version>`) if you need to return to an earlier version.

## Vary is not part of the cache key

The edge keys stored responses on **host, path, and query**. It does not read `Vary`.

Because of this, any URL touched by a routing rule with `Country=`, `Language=`, `Cookie=`, or `Agent=` serves `no-store` for every visitor, whether the condition matched or not. Give variants distinct URLs if you want them cached.

## What a publish does

Activating a new version points the Space's hostnames at it and purges the edge for every serving hostname. Purges clear a **whole hostname**; per-URL purges are unavailable because cache keys include query strings. Repeated publishes count toward your hourly publish budget and return [`rate_limited`](/errors/rate_limited) past the ceiling; see [Rate limits](/api/rate-limits).

Immutable version hostnames are not purged because their content never changes.

If a purge fails, HTML refreshes within 10 minutes and other files on the one-day policy refresh within 1 day. Files on the one-year policy — including unhashed files under the build output directories above — can stay cached for up to a year, so rename unhashed files under those directories whenever their content changes.

Browsers need no purge: `max-age=0` forces revalidation on navigation, so returning visitors pick up new versions as soon as the shared copy refreshes.

## Getting a fresh response

1. **Republish**

    A publish purges every serving hostname and is usually all you need.

2. **Check which version answered**

    Every response includes `X-Spacefast-Runtime: 1` and `X-Spacefast-Version`:

    ```bash
    curl -sI https://my-space.space.fast/ | grep -i x-spacefast
    ```

3. **Bypass the shared copy while comparing**

    Add a unique query parameter to hit a fresh cache key:

    ```bash
    curl -sI "https://my-space.space.fast/?cachebust=$(date +%s)"
    ```

4. **Open the version URL**

    Each retained, ready version has a fixed hostname serving its exact build regardless of what is live. See [Space URLs](/urls).

## Validators

Every `200` response carries a content-derived `ETag`, so republishing identical bytes produces the same tag. The edge answers conditional requests directly with `304` when nothing changed. Static responses carry no `Last-Modified` header.

## CLI, API, MCP, and SDK

### Inspect compiled routing rules for a version

#### CLI

```bash
sf routing inspect --routing ./dist --url /docs/old
```

Reference: [CLI reference: sf routing inspect](/cli/reference/routing#sf-routing-inspect)

#### API

```bash
curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions/ver_8c1d2e3f4a5b6c7d/routing-summary \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/versions/{versionId}/routing-summary](/api/reference/versions/getspaceversionroutingsummary)

#### MCP

```json
{
  "name": "getSpaceVersionRoutingSummary",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "versionId": "ver_8c1d2e3f4a5b6c7d"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: getSpaceVersionRoutingSummary](/api/reference/versions/getspaceversionroutingsummary)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const summary = await client.get("/v1/spaces/{spaceId}/versions/{versionId}/routing-summary", {
  path: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    versionId: "ver_8c1d2e3f4a5b6c7d",
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/versions/{versionId}/routing-summary](/api/reference/versions/getspaceversionroutingsummary)
