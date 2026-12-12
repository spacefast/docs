---
title: Request lifecycle
description: The order Spacefast evaluates DNS, edge traffic rules, cache, routing, static files, Workers, and response headers
---

Spacefast evaluates DNS, edge traffic rules, edge cache, routing rules, static files, and dynamic handlers in a fixed order. Response headers apply on the way out. Knowing this order tells you which rule wins when two features match the same URL.

Stages run in this order. Each branch shows the next stage or the response that ends the request.

1. **[DNS and hostname resolution](#dns-and-hostname-resolution)**
   - Then: Traffic rules
2. **[Traffic rules](#traffic-rules)** (firewall and cache bypass)
   - Firewall block or challenge: Return block or challenge
   - Allowed: Edge cache
3. **[Edge cache](#edge-cache)** (public `GET`/`HEAD`, not bypassed)
   - Hit: Return cached response
   - Miss or bypassed: Redirects, rewrites, and proxies
4. **[Redirects, rewrites, and proxies](#redirects-rewrites-and-proxies)**
   - Redirect (`301`/`302`/`303`/`307`/`308`): Apply response headers
   - A proxy (`200` to an external URL), a local rewrite or a request with no matching rule continues to access control.
5. **[Access control](#access-control)** (protected Spaces)
   - Denied: Return sign-in or 403
   - For an allowed proxy request, fetch the upstream response and apply response headers.
   - Other allowed requests continue to the static file check.
6. **[Static file match](#static-file-match)**
   - Matched `GET`/`HEAD`: Apply response headers
   - Miss or worker-first route: Worker or app handler
7. **[Worker or app handler](#worker-and-app-handler)**
   - Handled: Apply response headers
   - No route match: 405, SPA fallback, or 404
8. **[405, SPA fallback, or 404](#method-check-spa-fallback-and-404)**
   - Then: Apply response headers
9. **[Apply response headers](#response-headers)**
   - Then: Return response
10. **Return response**

Example requests traced through those stages:

| Example | Request | Stages evaluated | Result | Notes |
| --- | --- | --- | --- | --- |
| Cache hit | `GET /` | DNS and hostname resolution → Traffic rules → Edge cache → Return cached response | `200` Cached response | A public `GET` the edge already holds in its shared cache. The edge returns the copy immediately. |
| Static file | `GET /about` | DNS and hostname resolution → Traffic rules → Edge cache → Redirects, rewrites, and proxies → Access control → Static file match → Apply response headers → Return response | `200` Published file | A cache miss on a public Space, with no routing rule in the way. The published file answers, and header rules apply on the way out. |
| Worker | `GET /hello` | DNS and hostname resolution → Traffic rules → Edge cache → Redirects, rewrites, and proxies → Access control → Static file match → Worker or app handler → Apply response headers → Return response | `200` Worker response | No published file matches the path, so Spacefast dispatches the request to the Space's Worker. |
| Redirect | `GET /blog` | DNS and hostname resolution → Traffic rules → Edge cache → Redirects, rewrites, and proxies → Apply response headers → Return response | `301` Redirect | The first matching rule is a redirect. Redirects answer without checking the static file table. |
| Proxy | `GET /api/orders` | DNS and hostname resolution → Traffic rules → Edge cache → Redirects, rewrites, and proxies → Access control → Fetch upstream origin → Apply response headers → Return response | `200` Upstream response | The rule points to an external URL. Spacefast checks access to `/api/orders` before contacting the upstream server. |
| Protected | `GET /reports` | DNS and hostname resolution → Traffic rules → Edge cache → Redirects, rewrites, and proxies → Access control → Return sign-in or 403 | `403` Access page | A protected Space and a visitor without a grant. Protected Spaces skip the shared cache, and the access check answers before any file or handler runs. |
| Firewall block | `GET /wp-login.php` | DNS and hostname resolution → Traffic rules → Return block or challenge | `403` Blocked at the edge | A firewall rule with the `block` action matches. The edge answers before the request reaches the Space. |
| 404 / SPA | `GET /missing` | DNS and hostname resolution → Traffic rules → Edge cache → Redirects, rewrites, and proxies → Access control → Static file match → Worker or app handler → 405, SPA fallback, or 404 → Apply response headers → Return response | `404` Not found page | No rule, file, or Worker route matches. A configured or inferred SPA fallback answers `200`; otherwise the nearest `404.html` answers. A path that exists for another HTTP method gets `405`. |

## DNS and hostname resolution

DNS routes your custom domain or `space.fast` hostname to Spacefast's edge, which maps it to a Space and target version (live, immutable version, or branch preview). Host-level redirects, such as `www` to the apex domain, run here before Spacefast evaluates Space content. See [Custom domains](/domains) and [URLs and hostnames](/urls).

## Traffic rules

Firewall rules evaluate first at the edge and can `block` or `challenge` a request before it reaches your Space. Edge traffic protection can also return HTTP `429` for excessive visitor traffic; see [Rate limiting](/traffic-rules#edge-rate-limiting-429-vs-capacity-599-and-challenges-403) (management API calls follow a separate budget returning [`rate_limited`](/errors/rate_limited)). Cache-bypass rules decide whether a request skips the edge cache and goes straight to the Space. When you enable edge placement (`placement.edge`), eligible redirects and headers also run at the edge. See [Traffic Rules and firewall](/traffic-rules).

## Edge cache

For public `GET` and `HEAD` requests that no cache-bypass or no-store rule excludes, the edge checks its shared cache, keyed on host, path, and query string. A hit returns immediately, including `304` answers to conditional `ETag` requests. Protected Spaces, non-`GET`/`HEAD` requests, share-link tokens, and URLs touched by conditional routing rules skip shared caching. See [Caching](/caching).

## Redirects, rewrites, and proxies

On a cache miss, Spacefast evaluates compiled rules in order (`_redirects` first, then `redirects`, then `rewrites` from [`spacefast.config.ts`](/config-file) or `sf.jsonc`), and the first match wins. Redirects and proxies answer without checking the static file table. Rewrites and `404` rules yield to an existing static file unless you set `force`. Test rule evaluation locally before publishing with [`sf routing inspect`](/cli/reference/routing#sf-routing-inspect), and see [Redirects and rewrites](/redirects).

## Access control

On protected Spaces, Spacefast checks grants (team membership, invited people, share links, passwords, or SSO) before serving files, proxies, storage, or dynamic handlers. For a local rewrite, both the requested path and the destination must allow access. For a proxy, Spacefast checks the requested path before it contacts the upstream server. Public Spaces skip this step. See [Share and access](/share).

## Static file match

Spacefast looks up the effective path in the version's published file table, applying clean URLs and folder `index.html` resolution. Unless a Worker route runs ahead of static assets, a matching file answers `GET` and `HEAD` directly. Requests with another HTTP method against an existing static path record `Allow` so Spacefast returns `405` instead of `404` if nothing else handles them. See [Publishing](/publish) and [Redirects and rewrites](/redirects).

## Worker and app handler

If no static file answered (or a route runs worker-first), Spacefast dispatches matching paths to the Space's app handler or Worker (`functions/`, a root `handler.ts`, or a framework worker). Dynamic routes receive the standard `Request` and return a `Response`, with access to environment variables, database, and connectors. See [Workers](/functions) and [Build](/build).

## Method check, SPA fallback, and 404

If a static file or Worker route matched the path for a different HTTP method, Spacefast returns `405 Method Not Allowed` with an `Allow` header. Otherwise, non-asset misses serve the configured or inferred SPA fallback (`200`), or walk upward from the request directory for the nearest `404.html`. If none exists, Spacefast renders its default `404` page. See [Customization and error pages](/customization).

## Response headers

On the way out, Spacefast applies every matching header rule from dashboard settings, [`spacefast.config.ts`](/config-file#redirects-rewrites-headers-and-traffic-rules) (or `sf.jsonc`), and `_headers`, matched against the visitor's original request path rather than a rewritten path. Spacefast attaches default `Cache-Control` and `ETag` headers here unless your rules override them. See [Response headers](/headers) and [Caching](/caching).
