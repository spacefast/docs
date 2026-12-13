---
title: Check a redesign before changing domains
description: Test redirects, missing pages, caching, and slow requests.
sidebar:
  order: 4
  label: Check routing
---

The workshop catalog moved from `/classes` to `/workshops`. Keep links in old newsletters working, including campaign parameters. Test in a copy of the project before [moving the domain](/guides/domain-move).

**Keep an old newsletter link working.**

> In a local copy, redirect /classes/night?utm_source=newsletter to /workshops/night/ and keep the query string. Check the matching rule with sf routing inspect and run sf check. Show me how to verify the redirect, the new heading and a real 404 for a missing workshop on a preview. Stop before publishing.

## Keep an old link working

Create `workshops/night/index.html` with a distinctive heading such as **Night photography**. Add this redirect to the project's existing config. For a new project, use the whole file.

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  redirects: [
    { source: "/classes/:slug", destination: "/workshops/:slug/", status: 301 },
  ],
});
```

```bash
sf check
sf routing inspect --url '/classes/night?utm_source=newsletter' --url /workshops/night/
```

Check which rule matches. Put the specific redirect ahead of broader rules. The incoming query follows a redirect when the destination has no query of its own and the rule has no [query matchers](/redirects#query-strings).

## Check a missing page

For a static site without a single-page app fallback, add a root `404.html`.

```html 404.html
<!doctype html>
<html lang="en">
<title>Workshop not found</title>
<h1>We couldn't find that workshop.</h1>
<a href="/">See the current schedule</a>
</html>
```

If you use the [Worker file router](/functions), paths outside those routes continue to static handling. A root `handler.ts` answers every unmatched path itself. In that case, return a `404` from its fallback. For example, put this after the known routes in the handler's `fetch` function.

```ts
if (new URL(request.url).pathname.startsWith("/api/")) {
  return Response.json({ error: "Unknown endpoint" }, { status: 404 });
}
return new Response('<h1>Page missing</h1><a href="/">Schedule</a>', {
  status: 404,
  headers: { "Content-Type": "text/html; charset=utf-8" },
});
```

## Trace the deployed response

[Publish a preview](/channels) and use the version URL. For a private preview, use an authorized browser's Network panel. For a public test version, set `SITE` to its HTTPS origin without a trailing slash and inspect the first response to each request.

```bash
curl -sS -D - -o /dev/null "$SITE/classes/night?utm_source=newsletter"
curl -sS -D - "$SITE/workshops/night/"
curl -sS -D - "$SITE/workshops/missing"
curl -sS -D - "$SITE/api/missing"
```

| Request | Expected response |
| --- | --- |
| Old newsletter link | `301` with a `Location` ending in `/workshops/night/?utm_source=newsletter` |
| New path | `200` and the workshop heading. If the page declares a canonical URL, it should point at the new public path. |
| Missing workshop | `404` and the custom page. Requesting `/404.html` directly returns `200` and doesn't test the fallback. |
| Missing API path | With the root handler above, `404` and JSON. Without an API handler, expect the site's ordinary fallback. |

If the response comes from the wrong page, confirm the version in **Versions**. Follow the [request lifecycle](/request-lifecycle) through matching redirects, static files, Worker routes, and fallback rules. A stale HTML file at the same path can hide a new handler.

## Find a slow or stale asset

1. Open the live test site over HTTPS. In the Network panel, reload the page and sort requests by duration. Record the slowest request's URL, time in UTC, status, transferred bytes, and waiting time.
2. Compare that URL on the live and version hostnames. Check `Cache-Control`, `ETag` when present, and which filename the HTML requests. A private preview can return `private, no-store` even when the public page is cacheable.
3. If an [immutable asset](/caching) changed at the same URL, give the new bytes a new content hash in the filename and update the HTML. For a file that must keep its name, review its [cache headers](/headers).
4. Match the request to [edge logs](/logs#edge-request-logs) by time, host, and path. A cache hit can skip the origin. For a slow app response, compare the origin request with runtime messages from the same version.

Replace `my-space` and `example.com` with the test Space and its hostname.

```bash
sf logs my-space edge --hostname example.com
sf logs my-space access --hostname example.com
sf logs my-space runtime
```

Change one thing, such as the [image dimensions](/performance), then reload under the same network and browser cache conditions. Compare the same request's time and bytes. Check that the new URL still loads after a normal reload.
