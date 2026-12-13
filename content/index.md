---
title: What is Spacefast?
description: Build with an agent or bring your own project.
---

Spacefast helps you and your AI build websites and apps faster. Your agent gets skills, libraries and tools that work together, with everyday setup decisions already made. You can change any of the starter code.

<a id="start-in-seconds"></a>

<a id="from-git-or-a-browser"></a>

## What are you starting with?

| I have | First step |
| --- | --- |
| A conversation with my AI | [Connect your agent](/agents) or [share a deck privately](/guides/private-deck). |
| An HTML file, ZIP, or folder | Drag it onto [drop.fast](https://drop.fast). [Drop](/publish#drop) needs no installation or account. |
| Hours, directions, and a list of services | [Make a simple site](/guides/recipes/html). Add a [contact form](/guides/contact-form) if you need inquiries. |
| An existing frontend | Run [Next.js](/guides/recipes/next), [Astro](/guides/recipes/astro) or [another framework](/guides/frameworks) on its own. Add managed features when you need them. |
| A Git repository | [Connect GitHub or push to Spacefast](/git). Check the [build settings for your framework](/guides/frameworks). |
| A website at another address | [Copy a website you own](/guides/migrate) and check the copy before changing domains. |
| An idea for an app | [Start an app](/build#new-project) or [add accounts to HTML](/guides/static-and-spacepress). |
| A Space I want to change | [Update the existing Space](/guides/update-a-space), [add a feature](/what-can-you-build), or [troubleshoot a problem](/troubleshooting). |

## Ask for a contact form

Say you run photography workshops. You already have a page with the dates. Now you want people to ask about a class.

**Try this with [your agent](/setup).**

> Add a contact form to my workshop page. Keep the existing design. Only admins should see the messages. Show me a private preview before we go live.

The [form starter](/guides/contact-form) gives your agent editable fields, validation, a limit on repeat submissions and a table that only admins can read. Your [Space](/spaces) provides storage and email, so your agent can skip choosing providers and wiring them together.

**“Which inbox should receive the questions?”** That’s a decision for you. Your agent can set the recipient, match your site’s design and test who can read each message. Live delivery requires a [verified sending domain](/email).

## What your agent can use

- **[Skills](/agents/skills)** give the agent steps for common tasks, from building a page to checking that a change works.
- **[Libraries](/actions)** let it use familiar operations to read records, save a booking or check who’s signed in.
- **[The command line](/cli)** gives an agent with terminal access editable starters, local checks and a way to preview a change. In a supported chat, [connected tools](/agents) let it work with your Space directly.
- **[Managed services](/build)** give that code a place to run, store data and serve visitors. Spacefast manages SpacePress for apps that need these features.

If your team has [saved guidance](/agents/context), the agent can start with your colors, voice and working practices too.

<a id="with-your-ai"></a>

## Start with your AI

**Paste this into an assistant that can fetch URLs and make HTTP requests.**

> Fetch https://spacefast.com/setup.md and follow it.

Then describe a result you can check.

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

A [Space](/spaces) keeps your project, its versions and its settings together. When the school grows, keep working in that Space.

> Let instructors update the schedule, and let students book a place. Each student should see only their own bookings.

Keep the page and its address. Give instructors an [editable schedule](/collections). Add [sign-in](/users) and a [booking rule](/guides/workshop-booking) that prevents duplicate reservations. Invite someone to [review the result](/comments), or [continue with another agent](/guides/switch-agents).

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
