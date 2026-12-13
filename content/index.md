---
title: What is Spacefast?
description: A platform for full-stack apps and sites with a built-in database, CMS and automated Git builds.
sidebar:
  groups:
    start-here: Start here
    project-setup: Project setup
    content: Pages and content
    app-data: App users and data
    server-code: Server code
    services: Connect services
    publishing: Source and publishing
    access: Access and collaboration
    domains: Domains and traffic
    delivery: Delivery and reliability
    diagnostics: Stats and diagnostics
    teams: Teams and security
    plans: Plans and availability
---

{{product-summary}}

Every [Space](/spaces) includes [SpacePress](/spacepress), our managed runtime for full-stack apps. Add sign-in, a database or a CMS without setting up separate services.

Every app feature is optional. Pick an [editable starter](/guides/starters), bring a [Next.js or Astro project](/guides/frameworks) or publish one HTML page. Your address and version history stay with the Space as you add features.

<a id="deploy-route-and-operate"></a>

## What comes with a Space?

### Build your app

{{product-features}}

- **[Pages](/pages) and [actions](/actions)** — Render pages, validate form submissions and save changes on the server.
- **[Workers](/functions) and [jobs](/jobs)** — Run JavaScript on a route or queue work to finish after a request.
- **Integrations** — Call external services with [Connectors](/connectors) (public beta), send [webhooks](/webhooks) and [schedule requests](/crons).

### Develop with the Spacefast CLI

The [Spacefast CLI](/cli) gives you and your agent one workflow for full-stack apps and sites.

- **[Local development](/local-development)** — Start a project with `sf init` and try changes on your computer with `sf dev`.
- **[Code checks and secret scanning](/cli/reference/check)** — Run `sf check` offline. It checks app types, imports, settings and routes, then scans publishable files for possible secrets.
- **[Build and preview](/channels)** — Build locally with `sf build`. Run `sf publish --target preview` to test a version without changing what’s live.

### Publish and review changes

- **[Publishing](/publish)** — Publish with `sf publish`, ask your agent through [MCP](/agents/mcp-server) or automate releases with the [API](/api).
- **[Git and automated builds](/git)** — Push to Spacefast to [build your project](/build-settings) automatically. With GitHub, choose the production branch and control automatic builds for production and previews separately.
- **[Versions and rollback](/versions)** — Each ready version has a fixed URL. Restore files from an earlier version without changing [database records](/database).
- **[Previews](/channels)** — Test changes while visitors keep using the live version. Promote the version you reviewed when it’s ready.
- **[Sharing and feedback](/share)** — [Review a version together](/live-review), [pin comments](/comments) or [build your own review controls](/collaboration).

### Run your app or site

- **[Domains and delivery](/domains)** — Use your own address. Spacefast manages HTTPS, [edge caching](/caching) and [automatic failover](/infrastructure/automated-failover).
- **[Traffic Rules](/traffic-rules) and [secrets](/environment-variables)** — Filter unwanted requests and keep private keys out of browser code.
- **[Stats](/stats) and [logs](/logs)** — See where visitors come from, check [request totals](/requests) and trace errors.
- **[Backups and exports](/exports)** — Recover earlier records from a database backup. Export your source and [uploaded files](/object-storage) separately.
- **[Teams](/teams)** — Assign roles, set [agent approvals](/approvals) and track [usage and budgets](/usage) on your [plan](/pricing).

<a id="try-a-project"></a>

## What can you build?

- **[A booking app](/guides/workshop-booking)** — Staff publish available dates. Customers sign in to reserve a spot and see their own reservations.
- **[A private team dashboard](/guides/private-dashboard)** — Show your sales team the number of open deals using a read-only CRM connection.
- **[An editable site](/guides/editable-page)** — Give editors control of text, photos and section order while you keep the layout in code.

<a id="start-in-seconds"></a>

<a id="from-git-or-a-browser"></a>

## What are you starting with?

| I have | First step |
| --- | --- |
| An idea | [Choose a starter](/guides/starters) or [connect your agent](/agents). |
| An HTML file, ZIP or folder | Drag it onto [drop.fast](https://drop.fast). [Drop](/publish#drop) needs no installation or account. |
| An existing app or site | [Check your framework settings](/guides/frameworks) or [copy a site you own](/guides/migrate). |
| A Git repository | [Connect GitHub or push to Spacefast](/git). |
| A Space I want to change | [Update the existing Space](/guides/update-a-space) or [add a feature](/what-can-you-build). |

## What your agent can use

- **[Skills](/agents/skills)** give the agent steps for common tasks, from building a page to checking that a change works.
- **[Libraries and generated types](/actions)** show it which fields your app accepts and which actions it can call.
- **[The CLI](/cli)** can show which files a starter would add (`sf add form --dry-run`) and check a project (`sf check`). In chat, [connected tools](/agents) can inspect your Space and publish a preview with your permission.
- **[Starters](/guides/starters)** give your agent working code it can adapt, from a [form](/forms) to a [managed app](/build).

If your team has [saved guidance](/agents/context), the agent can start with your colors, voice and working practices too.

<a id="with-your-ai"></a>

## Start with your AI

**Paste this into an assistant that can fetch URLs and make HTTP requests.**

> {{agent-setup-prompt}}

Check the team or Space in the reply before you ask for a change.

<a id="ask-for-a-contact-form"></a>

**Then describe a change and how you’ll check it.** For example, try the [contact form starter](/guides/contact-form).

> Add a contact form to my existing site. Keep the design and let only admins read submissions. Test as an admin and a visitor. Show me the results. Ask before publishing.

[Choose your AI tool](/setup) for client instructions. [Browse examples](https://spacefast.com/recipes/) for projects to adapt.

<a id="from-your-terminal"></a>

## Start in a terminal

In your project directory, run the setup wizard.

```bash
npx spacefast setup
```

It offers to install the CLI and agent tools, then asks before publishing. If you already have a built site in `dist/`, you can publish it directly with Node.js 22.19 or newer.

```bash
npx -y spacefast publish ./dist
```

If you're signed out and the folder has no linked Space, you get a temporary Space. Save the private [claim link](/agents/anonymous-and-claim) before rebuilding. A plain folder can store its link in `dist/.spacefast/`.

Planning regular updates? Start with the [quickstart](/quickstart) to keep the link in your project root.

<a id="how-one-space-works"></a>

## Who can open the result?

**Live** identifies the version at your main address. **Access** determines who can see it. Team Spaces start private unless your team changed the default. [Create a viewer link](/share) and test it while signed out.

<a id="start-building"></a>

## Build on the same Space

[Update the linked project](/guides/update-a-space) to keep its address and version history. [Review a preview](/comments), check [who can open it](/share) and follow the [launch checklist](/production-checklist). You can [switch agents](/guides/switch-agents) or [hand the project over to a client](/guides/client-handoff) later.

## Reference and platforms

[Follow a guide](/guides), [look up a command or API](/reference), or [check a term in the glossary](/glossary). To offer Spaces to your customers, start with [Spacefast for Platforms](/platforms).

## For AI assistants

Fetch the [docs index](https://spacefast.com/docs/llms.txt) and read individual pages as Markdown by appending `.md`, as in [publish.md](https://spacefast.com/docs/publish.md).

For a change to an existing project, [check the Space, version and team guidance](/agents/context). Before calling a tool, check [which connection exposes it](/agents/mcp-tools). Use the current session’s `tools/list` for its exact inputs. The [same read in the CLI, API, MCP, and SDK](/reference#follow-one-operation-across-interfaces) shows where the arguments go.

If someone asks for a domain name, [check availability and prices](/agents/domain-research) before suggesting names. You can do the research without an account.
