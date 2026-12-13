---
title: WordPress and the Content API
description: Open the editor, call the REST API, and sync content.
sidebar:
  order: 8
  label: WordPress tools
---

Use [collections](/collections) to let staff publish workshops inside the Space. Open the [editor](/editor) for a manual change or use the WordPress REST API for an integration. If staff already publish on a separate WordPress site, [read its posts during a repository build](#build-from-an-external-wordpress-site).

Spacefast manages SpacePress and WordPress, including the block editor, custom fields, background jobs, and redirects. Check [plugin, theme, PHP, and SSH restrictions](/wordpress-and-spacefast) before moving an existing site.

## Open SpacePress Admin and one-use sign-in links

SpacePress Admin (`/wp-admin/new/`) uses the WordPress block editor, typed REST fields, and the access rules from your schema. Classic `/wp-admin/` stays available for core WordPress screens, **Comments** moderation, Media Library, Site Editor, and WooCommerce settings (plugin/theme install screens, the Customizer, and file editors stay disabled).

- **Real-time collaborative editing:** Spacefast enables managed Gutenberg real-time collaboration on eligible documents so editors with edit access share one live draft and see each other's cursors and edits. While people have a context document open in the editor, agent writes via `POST /wp/v2/pages/{id}` return `409 content_context_live_editing`; retry after they finish.
- **Custom admin screens (`adminScreen()`):** Export `adminScreen()` definitions from `sp/` to add typed `DataViews` tables, grids, or lists and `DataForm` forms directly inside SpacePress Admin, wired to your queries and actions.

Two API endpoints mint one-use sign-in URLs for the editor:

| Operation | Route | Auth and behavior |
| --- | --- | --- |
| [`launchSpaceContentAdmin`](/api/reference/spaces/launchspacecontentadmin) | `POST /v1/spaces/{spaceId}/content/admin-session` | Session cookie auth. Returns a one-use launch URL; `screen` picks `"collections"` or `"users"`, `path` picks a classic `/wp-admin/` screen, and an empty body opens classic WordPress |
| [`createSpaceContentAdminLink`](/api/reference/spaces/createspacecontentadminlink) | `POST /v1/spaces/{spaceId}/content/admin-link` | Requires `spaces:write`. Returns a one-use link expiring in 10 minutes that opens a confirmation button and signs in the person behind the credential (signed-in user or team API key creator). An empty body opens the collections screen |

```bash
curl -X POST "https://api.spacefast.com/v1/spaces/$SPACE_ID/content/admin-link" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"screen":"collections"}'
```

## Call your Space's WordPress REST API

You can call a Space's WordPress REST endpoints in two ways: proxied through the Spacefast management API, or directly against the Space hostname with a short-lived bearer token.

### Option 1: Proxy through the Spacefast API

[`requestSpaceContentRest`](/api/reference/spaces/requestspacecontentrest) (`POST /v1/spaces/{spaceId}/content/rest`) sends a relative WordPress REST request as the authenticated actor. Reads require `spaces:read`, mutations require `spaces:write`, and WordPress enforces its own endpoint permissions. The response returns the WordPress status code, headers (including pagination headers), and JSON body.

```bash
curl -X POST "https://api.spacefast.com/v1/spaces/$SPACE_ID/content/rest" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"method":"GET","path":"/wp/v2/posts?per_page=10"}'
```

`requestSpaceContentRest` supports `GET`, `POST`, `PUT`, `PATCH`, and `DELETE`, JSON `body` payloads, and `upload` objects for uploading media attachments through WordPress REST.

### Option 2: Call the Space host directly with a REST token

For external apps, scripts, or CI jobs that talk straight to your Space's hostname, mint a short-lived bearer token scoped to a Space machine credential with [`createSpaceRestApiToken`](/api/reference/spaces/createspacerestapitoken). The endpoint is `POST /v1/spaces/{spaceId}/zero/token` (it keeps the `/zero/token` wire path for compatibility):

```bash
curl -X POST "https://api.spacefast.com/v1/spaces/$SPACE_ID/zero/token" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"credentialId":"mcred_xxxxxxxx","ttlSeconds":300}'
```

Send the returned bearer token only to the returned `endpoint`, and keep it out of logs and chat. The Space re-checks the machine credential's Grant on every request. With a valid token, you can call:

- **Core and collection REST endpoints:** `/wp-json/wp/v2/...`
- **[SpacePress actions](/actions)** use `/wp-json/spacepress/v1/actions/<name>`. Queries accept `GET` or `POST`. Mutations require `POST`.
- **[WordPress Abilities](#platform-and-app-abilities)** use `/wp-json/wp-abilities/v1/abilities/<name>/run`. The method depends on the Ability.

### Read private media attachments

Fetch private WordPress media bytes through [`getSpaceContentMedia`](/api/reference/spaces/getspacecontentmedia) (`GET /v1/spaces/{spaceId}/content/media/{attachmentId}`). Pass `?size=<image-size>` to request a WordPress image size. Spacefast checks Space ownership and WordPress read permissions and returns `Cache-Control: private, no-store`.

## WordPress Abilities and generated typed clients

### Platform and app Abilities

SpacePress compiles your exported `query()`, `mutation()`, collection, table, and global operations into WordPress Abilities. Use the full Ability name on the Space host, such as `GET /wp-json/wp-abilities/v1/abilities/test-directory/find-workshops/run` for the `findWorkshops` query in an app named `test-directory`.

Check the Ability's annotations. Read-only Abilities require `GET`. An Ability marked both destructive and idempotent requires `DELETE`. Use `POST` for the rest.

Every Space runtime also publishes built-in platform Abilities (`zero-wp-users` and `zero-storage`). Inspect their schemas and required WordPress capabilities with [`listSpaceZeroAbilities`](/api/reference/spaces/listspacezeroabilities) (`GET /v1/spaces/{spaceId}/zero/abilities`), and read the live compiled content model revision with [`getSpaceZeroContentModel`](/api/reference/spaces/getspacezerocontentmodel) (`GET /v1/spaces/{spaceId}/zero/content-model`). Both endpoints keep the `/zero/` path segment for API compatibility.

### Generated TypeScript client, React hooks, and Astro loaders

[Read a collection in Astro](/guides/astro-content) using a public query. Compare a static page with a page that runs the query on every request.

To [connect a React frontend](/guides/react-frontend), run the SpacePress compiler locally. Look for the typed clients under `sp/_generated/client/`. Running `sf check` alone does not generate them.

- **`sp/_generated/client/index.ts`:** Exports `createClient({ url })` for typed CRUD queries, pagination, live subscriptions, and server actions against `/wp-json`. On SpacePress-rendered pages, `createClient()` reads the site's REST root and nonce automatically; external callers authenticate with an application password, a SpacePress Identity bearer token, or a cookie nonce.
- **`sp/_generated/client/react.ts`:** Exports `createHooks(React)` returning `useQuery()` and `useMutation()` (with optimistic updates and rollback) for React 18+ or Preact.
- **Astro loaders.** If your project already uses `@spacepress/astro`, choose `spLoader` to read a collection at build time or `spLiveLoader` to read it on request. You can also [call a public query with `fetch`](/guides/astro-content#build-a-static-program) and [use the Spacefast adapter for live reads](/guides/astro-content#read-the-same-query-on-each-request) without installing a content loader.

## Content sync and source conversions

These operations apply to existing Spaces with managed Content documents linked to source files. [Compare both sides of a conflict](/content-sync#resolve-a-conflict-in-an-existing-managed-document) or [convert an eligible component into blocks](/guides/editable-page#convert-an-existing-component-document). For a new SpacePress app, [bind a collection to Markdown](/content-sync#bind-guides-to-markdown-files).

| Operation | Route | What it does |
| --- | --- | --- |
| [`getSpaceContentSyncStatus`](/api/reference/spaces/getspacecontentsyncstatus) | `GET /v1/spaces/{spaceId}/content/sync` | Lists acknowledged source changes, open conflicts, and linked build and live-version status |
| [`reconcileSpaceContentSync`](/api/reference/spaces/reconcilespacecontentsync) | `POST /v1/spaces/{spaceId}/content/sync/reconcile` | Merges changes to one bound Markdown or HTML file against its WordPress document using the stored common base, returning the new ledger and any text to write back |
| [`acknowledgeSpaceContentSync`](/api/reference/spaces/acknowledgespacecontentsync) | `POST /v1/spaces/{spaceId}/content/sync/acknowledge` | Closes a prepared source write (`format: "spacefast.content-sync-ack"`) after the caller lands the bytes, failing if the ledger moved on |
| [`getSpaceContentSourceConflict`](/api/reference/spaces/getspacecontentsourceconflict) | `GET /v1/spaces/{spaceId}/content/sync/{bindingId}` | Returns the common base, current source, and current WordPress revisions needed to resolve a conflict |
| [`resolveSpaceContentSourceConflict`](/api/reference/spaces/resolvespacecontentsourceconflict) | `POST /v1/spaces/{spaceId}/content/sync/resolve` | Saves the chosen revision only while both source and WordPress still match the supplied revisions, then queues a source commit and build |
| [`convertSpaceContentSource`](/api/reference/spaces/convertspacecontentsource) | `POST /v1/spaces/{spaceId}/content/conversions` | Converts a code-authored document to editable WordPress blocks while keeping the original code in source history |

## WP-CLI, app environment, and runtime apply

Manage your Space's WordPress runtime from the CLI without SSH access:

```bash
sf env print
sf env print --format dotenv
sf wp option get blogname
sf wp cache flush
sf runtime status
sf wp --mode limited core version
sf apply
```

- **[`sf env print`](/cli/reference/env#sf-env-print):** Prints scoped Space, SpacePress, and WordPress environment variables with secrets masked by default. Pass `--reveal` to print plaintext values or `--format dotenv` for dotenv output.
- **[`sf wp`](/cli/reference/wp#sf-wp) and [`runSpaceWpCliCommand`](/api/reference/spaces/runspacewpclicommand) (`POST /v1/spaces/{spaceId}/wp-cli`):** Runs allowlisted WP-CLI commands against your Space's WordPress (or a local WordPress install with `--local` / `--path`), writing every remote run to the Space's [activity log](/activity).
  - **Allowed:** `core version`, `option get`/`list`, `post`/`term`/`user` `get`/`list`, `plugin`/`theme` `list`/`status`, `rewrite list`/`flush`, `cache flush`, `transient get`/`delete`, `cron event list`/`run`, `site list`, and `spacepress *`.
  - **Refused (`wp_cli_command_not_allowed`):** Arbitrary execution (`eval`, `eval-file`, `shell`), direct database or config access (`db`, `config`), plugin, theme, or user writes (`plugin install`, `theme install`, `user create`), and unsafe global flags (`--exec`, `--require`, `--ssh`, `--http`, `--extra-php`, `--config`, `--path`).
  - **Recovery mode:** Pass `--mode limited` remotely to skip the site's themes and plugins when a broken app build blocks a normal run.
  - Remote runs report completion with `output: null`. Use `sf runtime status` to inspect the active version and runtime state. Run `sf fetch / --status` to check the HTTP response. To see the installed WordPress version locally, run `sf wp --no-json --local --path /path/to/wordpress core version` with a PHP installation that supports the site’s database.
- **[`sf apply`](/cli/reference/apply#sf-apply):** Pushes saved Space and runtime changes onto the live runtime (`POST /v1/spaces/{spaceId}/apply`) and checks live apply state (`GET /v1/spaces/{spaceId}/apply-state` — `pending`, `applying`, `live`, or `failed`). Pass `--no-wait` to return immediately with the operation handle.

## Themes and `theme.json`

SpacePress pages rendered with `template = "theme"` mount inside your block theme's **Page content** block (`<!-- wp:sp/page /-->`), so editors can adjust headers and footers in the WordPress Site Editor. Spacefast also reads a WordPress-compatible `theme.json` up to 64 KiB at your project root to infer palette colors and font families for system pages. See [Customization and error pages](/customization).

## Build from an external WordPress site

Keep publishing on an external WordPress site and fetch its public posts during a [repository build](/git). Set `WORDPRESS_URL` to the public site URL in the linked project's [Space variables](/environment-variables). Replace `https://example.com` with your site.

```bash
sf env set WORDPRESS_URL https://example.com --no-secret
```

The build reads the public REST API. It writes no changes back to WordPress. Follow [the static journal example](/guides/wordpress) to build a list of posts with `fetch`. If your project uses `@spacefast/wordpress`, read the configured address with its client.

```ts
import { createWordPressClient } from "@spacefast/wordpress";

const wp = createWordPressClient();
const { data: posts } = await wp.posts.list({ perPage: 100 });
const about = await wp.pages.bySlug("about");
```

`createWordPressClient()` reads `WORDPRESS_URL` and falls back to the default entry in `SPACEFAST_DATA_SOURCES` (pass `{ source: "docs_site" }` for another named source). The external site must serve `/wp-json/` with pretty permalinks enabled.

### Rebuild when content changes

A static site reads WordPress during the build. Publishing a post, updating it or returning it to draft changes the REST response, but visitors still see the last build until you publish a new version.

For an immediate refresh, open [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) on the connected Space and choose **Build Now**. A push to the production branch also starts a build when [publishing on push](/git#which-branch-publishes-what) is enabled.

For automatic updates, trigger your CI workflow when public content changes. Have it call [`createSpaceBuild`](/api/reference/builds/createspacebuild) with `input.kind` set to `"repository"` and the connected repository's `input.repositoryConnectionId`. Keep the API key in CI. [Trigger a preview build from WordPress](/guides/wordpress#trigger-a-preview-from-wordpress) with GitHub Actions.

Include changes to media, menus, terms, or author profiles if the site reads them. Skip draft saves and revisions, and group a batch of edits into one build.

## CLI, API, and SDK

### Run an allowlisted WP-CLI command

The Spacefast MCP server does not expose a general WP-CLI tool. Use one of the interfaces below. For an agent editing structured content, check the [MCP tool reference](/agents/mcp-tools) for the available content operations.

#### CLI

```bash
sf wp --space quiet-harbor -- post list --format=json
```

Reference: [CLI reference: sf wp](/cli/reference/wp#sf-wp)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/wp-cli \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"args":["post","list","--format=json"]}'
```

Reference: [API reference: POST /v1/spaces/{spaceId}/wp-cli](/api/reference/spaces/runspacewpclicommand)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const output = await client.post("/v1/spaces/{spaceId}/wp-cli", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: { args: ["post", "list", "--format=json"] },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/wp-cli](/api/reference/spaces/runspacewpclicommand)
