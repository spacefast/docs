---
title: Glossary
description: Look up a product, runtime, or publishing term.
---

A [Space](#space) holds your project. A [version](#version) captures the files you published. The [live channel](#live-the-live-channel) selects the version visitors see at your main address.

## Products and features

| Name | What it does | Learn more |
| --- | --- | --- |
| **Spacefast** | {{product-summary}} | [Start here](/) |
| **Space** | Keeps your project’s versions, domains, data, and access settings together. | [Spaces](/spaces) |
| **SpacePress** | The managed runtime for your app’s pages, queries, actions and jobs. | [How SpacePress works](/spacepress) |
| **SpacePress Admin** | Lets editors manage content with the block editor at `/wp-admin/new/`. | [Editor](/editor) and [WordPress and Content API](/wordpress) |
| **Spacefast CLI** (`sf`) | Helps you and your agent find starters, check code, publish previews and manage Spaces. | [sf CLI](/cli) |
| **Spacefast Builds** | Detects your framework and builds your project from source. | [Frameworks and builds](/guides/frameworks) |
| **Spacefast DNS** | Managed DNS zones, record management, and Domain Connect. | [DNS management](/domains/dns) |
| **Spacefast Share** | Grants, share links, passwords, invitations, and visitor sign-in on Spaces. | [Spacefast Share](/share) |
| **Space Bar** | Shows review controls, including who’s on the page and where they’re pointing. | [Live review](/live-review) |
| **Collaboration SDK** | Connects a custom interface on a Space to the page’s review room. | [Build a real-time collaboration interface](/collaboration) |
| **Spacefast Stats** | Measures browser visits, referrers and engagement in **Stats → Visitors** (private beta). | [Spacefast Stats](/stats) |
| **Requests and bandwidth** | Counts edge traffic including assets, bots and errors. `sf analytics` reads this report. | [Requests and bandwidth](/requests) |
| **Edge Logs** | Shows individual requests, response status, cache outcome and timing. | [Edge Logs](/logs#edge-request-logs) |
| **App users** | People who sign in to the app you built. They can have accounts without joining your team. | [App users](/users) |
| **Collections** | Records that editors can draft, review and publish. | [Collections](/collections) |
| **Database** | Stores app records in related tables and keeps them across releases. | [Database](/database) and [Tables](/tables) |
| **Files** | SpacePress stores uploads in buckets with access rules or as objects managed by ID. | [Files and uploads](/object-storage) |
| **Email** | Sends receipts, booking confirmations and other transactional messages from your Space’s verified primary custom domain. | [Transactional email](/email) |
| **Spacefast Tag Manager** | Governed tag revisions, preview sessions, consent policy, and releases (short form: **Tag Manager**). | [Tag Manager](/tag-manager) |
| **Spacefast for Platforms** | Multi-tenant offering and Partner API for external platforms publishing customer Spaces. | [Spacefast for Platforms](/platforms) |
| **Sign in with Spacefast** | Lets visitors use their Spacefast account on private Spaces, in SpacePress apps at `/__spacefast/sign-in`, and in OAuth apps (`sf oauth-apps`). | [Spacefast Share](/share#sign-in-with-spacefast) |
| **Drop** | Drag-and-drop browser publish flow at `drop.fast`. | [Publish](/publish) |
| **Workers** | Run server-side JavaScript for selected routes, streaming or framework rendering. Configuration calls this runtime `functions`. | [Workers](/functions) |
| **Connectors** | Team-scoped connections to external REST, GraphQL, and MCP services with server-sealed credentials. | [Connectors](/connectors) |
| **Traffic Rules** | Edge firewall and cache-bypass rules declared in `spacefast.config.ts` or Space settings. | [Traffic Rules and firewall](/traffic-rules) |
| **Page Enhancements** | Platform-injected UI and tooling on rendered HTML pages (Tag Manager, browser stats, Remix pill, Space Bar, and Comments). | [Customization](/customization) |
| **Per-Space Boost** | Optional `$9/month` add-on for one Go or Pro Space raising compute, crons, email, and custom certificates (short form: **Boost**). | [Pricing and limits](/pricing#per-space-boost) |
| **Labs** | Team opt-in program under **Team settings → Labs** for early Private Beta features. | [Labs](/labs) |
| **Team Memories** | Labs feature storing lasting team facts and preferences loaded automatically by connected agents. | [Team Memories](/team-memories) |
| **Team Skills** | Labs feature enabling reusable team practices (such as SEO or accessibility) for connected agents. | [Team Skills](/team-skills) |
| **Design System** | Labs feature storing team colors, typography, layout, voice, and brand assets for agents. | [Design System](/design-system) |
| **Poppy** | Personal Agent Protocol (`Poppy 1.0`) for agent OAuth, discovery (`/.well-known/poppy.json`), and scoped browser sessions. | [Poppy](/agents/poppy) |
| **Partner API** | The `partner` OpenAPI surface used by platform integrators to provision and manage customer Spaces. | [Partner API](/platforms/partner-api) |

## Ability

A named, schema-backed WordPress operation that a Space's runtime publishes for clients, agents, and scripts to discover and call at `/wp-json/wp-abilities/v1/abilities/<name>/run`. Platform Abilities ship with every Space, and SpacePress exports your app's queries, mutations, and collections as Abilities. See [Abilities](/abilities) and the [WordPress and Content API](/wordpress).

## Action

A named operation in `sp/`. A query reads records. A mutation changes them. A [Worker](/guides/worker-actions) can call either with `env.SPACE.action`. Keep validation and access rules in the operation. See [Actions, queries, and jobs](/actions).

## Build

The step that turns project source code into publishable output. You can build locally with `sf build` or let Spacefast Builds compile remotely from a connected Git repository. See [Frameworks and builds](/guides/frameworks).

## Channel

A named pointer from a Space to one ready version. `live` is the production channel that your default hostname and custom domains follow, using either `auto` or `manual` promotion. Connected Git branches also maintain branch preview URLs that track the latest version on each branch. See [Channels and previews](/channels) and [Versions](/versions).

## Claim / claiming

Attaching an anonymous Space (published without an account) to a Spacefast account and team, which removes its expiry countdown and unlocks full serving capabilities. See [Anonymous publish and claiming](/agents/anonymous-and-claim).

## Collection

A structured content type declared with `collection()` under `sp/`, backed by managed WordPress with typed fields, drafts, revisions, staged versions, comments, and access rules. See [Collections and CMS](/collections).

## Deploy token

A Space-scoped `sfm_` machine credential created with `sf deploy-tokens create` for CI pipelines or scripts targeting one Space. See [API keys and tokens](/api-keys#deploy-tokens).

## Drop

The drag-and-drop publish flow at [drop.fast](https://drop.fast): drag a folder, a `.zip`, or a single `index.html` into the browser to publish with no install and no account required. See [Publishing](/publish#drop).

## Functions

The runtime that runs a [Worker](#worker) alongside your Space's static files, supporting npm packages, framework server output (including OpenNext Next.js), and outbound HTTP. See [Workers](/functions).

## Grant

One rule in a Space's access list naming an audience (`public`, `team`, a named person, a share link, a password, a machine credential, or an external identity), a role, route patterns, and a target. Grants are additive; a Space with no matching Grants is private. See [Spacefast Share](/share).

## Live (the live channel)

The production [channel](#channel) that selects the version served at a Space's live URL and custom domains. Promoting or rolling back points `live` at a ready version. A rollback can reuse the saved version or create a new one if the older files need current settings applied. Preview publishes and manual promotion policies leave `live` unchanged. See [Versions](/versions#promote-and-roll-back).

## Poppy

The Personal Agent Protocol (`Poppy 1.0`) supported by Spacefast so personal agents can authenticate with OAuth, discover supported tasks and skills, and sign an agent browser into a scoped dashboard session using the `poppy:browser-sign-in` scope. See [Poppy](/agents/poppy).

## Space

The project you and your agent work on. A Space keeps versions, domains, data and access settings together at its own address. A Space can exist before anything is published. Custom domains belong to a team and are assigned to a Space. See [Spaces](/spaces).

## Space key

The `sfc_` credential returned when publishing an unclaimed anonymous Space. It authorizes updates to that Space and claiming it into a team. See [API keys and tokens](/api-keys#every-credential-by-prefix).

## SpacePress

The managed runtime included with every Space. Write pages and server logic in TypeScript under `sp/`. Use SpacePress for your whole app or only the features you need. See [how the pieces fit together](/wordpress-and-spacefast).

## Team

The owner of Spaces, domains, API keys, and billing in a self-serve account, even when you are the only member. Partner API integrations can use external principals for customer ownership instead. See [Teams and members](/teams).

## Traffic Rules

Edge firewall and cache-bypass rules declared under `firewall` and `cache.bypass` in `spacefast.config.ts` or in Space settings. Traffic Rules block, challenge, or bypass cache for requests matching attributes such as path, IP, country, headers, cookies, or query parameters before they reach the Space. See [Traffic Rules and firewall](/traffic-rules).

## Version

An immutable snapshot created when a publish changes files or configuration. Every ready version gets its own immutable URL, which serves that exact snapshot while the version is retained. The [live](#live-the-live-channel) channel points to the version visitors see; it is empty before the first publish. See [Versions](/versions).

## Worker

The compiled JavaScript server code run by [Functions](#functions) in an isolated runtime beside a Space's static files. Static assets serve directly from the Space, while a Worker handles the dynamic routes it claims, with access to connectors and outbound `fetch()`. A Worker published with SpacePress can use the [shared client for object storage](/object-storage#use-storage-from-a-worker). A Worker can [call a query or mutation](/guides/worker-actions) in the managed app. See [Workers](/functions) and [Database](/database).

## WordPress

The application runtime and editorial tools behind [SpacePress](/spacepress). You can also use an [external WordPress site](/guides/wordpress) as a read-only source for a static build.

<a id="capsule"></a>

<a id="zero"></a>

## Older projects

If an older project contains a capsule or a separate runtime configuration, [check its migration path](/guides/zero-migration) before making changes.
