---
title: How the app runtime works
description: Write TypeScript pages and server logic for managed WordPress.
sidebar:
  order: 2
  label: How the app runtime works
---

Spacefast runs your pages, data queries, actions, and jobs in a managed version of SpacePress. You write TypeScript in `sp/` and publish with `sf publish` or Git. Spacefast takes care of WordPress, the database connection, and the editor.

The compiler turns server code into PHP. Static files and browser scripts can live beside it. [Compare WordPress, SpacePress, and Spacefast](/wordpress-and-spacefast) or [add an account page to a static site](/guides/static-and-spacepress).

## Follow a workshop through the app

1. **Define the content.** A Workshop collection in [Spacefast Collections](/collections) describes the title, date, and description. An editor creates a workshop and saves a draft.
2. **Display it.** A [page](/pages) reads the published workshops and returns HTML. Add a [client component](/interactive-components) for browser interactions such as filtering the list.
3. **Take a reservation.** A [server action](/actions) reads the [signed-in student](/users) from `ctx.user` and checks the form before writing a booking to a [Space DB table](/tables). Editors can change the description independently of the reservations.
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

Coming from Zero? A Zero 0.8 version used either a capsule or a Worker. A single version can now serve HTML, SpacePress pages, and Workers together. [Identify your Zero project and plan the migration](/guides/zero-migration).

## Code, content, and data

Publish code through Git or the [Spacefast CLI](/cli). Edit records in [SpacePress Admin](/editor). Review [editorial changes](/drafts) independently of a code release.

Each provisioned Space has a MySQL database. Each SpacePress preview version uses its own SQLite database. Promoting a version does not copy preview reservations into live MySQL. A Worker can query `env.DB` only on the live version. See [Database](/database) before testing a migration.

Read the [SpacePress framework reference](https://spacepress.dev/docs/) for the language and compiler. For publishing on Spacefast, use [the Spacefast project workflow](/local-development).
