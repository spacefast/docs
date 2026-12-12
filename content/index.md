---
title: Spacefast
description: Publish your first project or add a feature to an existing Space.
sidebar:
  label: Start here
---

Give a deck, website, or app a web address. Choose who can open it and keep the link when you make changes. Your project, its versions, and its settings live together in a [Space](/spaces).

## What are you starting with?

| I have | First step |
| --- | --- |
| A conversation with my AI | [Connect your agent](/agents) or [share a deck privately](/guides/private-deck). |
| An HTML file, ZIP, or folder | Drag it onto [drop.fast](https://drop.fast). [Drop](/publish#drop) needs no installation or account. |
| A Git repository | [Connect GitHub or push to Spacefast](/git). Check the [build settings for your framework](/guides/frameworks). |
| A website at another address | [Copy a website you own](/guides/migrate) and check the copy before changing domains. |
| An idea for an app | [Choose how to build](/build). Check [team access](/labs) before starting a SpacePress app. |
| A Space I want to change | [Update the existing Space](/guides/update-a-space), [add a feature](/what-can-you-build), or [troubleshoot a problem](/troubleshooting). |

## Start with your AI

Paste this into an assistant that can fetch URLs and make HTTP requests.

> Fetch https://spacefast.com/setup.md and follow it.

Then describe a result you can check.

> Make an HTML schedule for a photography workshop. Start with a sunrise walk at 6 am and a print review at noon. Keep it private and show me how to share it with one reviewer.

[Choose your AI tool](/setup) for client instructions. [Browse examples](https://spacefast.com/recipes/) for projects to adapt.

## Start in a terminal

In your project directory, run the setup wizard.

```bash
npx spacefast setup
```

It offers to install the CLI and agent tools, then asks before publishing. To publish an existing output folder directly, follow the [quickstart](/quickstart).

## Who can open the result?

**Live** identifies the version at your main address. **Access** determines who can see it. Team Spaces start private unless your team changed the default. [Create a viewer link](/share) and test it while signed out. If you published anonymously, keep the claim link private and [claim the Space](/agents/anonymous-and-claim) before it expires.

## Build on the same Space

Keep your home page as HTML. Add a workshop list an editor can change, let students sign in, or accept reservations. [See how static files and SpacePress work together](/guides/static-and-spacepress).

| Task | Where to go |
| --- | --- |
| Publish and review | [Previews](/channels), [feedback](/comments), [versions and rollback](/versions), [client handoff](/guides/client-handoff) |
| Write and edit | [Pages](/pages), [collections](/collections), [editor](/editor), [WordPress](/wordpress), [stores](/woocommerce) |
| Build an app | [Forms](/forms), [actions](/actions), [accounts](/users), [database](/database), [uploads](/object-storage), [email](/email) |
| Connect services | [Workers](/functions), [connectors](/connectors), [webhooks](/webhooks), [scheduled tasks](/crons) |
| Run a Space | [Domains](/domains), [traffic rules](/traffic-rules), [analytics](/stats), [logs](/logs), [recovery](/exports) |
| Manage a team | [Roles](/teams), [agent approvals](/approvals), [plans and Boost](/pricing), [usage and budgets](/usage) |

Spacefast manages HTTPS, edge delivery, and automatic failover. See [what Spacefast manages](/infrastructure) and the [launch checklist](/production-checklist).

## Try a project

[Make a page editable](/guides/editable-page), [build a private dashboard](/guides/private-dashboard), or [take workshop bookings](/guides/workshop-booking). For an existing app, [add a feature](/guides#add-a-feature-to-an-existing-app) or [try a desktop or mobile companion](/guides#labs).

## Reference and platforms

[Follow a guide](/guides), [look up a command or API](/reference), or [check a term in the glossary](/glossary). To offer Spaces to your customers, start with [Spacefast for Platforms](/platforms).

## For AI assistants

Fetch the [docs index](https://spacefast.com/docs/llms.txt) and read individual pages as Markdown by appending `.md`, as in [publish.md](https://spacefast.com/docs/publish.md).

If someone asks for a domain name, [check availability and prices](/agents/domain-research) before suggesting names. You can do the research without an account.
