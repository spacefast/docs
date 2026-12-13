---
title: What is Spacefast?
description: Build a full-stack app or site with your agent, or bring an existing project.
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

Start with a request like “Let people ask about my photo walks.” Your agent gets [skills](/agents/skills), editable [starters](/guides/starters) and libraries that work with services already in your project.

For a [contact form](/guides/contact-form), that saves you both the work of choosing a database, wiring up email and writing validation from scratch. You decide which questions to ask, who can read the replies and when to go live.

Each project lives in a [Space](/spaces). You can build a [managed app](/build), bring a [Next.js or Astro project](/guides/frameworks), or start with one HTML page. Keep the same address as you add features.

Spacefast manages [SpacePress](/spacepress) for full-stack apps. Your Space includes these services.

{{product-features}}

<a id="start-in-seconds"></a>

<a id="from-git-or-a-browser"></a>

## What are you starting with?

| I have | First step |
| --- | --- |
| An idea for an app | [Start an app](/build#new-project) or [add accounts to HTML](/guides/static-and-spacepress). |
| A conversation with my AI | [Connect your agent](/agents) or [share a deck privately](/guides/private-deck). |
| An HTML file, ZIP, or folder | Drag it onto [drop.fast](https://drop.fast). [Drop](/publish#drop) needs no installation or account. |
| Hours, directions, and a list of services | [Make a simple site](/guides/recipes/html). Add a [contact form](/guides/contact-form) if you need inquiries. |
| An existing frontend | Run [Next.js](/guides/recipes/next), [Astro](/guides/recipes/astro) or [another framework](/guides/frameworks) on its own. Add managed features when you need them. |
| A Git repository | [Connect GitHub or push to Spacefast](/git). Check the [build settings for your framework](/guides/frameworks). |
| A website at another address | [Copy a website you own](/guides/migrate) and check the copy before changing domains. |
| A Space I want to change | [Update the existing Space](/guides/update-a-space), [add a feature](/what-can-you-build), or [troubleshoot a problem](/troubleshooting). |

## Ask for a contact form

Say you run photography workshops. You already have a page with the dates. Now you want people to ask about a class.

**Ask your agent to add the form.**

> Add a contact form to my workshop page. Keep the existing design. Ask which walk the visitor is interested in. Only admins should see messages. Show me how you checked that in a private preview. Leave the live site unchanged.

The [form starter](/guides/contact-form) gives your agent editable fields, validation, a limit on repeat submissions and a table that only admins can read. Your [Space](/spaces) provides storage and email, so your agent can skip choosing providers and wiring them together.

Your agent can now ask **“Which inbox should receive the questions?”** Give it the school inbox. Check that the question appears for an admin and stays private from other visitors. To test delivery, you’ll also need a [verified sending domain](/email).

## What your agent can use

- **[Skills](/agents/skills)** give the agent steps for common tasks, from building a page to checking that a change works.
- **[Libraries and generated types](/actions)** tell it which fields a booking needs and how to check who’s signed in.
- **[The CLI](/cli)** can show which files a starter would add (`sf add form --dry-run`) and check a project (`sf check`). In chat, [connected tools](/agents) can inspect your Space and publish a preview with your permission.
- **[Managed services](/build)** handle accounts, records, files and delivery. For a new app, start with [SpacePress, managed by Spacefast](/spacepress).

If your team has [saved guidance](/agents/context), the agent can start with your colors, voice and working practices too.

<a id="with-your-ai"></a>

## Start with your AI

**Paste this into an assistant that can fetch URLs and make HTTP requests.**

> {{agent-setup-prompt}}

Check the team or Space in the reply before you ask for a change.

**Then describe a result you can check.**

> Make an HTML schedule for a photography workshop. Start with a sunrise walk at 6 am and a print review at noon. Keep it private and show me how to share it with one reviewer.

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

A student who used the form last week wants to book a workshop today. The link on the flyer should keep working.

**Ask for the next change in the same project.**

> Let instructors update the schedule, and let students book a place. Each student should see only their own bookings.

Keep the page and its address. Give instructors an [editable schedule](/collections). Add [sign-in](/users) and a [booking rule](/guides/workshop-booking) that prevents duplicate reservations. The example accepts bookings until an instructor closes registration. If seats are limited, ask your agent to enforce capacity and test two students trying to book the last place. [Review the result](/comments) or [continue with another agent](/guides/switch-agents).

<a id="deploy-route-and-operate"></a>

| Task | Where to go |
| --- | --- |
| Publish and review | [Previews](/channels), [feedback](/comments), [versions and rollback](/versions), [client handoff](/guides/client-handoff) |
| Write and edit | [Pages](/pages), [collections](/collections), [editor](/editor), [WordPress](/wordpress) |
| Build an app | [Forms](/forms), [actions](/actions), [accounts](/users), [database](/database), [uploads](/object-storage), [email](/email) |
| Connect services | [Workers](/functions), [connectors](/connectors), [webhooks](/webhooks), [scheduled tasks](/crons) |
| Run a Space | [Domains](/domains), [traffic rules](/traffic-rules), [Spacefast Stats](/stats), [request totals](/requests), [logs](/logs), [recovery](/exports) |
| Manage a team | [Roles](/teams), [agent approvals](/approvals), [plans and Boost](/pricing), [usage and budgets](/usage) |

Spacefast manages HTTPS, edge delivery, and automatic failover. See [what Spacefast manages](/infrastructure) and the [launch checklist](/production-checklist).

## Try a project

[Make a page editable](/guides/editable-page), [build a private dashboard](/guides/private-dashboard), or [add accounts to HTML](/guides/static-and-spacepress). For an existing app, [add a feature](/guides#add-a-feature-to-an-existing-app) or [try a desktop or mobile companion](/guides#labs).

## Reference and platforms

[Follow a guide](/guides), [look up a command or API](/reference), or [check a term in the glossary](/glossary). To offer Spaces to your customers, start with [Spacefast for Platforms](/platforms).

## For AI assistants

Fetch the [docs index](https://spacefast.com/docs/llms.txt) and read individual pages as Markdown by appending `.md`, as in [publish.md](https://spacefast.com/docs/publish.md).

For a change to an existing project, [check the Space, version and team guidance](/agents/context). Before calling a tool, check [which connection exposes it](/agents/mcp-tools). Use the current session’s `tools/list` for its exact inputs. The [same read in the CLI, API, MCP, and SDK](/reference#follow-one-operation-across-interfaces) shows where the arguments go.

If someone asks for a domain name, [check availability and prices](/agents/domain-research) before suggesting names. You can do the research without an account.
