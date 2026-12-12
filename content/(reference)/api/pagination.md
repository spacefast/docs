---
title: Pagination
description: Walk cursor-paginated collections, check endpoint-specific limits, and handle lists that use another paging scheme
---

Cursor-paginated collections return `pagination.nextCursor` for the next request. The common default is 20 items per page (with a maximum of 100), storage objects default to 50, documentation search uses offsets, and some lists return their full result without pagination.

## Request

Cursor-paginated endpoints take two query parameters. These are the common defaults; check the endpoint's reference for exceptions.

| Parameter | Type | Default | What it does |
| --- | --- | --- | --- |
| `limit` | integer, 1 to 100 | 20 | How many items to return. |
| `cursor` | string, up to 4096 characters | none | The `nextCursor` from the previous page. |

Both can be omitted. The generated spec marks a defaulted `limit` as required, but the server applies the endpoint's default when it is absent. For example, [storage objects](/api/reference/spaces/listspacestorageobjects) default to 50 and accept cursors up to 2048 characters.

## Response

A cursor-paginated list adds a `pagination` object next to `data`.

```json
{
  "data": [],
  "pagination": {
    "nextCursor": "eyJjcmVhdGVkQXQiOiIyMDI2LTA4LTMxVDA5OjE0OjAyLjExMVoiLCJpZCI6InZlcl84YzFkIn0",
    "hasMore": true
  }
}
```

| Field | Type | What it means |
| --- | --- | --- |
| `nextCursor` | string or null | Pass it back as `cursor` for the next page. `null` when there is nothing after this page. |
| `hasMore` | boolean | Whether another page exists. |

Ordering belongs to the endpoint. Versions are newest first, while storage objects are in ID order. Keep that order when combining pages.

## Cursors are opaque

A cursor is an opaque continuation value. Do not parse it, build one, or store it as a durable bookmark. Pass back exactly what you got.

## Paginate through all results

Stop when `nextCursor` is `null`. Never re-send a cursor you have already used. If the response hands back the same cursor you sent, that's a broken page, not the end. Looping on it spins forever. Treat it as an error.

The same walk with curl and [the SDK](/api/sdk).

```bash curl
curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions?limit=50" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"

curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions?limit=50&cursor=eyJjcmVhdGVkQXQiOiIyMDI2LTA4LTMxVDA5OjE0OjAyLjExMVoiLCJpZCI6InZlcl84YzFkIn0" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

```ts SDK
async function allVersions(spaceId: string) {
  const versions = [];
  let cursor: string | undefined;
  const seen = new Set<string>();

  for (;;) {
    const page = await client.get("/v1/spaces/{spaceId}/versions", {
      path: { spaceId },
      query: { limit: 100, cursor },
    });
    versions.push(...page.data);
    if (!page.pagination.hasMore || page.pagination.nextCursor === null) break;
    if (seen.has(page.pagination.nextCursor)) throw new Error("Cursor repeated.");
    seen.add(page.pagination.nextCursor);
    cursor = page.pagination.nextCursor;
  }

  return versions;
}
```

The `sf` CLI does the same walk for you with `sf api GET <path> --paginate`, which streams every page as JSON Lines and fails when a cursor repeats.

## Other list shapes

`GET /v1/docs/search` pages by offset rather than by cursor. It takes `limit` (up to 25) and `offset`, and answers with `nextOffset` and `hasMore`.

Some lists do not paginate. For example, [Space domains](/api/reference/domains/listspacedomains) return the full set in one response. Other endpoints use their own continuation fields. Follow the response shape documented for the endpoint instead of assuming every list carries `pagination`.

## Filters compose with paging

Most lists accept their own filters alongside `limit` and `cursor`. `GET /v1/operations` takes `resourceType`, `resourceId`, and `spaceId`. `GET /v1/activity` takes `spaceId`, `code`, `actorType`, `actorId`, `since`, and `until`. `GET /v1/spaces/{spaceId}/versions` takes `gitCommitSha`. Keep the filters identical across a walk, since a cursor is only meaningful against the query that produced it.
