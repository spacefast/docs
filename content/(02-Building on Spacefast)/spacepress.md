---
title: How SpacePress works
description: Write TypeScript pages and server logic for managed WordPress.
sidebar:
  order: 2
  label: How SpacePress works
---

SpacePress turns TypeScript into an application that runs on WordPress. Write a page in TSX, define the fields an editor can change, and decide which records each visitor can read. Spacefast compiles and runs the application when you publish.

**Private beta.** Your team needs [SpacePress enabled in Labs](/labs) to publish. While you wait, you can [publish HTML](/guides/recipes/html) and [add a Worker](/functions).

## Follow a workshop through the app

1. **Define the content.** A Workshop [collection](/collections) describes the title, date, and description. An editor creates a workshop and saves a draft.
2. **Display it.** A [page](/pages) reads the published workshops and returns HTML. Add a [client component](/interactive-components) for browser interactions such as filtering the list.
3. **Take a reservation.** A [server action](/actions) checks the visitor and the submitted fields before it writes a booking to a [table](/tables). Editors can change the description independently of the reservations.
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

Keep a URL in one place. A matching HTML file can hide an app page. [Follow a request](/request-lifecycle) to see how routing rules and files interact.

## Code, content, and data

Publish code through Git or the [Spacefast CLI](/cli). Edit records in [SpacePress Admin](/editor). Review [editorial changes](/drafts) independently of a code release.

Each provisioned Space has a MySQL database. Each SpacePress preview version uses its own SQLite database. Promoting a version does not copy preview reservations into live MySQL. A Worker can query `env.DB` only on the live version. See [Database](/database) before testing a migration.

Read the [SpacePress framework reference](https://spacepress.dev/docs/) for the language and compiler. For publishing on Spacefast, use [the Spacefast project workflow](/local-development).
