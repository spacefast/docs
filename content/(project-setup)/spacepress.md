---
title: Managed SpacePress
description: Write TypeScript pages and server logic for managed WordPress.
sidebar:
  order: 3
---

Spacefast runs your pages, data queries, actions, and jobs in a managed version of SpacePress. You write TypeScript in `sp/` and publish with `sf publish` or Git. Spacefast takes care of WordPress, the [database](/database), [files](/object-storage), [app users](/users) and the editor.

The compiler turns server code into PHP. Static files and browser scripts can live beside it. [Compare WordPress, SpacePress, and Spacefast](/wordpress-and-spacefast) or [add an account page to a static site](/guides/static-and-spacepress).

## Follow a workshop through the app

1. **Define the content.** A [workshops collection](/collections) describes the title, date, and description. An editor creates a workshop and saves a draft.
2. **Display it.** A [page](/pages) reads the published workshops and returns HTML. Add a [client component](/interactive-components) for browser interactions such as filtering the list.
3. **Take a reservation.** A [server action](/actions) reads the [signed-in student](/users) from `ctx.user` and checks the form before writing a booking to a [database table](/tables). Editors can change the description independently of the reservations.
4. **Control what each person sees.** Use [record access rules](/protect-pages) so a student can read their own bookings. A staff view can use a separate permission.
5. **Follow up.** Use a [job](/jobs) for work that can happen after the reservation succeeds, such as a confirmation message.

[Build the booking app](/guides/workshop-booking) or start with [an editor-managed blog](/guides/recipes/spacepress-blog).

## What runs where?

| Code | Where it runs |
| --- | --- |
| An HTML page and its browser scripts | Spacefast serves the files. The browser runs the scripts. |
| Server pages, queries, actions, and jobs in `sp/` | SpacePress compiles the server code to PHP for the managed WordPress runtime. |
| A component marked `"use client"` | The visitor gets initial HTML and browser code for the interaction. |
| A JavaScript endpoint in `functions/` | A Worker runs the handler. Use this for compatible npm packages and streaming. |
| `sp/app/api/chat/route.ts` starting with `"use worker";` | A Worker runs this [HTTP route](/http-routes) alongside your SpacePress pages. |

Keep a URL in one place. A matching HTML file can hide an app page. [Follow a request](/request-lifecycle) to see how routing rules and files interact.

## Code, content, and data

Publish code through Git or the [Spacefast CLI](/cli). Edit records in [SpacePress Admin](/editor). Review [editorial changes](/drafts) independently of a code release.

Each provisioned Space has a MySQL database. Each SpacePress preview version uses its own SQLite database. Promoting a version does not copy preview reservations into live MySQL. A [Worker](/guides/worker-actions) can call a query or mutation on the same version. See [Database](/database) before testing a migration.

## Check your code

Run [`sf check`](/cli/reference/check) from the project root. It checks your app’s schema and imports, validates routes and scans publishable files for possible secrets. Review any warnings about files the scan couldn’t cover.

SpacePress includes a linter and type checker for app code. When the compiler turns your server code into PHP, its formatter lays out the generated files. Use your editor or project formatter for the TypeScript you write.

If a server package needs JavaScript APIs the compiler doesn’t support, move that code into a [Worker](/functions) and [call an app action](/guides/worker-actions). [Check the local services and publish plan](/local-development#check-what-will-run) before publishing.
