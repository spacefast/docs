---
title: Find a guide
description: Choose a project and check the result.
sidebar:
  groups:
    getting-started: Start with what you have
    frameworks: Run your framework
    existing-projects: Add to an existing project
    content: Publish editable content
    apps: Build an app
    integrations: Use agents and services
    review: Review and hand over
    launch: Launch and verify
    recovery: Reliability and recovery
    migration: Move to Spacefast
    labs: Labs
---

Choose a task below. Each walkthrough includes a prompt you can copy and a way to check the result. Give your agent the project or Space you want it to work on. Review the proposed changes before publishing.

**Ask your agent to pick a guide.**

> I want to add bookings to my workshop site. Look at the current project, find the relevant Spacefast guides and tell me what I can keep. Link to the first step, list the decisions you need from me and explain how we’ll test privacy. Leave the project unchanged.

**Try building a workshop site in one Space.**

1. [Publish a schedule](/guides/recipes/html) or bring your [existing frontend](/guides/frameworks). Check the link on a phone.
2. [Add a contact form](/guides/contact-form). Check that only admins can read messages.
3. [Give instructors an editor](/guides/editable-page). Reorder the directions and check that the address stays the same.
4. [Take bookings](/guides/workshop-booking). Try a duplicate booking and sign in as a second student.

Already have a project? Jump to [frameworks](#frameworks), [migrations](#migrate), or [launch and recovery](#launch-and-recovery).

## Publish and share

| Starting point | Walkthrough |
| --- | --- |
| A presentation in a chat | [Publish a deck and test the viewer link](/guides/private-deck) |
| Files on your computer | [Publish a folder of plain HTML](/guides/recipes/html) |
| A link you published without an account | [Claim the Space](/agents/anonymous-and-claim) |
| A schedule behind a QR code | [Update the page and check the same link](/guides/update-a-space) |

[Start from a repository or example](/guides/start-from-code) for an independent copy. [Switch agents](/guides/switch-agents) to keep working on the same Space.

If a transfer stopped partway through, [resume the upload from your API client](/guides/resume-upload).

## Client work

1. [Send a private proof gallery](/guides/proof-gallery). Check which folders your client can open.
2. [Collect feedback on a preview](/guides/client-review). Keep the review on one version.
3. [Give your agent a screenshot to work from](/guides/screenshot-feedback). Compare the change on a new preview.
4. [Hand the Space to your client](/guides/client-handoff). Check ownership and reconnect the services they need.

If a reviewer sees the wrong version or a missing image, [check the link and its permissions](/guides/review-access).

## Sites and publishing

If you already run WordPress, [build a static frontend from the public REST API](/guides/wordpress). You can keep your current editor and publish without SpacePress.

To let editors publish inside a Space, [build a blog](/guides/recipes/spacepress-blog) or [let editors save notes as drafts](/guides/draft-notebook).

| What should an editor be able to do? | Guide |
| --- | --- |
| Change a landing page's copy, photos, and section order | [Make a page editable](/guides/editable-page) |
| Review and schedule an update to a published story | [Edit a post](/guides/edit-a-post) |
| Sort speakers by topic and make the lineup searchable | [Build a directory](/guides/speaker-directory) |
| Decide when an external site picks up an edit | [Read a collection in Astro](/guides/astro-content) |

<a id="build-your-first-full-stack-space"></a>

## Build your first full-stack app

Spacefast manages [SpacePress](/spacepress) for the pages, accounts, data and files in these projects. Run `sf check` locally, then publish a [preview](/channels) to try it with test accounts.

| Project | What you'll test |
| --- | --- |
| [Add accounts to static HTML](/guides/static-and-spacepress) | Keep the home page and run an account page and Worker beside it. |
| [Collect contact requests](/guides/contact-form) | Save the message before adding email delivery. |
| [Build a personal task list](/guides/recipes/spacepress-app) | Verify that two users see different records. |
| [Build a workshop booking site](/guides/workshop-booking) | Let editors manage the schedule and staff check reservations. |

## Add a feature to an existing app

- [Add a managed booking page to Next.js](/guides/next-managed) and keep the existing homepage.
- [Search workshops and confirm a booking from a Worker](/guides/worker-actions). Check who can change the booking.
- [Upload a private PDF](/guides/private-attachments) and check who can download it.
- [Connect a React frontend](/guides/react-frontend) and keep two screens in sync.
- [Send a booking confirmation](/guides/booking-email) and [close registration each day](/guides/registration-cutoff).
- [Stream a reply from an AI model](/guides/streaming-ai) with a Worker beside static HTML.

## Internal tools and teams

Choose whose account to use. [Build a private CRM dashboard](/guides/private-dashboard) with a shared read-only connection, or [let each visitor connect a calendar](/guides/visitor-accounts). Connectors are in public beta on Go and higher.

- [Set up a team agent](/guides/team-agent) to apply your brand and conventions.
- [Review access and export an audit log](/guides/team-audit).
- [Prepare for a teammate leaving](/guides/team-offboarding) to keep publishing and integrations working.

Building a product for other teams? [Create a customer Space in a test tenant](/platforms/partner-api).

## Launch and recovery

- [Check what preview data can change](/guides/preview-data) and [rehearse a migration](/guides/recovery-drill).
- [Trace one request](/guides/trace-request) or [find the source of a duplicate consent banner](/guides/consent-check).
- [Identify the caller of an IP-restricted API](/guides/network-access).
- [Move a domain without interrupting email](/guides/domain-move).
- [Plan for a busy month](/guides/launch-budget) and check what a budget would pause.
- [Find out why a push never went live](/guides/git-troubleshooting).
- [Check campaign analytics and consent](/guides/campaign).
- [Trace a redirect, stale file, or slow page](/guides/route-checks).
- [Rehearse a release and rollback](/guides/release-recovery) or [recover missing data](/guides/recover-data).

## Labs

Check [your team's access](/labs) for each private beta before you start.

- [Package a desktop app](/guides/desktop-app) for Mac, Windows, or Linux.
- [Open a mobile app](/guides/mobile-app) on an iPhone or Android phone with Expo Go.

## Starters

[Choose a template](/guides/starters) for a new project or add a starter to an existing one. For a demo or prompt, browse [examples](https://spacefast.com/recipes/).

## Frameworks

Run [Next.js](/guides/recipes/next), [Astro](/guides/recipes/astro) or [Nuxt](/guides/recipes/nuxt) independently. [Check framework detection and build settings](/guides/frameworks) before connecting a repository.

## Recipes

[HTML](/guides/recipes/html) · [Vite](/guides/recipes/vite) · [Next.js](/guides/recipes/next) · [Astro](/guides/recipes/astro) · [SvelteKit](/guides/recipes/sveltekit) · [Nuxt](/guides/recipes/nuxt) · [Docusaurus](/guides/recipes/docusaurus) · [Hugo](/guides/recipes/hugo) · [Workspaces](/guides/recipes/workspaces)

## Migrate

[Copy a public website](/guides/migrate) or [move from another platform](/guides/migrate-from).

[Cloudflare Pages](/guides/migrate-from/cloudflare-pages) · [GitHub Pages](/guides/migrate-from/github-pages) · [Glitch](/guides/migrate-from/glitch) · [here.now](/guides/migrate-from/here-now) · [Netlify](/guides/migrate-from/netlify) · [Val Town](/guides/migrate-from/val-town) · [Vercel](/guides/migrate-from/vercel)
