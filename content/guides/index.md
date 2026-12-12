---
title: Guides
description: Follow a project through publishing, review, launch, or recovery.
sidebar:
  label: Browse guides
---

[Publish a deck from a chat](/guides/private-deck), [update a Space without changing its address](/guides/update-a-space), or [keep a static home page and add sign-in](/guides/static-and-spacepress). To see how content, accounts, and data fit together, [build a workshop booking site](/guides/workshop-booking).

Already have a project? Go to [frameworks](#frameworks), [migrations](#migrate), or [launch and recovery](#launch-and-recovery).

## Publish and share

| Starting point | Walkthrough |
| --- | --- |
| A presentation in a chat | [Publish a deck and test the viewer link](/guides/private-deck) |
| Files on your computer | [Publish a folder of plain HTML](/guides/recipes/html) |
| A link you published without an account | [Claim the Space](/agents/anonymous-and-claim) |
| A schedule behind a QR code | [Update the page and check the same link](/guides/update-a-space) |

If a transfer stopped partway through, [resume the upload from your API client](/guides/resume-upload).

## Client work

1. [Send a private proof gallery](/guides/proof-gallery). Check which folders your client can open.
2. [Collect feedback on a preview](/guides/client-review). Keep the review on one version.
3. [Give your agent a screenshot to work from](/guides/screenshot-feedback). Compare the change on a new preview.
4. [Hand the Space to your client](/guides/client-handoff). Check ownership and reconnect the services they need.

If a reviewer sees the wrong version or a missing image, [check the link and its permissions](/guides/review-access).

## Sites and publishing

If you already run WordPress, [build a static frontend from the public REST API](/guides/wordpress). You can keep your current editor and publish without SpacePress.

To let editors publish inside a Space, [check your team's SpacePress access](/labs). Then [build a blog](/guides/recipes/spacepress-blog) or [let editors save notes as drafts](/guides/draft-notebook).

| What should an editor be able to do? | Guide |
| --- | --- |
| Change a landing page's copy, photos, and section order | [Make a page editable](/guides/editable-page) |
| Review and schedule an update to a published story | [Edit a post](/guides/edit-a-post) |
| Sort speakers by topic and make the lineup searchable | [Build a directory](/guides/speaker-directory) |
| Decide when an external site picks up an edit | [Read a collection in Astro](/guides/astro-content) |

## Build your first full-stack Space

Publishing the SpacePress projects below requires [private beta access](/labs). You can check the code locally first.

| Project | What you'll test |
| --- | --- |
| [Add accounts to static HTML](/guides/static-and-spacepress) | Keep the home page and run an account page and Worker beside it. |
| [Collect contact requests](/guides/contact-form) | Save the message before adding email delivery. |
| [Build a personal task list](/guides/recipes/spacepress-app) | Verify that two users see different records. |
| [Build a workshop booking site](/guides/workshop-booking) | Let editors manage the schedule and staff check reservations. |
| [Start a WooCommerce shop](/guides/start-a-shop) | Check the product and checkout pages before taking payments. |

## Add a feature to an existing app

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

- [Move a domain without interrupting email](/guides/domain-move).
- [Plan for a busy month](/guides/launch-budget) and check what a budget would pause.
- [Find out why a push never went live](/guides/git-troubleshooting).
- [Check campaign analytics and consent](/guides/campaign).
- [Trace a redirect, stale file, or slow page](/guides/route-checks).
- [Rehearse a release and rollback](/guides/release-recovery) or [recover missing data](/guides/recover-data).

## Labs

Check [your team's access](/labs) for each private beta before you start.

- [Test a digital download](/guides/test-checkout) with Spacefast Commerce.
- [Package a desktop app](/guides/desktop-app) for Mac, Windows, or Linux.
- [Open a mobile app](/guides/mobile-app) on an iPhone or Android phone with Expo Go.

## Starters

[Choose a template](/guides/starters) for a new project or add a starter to an existing one. For a demo or prompt, browse [examples](https://spacefast.com/recipes/).

## Frameworks

[Check framework detection and build settings](/guides/frameworks) before connecting a repository.

## Recipes

[HTML](/guides/recipes/html) · [Vite](/guides/recipes/vite) · [Next.js](/guides/recipes/next) · [Astro](/guides/recipes/astro) · [SvelteKit](/guides/recipes/sveltekit) · [Nuxt](/guides/recipes/nuxt) · [Docusaurus](/guides/recipes/docusaurus) · [Hugo](/guides/recipes/hugo) · [Workspaces](/guides/recipes/workspaces)

## Migrate

[Copy a public website](/guides/migrate), [move from another platform](/guides/migrate-from), or [migrate a Zero app](/guides/zero-migration).

[Cloudflare Pages](/guides/migrate-from/cloudflare-pages) · [GitHub Pages](/guides/migrate-from/github-pages) · [Glitch](/guides/migrate-from/glitch) · [here.now](/guides/migrate-from/here-now) · [Netlify](/guides/migrate-from/netlify) · [Val Town](/guides/migrate-from/val-town) · [Vercel](/guides/migrate-from/vercel)
