---
title: Move from Cloudflare Pages
description: Move Pages Functions, redirects, headers, and Wrangler settings.
slug: guides/migrate-from/cloudflare-pages
sidebar:
  order: 3
  label: Cloudflare Pages
---

Keep your pages, `_redirects` and `_headers`. Spacefast can read the build settings in `wrangler.toml`. Port Pages Functions to a [Worker](/functions) on the same Space.

**Plan the move from Pages Functions.**

> Read our Cloudflare Pages project and map each function to a Spacefast Worker route. Check middleware, catch-all paths and bindings. Identify which data operations need a managed query or mutation. Choose one route to test locally and compare its response with the original. Show me the plan before changing files or publishing.

## Move the website

1. **Create the Space**

    In the project directory, create an empty Space. Later publishes from this directory update it.

    ```bash
    sf spaces create --slug my-space
    sf share set --space my-space --level private
    ```

2. **Bring the environment variables**

    Export the project's variables as a dotenv file, then import it before the first build so the build can read them.

    ```bash
    sf env import .env --from cloudflare --space my-space
    ```

    A line with an empty value fails the import, and empty values aren't supported. Remove the line, or give the variable a real value. See [Environment variables](/environment-variables).

3. **Publish the project**

    Run `sf publish --space my-space` in the project and let Spacefast build it, or publish the output folder you deploy today.

    ```bash
    sf publish --space my-space
    ```

    To build on every push instead, connect the repository with [Publish from Git](/git).

4. **Rewrite your functions**

    Move each Pages function to the [Worker file router](/functions#the-functions-file-router). See the next section.

5. **Check visitor access**

    For a public site, [set access to Public](/share#make-a-space-public), then open the homepage and a deep link while signed out. For a private site, first confirm neither address shows the page while signed out. Then open a [viewer link](/share#create-a-share-link) that covers both paths and confirm they load.

6. **Point your domain**

    Add the domain to the Space and add the DNS records it asks for. Delete the old address records, because a leftover record blocks verification. If a proxy sits in front of the hostname, check that it does not block the HTTP validation request. Spacefast issues the certificate once DNS points at it. See [Custom domains](/domains) and [TLS certificates](/domains/tls-certificates).

    Once the certificate is active, repeat both checks on your custom domain.

## What carries over

| From Cloudflare Pages | On Spacefast |
| --- | --- |
| `_redirects` and `_headers` files | Supported as optional migration files and applied as routing and header rules |
| `wrangler.toml` build settings | Read after framework detection, and they override the detected build command and output directory |
| Environment variables | Imported from a dotenv export with `sf env import --from cloudflare` |

Once the project runs on Spacefast, you can move build, redirect, rewrite, and header rules into `spacefast.config.ts` (see [Project configuration](/config-file), [Redirects and rewrites](/redirects), and [Response headers](/headers)):

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  headers: [{ source: "/assets/*", headers: [{ key: "X-Frame-Options", value: "DENY" }] }],
});
```

## Workers

For a site with static pages, choose one of these [Worker](/functions) layouts.

- **A `functions/` folder** is a file router. A module's file name is its route. It exports one function per HTTP method, such as `GET` or `POST`, or a default export that answers every method. Each one takes `(request, context)`, with route parameters on `context.params`.
- **A root `handler.ts`**, `handler.js`, or `handler.mjs` default-exports an object with a `fetch` method and answers the whole Space.

If your framework already runs in a Worker, use its own routing system. Each version has room for one Worker. Check these differences when porting a route.

| Rule | On Spacefast |
| --- | --- |
| Catch-all routes | `[...rest].ts`, and only as the last segment |
| Files starting with `_` | Never routed. A `_middleware.ts` does nothing |
| Bindings on `env` | Map secrets to [environment variables](/environment-variables) and move database operations into [queries and mutations](/actions). Call them from a [Worker](/guides/worker-actions). |

Requests and responses are the standard `Request` and `Response`, so code inside a handler that uses only those usually needs little change.

## What does not carry over

- **`cloudflare-cdn-cache-control`** and the other CDN-specific cache headers are rejected with `header_cdn_cache_unsupported`. Spacefast manages shared caching. `Cache-Control` still applies to browsers. See [Caching](/caching).
- **`_routes.json`** and the `.wrangler` folder are dropped at publish. See [what gets uploaded](/publish#what-gets-uploaded).
- **Features Spacefast cannot convert** are flagged at publish. Move them to a supported equivalent, or pass `--allow-unsupported-platform-features` to publish without them.
