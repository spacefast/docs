---
name: spacefast-product-naming
description: Enforce consistent Spacefast product names, exact capitalization, vocabulary boundaries, and single-source Glossary definitions whenever authoring or editing Spacefast documentation.
---

# Spacefast Product Naming and Consistency

Use this skill whenever writing, reviewing, or updating Spacefast docs, pricing tables, migration guides, or agent prompts.

## Single-source rule (do not duplicate)

- **Canonical public definitions live in `content/(reference)/glossary.mdx` only.**
- Never copy full product definitions onto multiple pages. Introduce a feature in one crisp clause if needed, then link directly to its primary page or `/glossary#<anchor>`.
- When a new product or feature ships, add it to `content/(reference)/glossary.mdx` and `scripts/pricing-next.mjs` (with a one-line `tip` and `href`), and verify `bun run verify:prose`.

## Canonical product names

| Product / feature | Exact spelling in prose | Never write |
| --- | --- | --- |
| Platform | **Spacefast** | SpaceFast, spacefast (in prose), "hosting platform" |
| Resource unit | **Space** / **Spaces** | site (except external WordPress/source sites), project (for the deployed Spacefast resource) |
| App framework | **SpacePress** | Spacepress, space press, TypedPress (legacy only) |
| Modern editor | **SpacePress Admin** | TypedPress Admin, Spacepress admin |
| CLI | **Spacefast CLI** or `` `sf` `` | SF CLI |
| Remote builds | **Spacefast Builds** | E2B, Pierre, build host |
| Managed DNS | **Spacefast DNS** | DNS hosting |
| Sharing & access | **Spacefast Share** | ShareFast |
| Browser analytics | **Spacefast Stats** (Private Beta) | Spacefast Analytics (distinguish from **edge traffic stats**) |
| Tag governance | **Spacefast Tag Manager** (short: **Tag Manager**) | GTM replacement |
| Multi-tenant | **Spacefast for Platforms** / **Partner API** | White-label API |
| Auth flow | **Sign in with Spacefast** | Login with Spacefast, Spacefast Login |
| Drag-and-drop | **Drop** (`drop.fast`) | Drop.fast (capitalized in URL) |
| Serverless runtime | **Functions** (runtime) / **Worker** (compiled handler) | Edge Functions (as the product name), Lambda |
| External tools | **Connectors** | Integrations hub |
| Edge rules | **Traffic Rules** | WAF rules (as the product name) |
| HTML overlays | **Page Enhancements** | Superpowers (code key `superpowers` stays backticked only) |
| Per-Space add-on | **Per-Space Boost** (short: **Boost**) | Space Boost |
| Early access | **Labs** | Beta Program |
| Team context | **Team Memories**, **Team Skills**, **Design System** | Agent Memories, Shared Skills |
| Agent protocol | **Poppy** (`Poppy 1.0`) | POPPY |
| Credentials | **API key** (`sfa_`), **deploy token** (`sfm_`), **Space key** (`sfc_`) | access token (except literal "OAuth access token") |
| Legacy runtime | **Zero** / **capsule** | Zero v2 as a recommended path |

## Vocabulary boundaries (enforced by Vale & public-safety)

1. **Never use "hosting" in prose.** Say publish, serve, live, infrastructure, runtime, or Spacefast DNS (`styles/Spacefast/Hosting.yml`).
2. **Say "publish" and "version", not "deploy" and "deployment"** in fresh prose, except when naming GitHub's Deployments API or compatibility API fields.
3. **Prefer "infra" over "WP Cloud".** Only name **WP Cloud** (exact spelling, never `WP.Cloud` or `wp-cloud`) when an external reference is genuinely necessary.
4. **Never leak internal infra or vendor names** (`NGINX`, `Web server`, `Batcache`, `PlanetScale`, `pgbouncer`, `Caddy`, `E2B`, `Pierre`, `code.storage`, `monorepo`, local filesystem paths).
5. **SpacePress is a managed application server.** No custom origin code runs outside SpacePress (never imply users can run arbitrary PHP, install third-party WordPress plugins, upload theme ZIPs, edit `.htaccess`/`.user.ini`, or SSH into a Space).
6. **Backtick all identifiers.** Commands (`sf publish`), file paths (`spacefast.config.ts`), HTTP headers (`Cache-Control`), enum values, and config keys go in code spans.
7. **Use direct technical headings.** Name the concrete concept or task (`Expiry and recovery window`, `Indexing delay and empty pages`, `Authorization header`) — never clever or vague headings (`The clock`, `The gotcha`, `Two things that surprise people`, `The shape`, `Claim it`).

## Pre-handoff check

Run before committing any copy change:

```bash
bun run validate
bun run verify:public-safety
bun run verify:prose
```
