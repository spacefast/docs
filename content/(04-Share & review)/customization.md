---
title: Customization and error pages
description: Theme Spacefast-drawn pages, set link preview metadata and analytics tags, and customize layouts and error pages
sidebar:
  order: 6
  label: Branding and error pages
---

Customize Spacefast's built-in pages, link previews, and error pages either on the Space in the dashboard or in your published repository with `spacefast.config.ts`, `theme.json`, `_layout.html`, `_pages/<id>.html`, and `404.html`.

Open the Space's [**Customization**](https://my.spacefast.com/?to=/:team/:space/customization) page to edit **Theme** and **Search & sharing** with a live **Visitor sees** preview. Teams with [Tag Manager](/tag-manager) also see **Google Analytics** and **Custom JS** tabs there.

## Space settings versus project configuration

Settings saved in **Customization** live on the Space, not on a version, so they survive publishes and rollbacks. They override `theme` and `meta` in your project configuration by replacing the object rather than merging it. Clear the dashboard fields if you want your repository configuration to take control again.

Theme and share metadata apply on the next request after saving, with no republish. **Custom JS** changes apply on the next publish.

To keep theme and share metadata in version control instead, declare `meta` and `theme` in `spacefast.config.ts`:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  meta: {
    title: "My Space",
    description: "What this Space is about",
    image: "/og.png",
    favicon: "/favicon.ico",
  },
  theme: {
    name: "My Space",
    logo: "/logo.svg",
    accent: "#0d9488",
    background: "#ffffff",
    font: "Inter, system-ui, sans-serif",
  },
});
```

The **Copy as spacefast.jsonc** button in the **Customization** header copies your current `meta` and `theme` draft as JSON. Merge those keys into your existing `spacefast.config.ts` or `sf.jsonc` without creating a second configuration file. See [Project configuration](/config-file) and [`updateSpace`](/api/reference/spaces/updatespace).

## Theme

Every theme field is optional; blank fields fall back to platform defaults:

| Group | Field | Config key | What it does |
| --- | --- | --- | --- |
| Brand | **Logo** | `theme.logo` | Shown at 28px beside your name on Spacefast-drawn pages; `https://` URL or root-relative path, up to 2,000 characters |
| Brand | **Display name** | `theme.name` | Name in the brand row, 1 to 120 characters |
| Color | **Accent** | `theme.accent` | Buttons and fills (for example `#ea580c`) |
| Color | **Background** | `theme.background` | Page background; blank follows each visitor's light/dark preference |
| Type | **Font stack** | `theme.font` | Plain CSS `font-family` stack, no imports, up to 256 characters |
| Badge | **Hide "Powered by Spacefast"** | `theme.hideSpacefastBranding` | Removes the badge from Spacefast-drawn pages |

Colors accept hex, `rgb()`, `rgba()`, `hsl()`, `hsla()`, and CSS color names up to 64 characters. Uploading a logo stages it and uploads it when you save; a path missing from the live version warns that it is not live yet.

### Background color and color scheme

Leaving **Background** blank follows each visitor's device light or dark mode. Setting a background color lets Spacefast determine whether it is light or dark and pins that single scheme for all visitors (**Pinned · Light** or **Pinned · Dark**). Clear the field to follow visitors again.

### Branding entitlement

Removing the "Powered by Spacefast" badge requires a plan with the branding entitlement (such as Enterprise) or a Space that enabled badge removal before plan limits took effect. Publishing `theme.hideSpacefastBranding: true` without the entitlement fails with `hide_spacefast_branding_not_entitled` (`theme.hideSpacefastBranding is not included on this plan.`).

## Search and sharing

Controls browser tab titles, link unfurls, and search result snippets:

| Field | Config key | Cap |
| --- | --- | --- |
| **Title** | `meta.title` | 300 characters |
| **Description** | `meta.description` | 1,000 characters |
| **Social image** | `meta.image` | 2,000 characters |
| **Favicon** | `meta.favicon` | 2,000 characters |

A 1200 × 630 social image fills the preview card cleanly. Under **Shortcut**, **Import from a live page** fetches title, description, and image from any published path on the Space.

## Analytics tags and Custom JS

Teams with [Tag Manager](/tag-manager) also see **Google Analytics** and **Custom JS** under **Customization** for Space-level tags (use Tag Manager directly for governed releases across Spaces):

| Card | Field | Config key | Accepted format |
| --- | --- | --- | --- |
| Google Analytics | **Measurement ID** | `superpowers.googleAnalytics.measurementId` | `G-`, `GT-`, `AW-`, `DC-`, or `UA-` followed by letters or digits joined by single `_` or `-` |
| Google Tag Manager | **Container ID** | `superpowers.googleTagManager.containerId` | `GTM-` followed by letters or digits joined by single `_` or `-` |
| **Site-Wide JavaScript** | **JavaScript** | `superpowers.javascriptTags[0]` | Up to 8 KiB, without `<script>` tags; takes effect on next publish |

Both tabs require turning on **Page enhancements** under **Settings → Page enhancements**. While it is off, the dashboard disables the controls and keeps your saved values intact.

> [!CAUTION]
> **Custom code runs with your page**
>
> Only paste JavaScript you trust. A broken script can break pages for every visitor.

## Error and system pages

Spacefast serves five built-in system pages and supports custom `404.html` files plus three levels of template customization in your published directory.

### Custom `404.html`

Any file named `404.html`, at any depth, acts as the not-found document for its directory and subdirectories. Resolution walks upward from the requested directory to the root: `/docs/api/missing` checks `docs/api/404.html`, then `docs/404.html`, then root `404.html`.

A `404.html` file takes precedence over built-in `404` theming. Requesting `/404.html` directly returns `200`; reaching it for a missing route returns `404`. Without a `404.html`, Spacefast renders its built-in `404` page with status `404`, the missed path, and a link home.

For dynamic `404` responses from a root `handler.ts` Worker, see [Workers](/functions).

### The five built-in pages

| ID | Shown for | Status | Caching |
| --- | --- | --- | --- |
| `404` | A URL that matched nothing | `404` | Cacheable |
| `denied` | A visitor refused access with no way in | `403` | `private, no-store`, noindex |
| `access` | The access gate (sign-in, password, share link, or invite request) | `403` | `private, no-store`, noindex |
| `index` | Directory listing in files mode | `200` | Cacheable |
| `preview` | Single-file preview card | `200` | Cacheable |

### Three customization levels

| Level | File | Plan |
| --- | --- | --- |
| Design tokens | `theme.json` | Every plan |
| Shared page chrome | `_layout.html` | Every plan |
| Full document takeover | `_pages/<id>.html` | Pro and Enterprise |

All three live in the directory you publish and roll forward and back with each version.

### `theme.json`

Spacefast reads a WordPress-compatible `theme.json` at the root up to 64 KiB as an inference input and ignores larger files without failing the publish:

| Path | Mapped token |
| --- | --- |
| `settings.color.palette[]` with slug `accent` or `primary` | Accent color |
| `settings.color.palette[]` with slug `background` | Background color |
| `settings.typography.fontFamilies[0].fontFamily` | Font stack |

Spacefast ignores all other keys. Palette takes up to 64 entries, `fontFamilies` up to 32, and slugs up to 64 lowercase characters. Precedence runs from weakest to strongest: `theme.json` → `spacefast.config.ts` / `sf.jsonc` `theme` → Space **Customization** settings.

### `_layout.html`

`_layout.html` wraps the built-in body of every system page you have not replaced with `_pages/<id>.html`. It resolves upward from the request's directory so `docs/_layout.html` covers `/docs/*` while root `_layout.html` covers the rest:

```html _layout.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title><sf-page-title></sf-page-title></title>
    <link rel="stylesheet" href="/assets/site.css" />
  </head>
  <body>
    <header>
      <sf-logo></sf-logo>
      <strong><sf-name></sf-name></strong>
    </header>
    <main><sf-content></sf-content></main>
    <footer><sf-spacefast-branding></sf-spacefast-branding></footer>
  </body>
</html>
```

`_layout.html` must include exactly one `<sf-content>` (`layout_missing_content`), use only `sf-content`, `sf-logo`, `sf-name`, `sf-page-title`, and `sf-spacefast-branding` (`page_element_not_allowed`, `unknown_page_element`), and stay at or under 2 MiB (`page_source_too_large`).

### `_pages/<id>.html`

Full-page takeovers at `_pages/<id>.html` require **Pro or Enterprise** (`pagesTemplates` entitlement). A takeover replaces the entire built-in document: `_layout.html` does not wrap it, and **Customization** theme controls stop repainting it (marked **Code override.** in the dashboard preview).

Each file must start with `<!doctype html>`, stay at or under 2 MiB, and resolve upward from the request's directory. Publishing `_pages/*.html` on Personal or Go fails at finalize with `pages_templates_not_entitled` (`_pages/*.html takeovers require Plus or Enterprise. Remove the templates or upgrade before publishing.`).

| Element | Renders | Legal in |
| --- | --- | --- |
| `<sf-logo>` | Theme logo image | Every page |
| `<sf-name>` | Theme display name | Every page |
| `<sf-spacefast-branding>` | "Powered by Spacefast" badge | Every page |
| `<sf-page-path>` | Requested path | `404`, `index`, `preview` |
| `<sf-page-title>` | Page title | `index`, `preview` |
| `<sf-page-summary>` | Item count | `index` |
| `<sf-files>` | Directory listing rows | `index` |
| `<sf-file>` | Single-file preview card | `preview` |
| `<sf-denial-context>` | Denial reason | `denied` |
| `<sf-access-status>` | Gate state message | `access` |
| `<sf-access-lanes>` | Sign-in, password, and request blocks | `access` |

An `access` takeover must include `<sf-access-lanes>` (`access_lanes_missing`), and any CSP declaring `form-action` must include `'self'` (`access_csp_form_action_missing_self`). An `index` takeover without `<sf-files>` warns (`index_files_missing`) without blocking publish.

### Generate, pull, and validate templates

Use the CLI to scaffold, inspect, and validate page templates locally before publishing:

1. **Generate theme.json and _layout.html from DESIGN.md**

    Put fenced `theme.json` and `layout.html` blocks inside `DESIGN.md` at the project root, then run:

    ```bash
    sf design generate
    ```

    Spacefast never reads `DESIGN.md` at publish or serve time. Pass `--force` to overwrite existing files.

2. **Pull default templates**

    Copy Spacefast's default templates into your project locally without calling the API:

    ```bash
    sf pages pull 404
    sf pages pull
    ```

    Pass `layout`, a page ID, or omit the argument for `_layout.html` and all five `_pages/<id>.html` files. Move or delete existing files first; `pull` does not overwrite.

3. **Validate before publishing**

    Run the same structural checks publish enforces:

    ```bash
    sf pages validate
    ```

    Pass `--dir ./dist` to validate a build output directory. `sf pages validate` exits `2` on any error diagnostic and `0` on warnings.

### Template diagnostics

Publish fails on the first error diagnostic and keeps the current live version serving:

| Code | Severity | Meaning |
| --- | --- | --- |
| `unknown_page_template` | Error | Filename is not one of the five supported page IDs |
| `page_document_required` | Error | File does not start with `<!doctype html>` |
| `page_source_too_large` | Error | File exceeds 2 MiB |
| `unknown_page_element` | Error | Unrecognized `sf-*` element |
| `page_element_not_allowed` | Error | Valid `sf-*` element used on an unsupported page |
| `layout_missing_content` | Error | `_layout.html` has zero or more than one `<sf-content>` |
| `access_lanes_missing` | Error | `access` page omits `<sf-access-lanes>` |
| `access_csp_form_action_missing_self` | Error | `access` CSP `form-action` omits `'self'` |
| `pages_templates_not_entitled` | Error | `_pages/*.html` used on a plan without the entitlement |
| `page_source_unreadable` | Error | File in manifest could not be read at finalize |
| `index_files_missing` | Warning | `index` page omits `<sf-files>` |
| `page_indexable` | Warning | `access` or `denied` page declares itself indexable (served noindex regardless) |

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
  "tool": "getSpaceVersionRoutingSummary",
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

## Next steps

- [Project configuration](/config-file): full `meta`, `theme`, and `superpowers` schema
- [Workers](/functions): dynamic `404` and custom request handling in `handler.ts`
- [`sf pages` CLI reference](/cli/reference/pages#sf-pages) and [`sf design` CLI reference](/cli/reference/design#sf-design): command flags
