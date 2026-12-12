---
title: What can you build?
description: See how one Space can grow into a publication, shop, or booking app.
sidebar:
  order: 1.5
---

A photography school needs a schedule by Friday. Start with an HTML page. When the school hires an editor or starts taking bookings, add those features to the same Space. The address on the printed flyer still works.

## Start with a link

- **Event schedule.** [Publish a folder](/quickstart), point a QR code at the live address, and [change the program](/guides/update-a-space) without reprinting the flyer.
- **Private proof gallery.** [Share selected paths with a client](/guides/proof-gallery). Check which images open before sending the link.
- **Proposal.** [Turn an AI conversation into a deck](/guides/private-deck), then [collect comments on one version](/guides/client-review).

These projects can stay static. Spacefast handles [access](/share), [HTTPS](/domains/tls-certificates), [delivery and failover](/infrastructure), and [version history](/versions).

## Give someone else the editor

[SpacePress](/spacepress) is in private beta. Check your team's [Labs status](/labs) before publishing these projects.

| Project | Start with | Add when you need it |
| --- | --- | --- |
| School journal | [Posts and an editor](/guides/recipes/spacepress-blog) | [Scheduled updates](/drafts), [feeds and search](/search-and-feeds) |
| Workshop directory | [Collections and fields](/collections) | [A page per workshop](/pages) and [interactive filters](/interactive-components) |
| Online shop | [A WooCommerce storefront](/woocommerce) | Product pages, shipping rules, and checkout |

Already publish in WordPress? [Keep that editor and build a separate frontend](/guides/wordpress).

## Build a service people come back to

A workshop description belongs to an editor. A reservation belongs to a student. Store them separately so publishing the schedule never exposes a list of attendees.

1. [Add accounts to the HTML project](/guides/static-and-spacepress). Confirm that signed-out visitors reach the sign-in screen.
2. [Build a booking app](/guides/workshop-booking). Store each reservation with its owner and check what a second account can see.
3. Give staff [access to the records they need](/protect-pages). Run follow-up work in [background jobs](/jobs). To send [confirmation email](/email), verify your sending domain first.

For a smaller example of per-user records, [build a task list](/guides/recipes/spacepress-app).

## Connect other tools

A [Worker](/functions) can add an API or stream responses from an AI service alongside an existing frontend. A [private dashboard](/guides/private-dashboard) can read an approved CRM connection through [Connectors](/connectors). Check the connection's permissions as well as who can open the dashboard.

Give each instructor [a calendar with their own account](/guides/visitor-accounts). For a student portal, add [private attachments](/guides/private-attachments). If your team has [Labs access](/labs), you can also [sell a worksheet](/guides/test-checkout) or bring the app to [desktop](/guides/desktop-app) and [mobile](/guides/mobile-app).

To offer each school its own Space inside your product, start with [Spacefast for Platforms](/platforms).
