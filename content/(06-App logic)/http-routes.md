---
title: HTTP routes
description: Return private bookings or a public schedule as JSON. Choose a Worker for streaming and compatible npm packages.
sidebar:
  order: 3
---

Use an [action](/actions) when your app needs a typed read or write. Use an HTTP route when a client needs a specific URL, method, or response format.

| Need | File | Execution |
| --- | --- | --- |
| Read app records as the current visitor | `sp/app/api/bookings/route.ts` | Server route with the [Space DB ORM](/database#query-from-code) |
| Stream an AI response or use an npm dependency | `functions/api/chat.ts` | [Worker](/functions) |
| Keep a Worker endpoint beside an existing app page | `sp/app/api/chat/route.ts` starting with `"use worker";` | Worker |

## Return the visitor's bookings

Use the [bookings table](/tables) and [Sign in with Spacefast](/users). This handler answers `GET /api/bookings`. The access rule requires a signed-in visitor. The table limits the result to that visitor's own records.

```ts sp/app/api/bookings/route.ts
import type { RouteRequest, RouteCtx } from "spacepress";

export const access = "authenticated";

export async function GET(_request: RouteRequest, ctx: RouteCtx) {
  const rows = await ctx.db.bookings.list({ columns: { id: true }, limit: 20 });
  return Response.json(rows, { headers: { "Cache-Control": "private, no-store" } });
}
```

The first parameter is the HTTP request. The second provides the server context. This order differs from a [query or mutation](/actions). The private response must stay out of shared caches.

## Check route ownership

1. Run `sf check`. Give each path one handler. Look for an existing static file and check [routing order](/request-lifecycle) if the browser receives HTML instead of JSON.
2. Run `sf publish --target preview --dry-run --json` and inspect the app and Worker entries under `data.build`.
3. Publish a [preview](/channels) with `sf publish --target preview`. Keep the same version URL for every check.
4. Open `/api/bookings` as a visitor who can open the Space but is signed out of the app. Check that the request requires sign-in and returns no booking data.
5. [Create a booking for each of two students](/protect-pages#test-access-with-separate-accounts) in separate browser profiles. Open `/api/bookings` in both profiles. Match each response to the booking ID on that student's `/bookings` page. Neither response should contain the other student's booking ID.

In a Worker route, check access in the Worker or [call an action](/actions#call-actions-from-workers) that checks the visitor. Direct SQL through [`env.DB`](/database#how-a-space-gets-a-database) skips the table's access rules and only works on the live version.

## Download the public schedule

Give the [workshop booking site](/guides/workshop-booking) a JSON download at `/api/schedule`. Keep bookings out of the query. A visitor can open this route directly, even if you leave the download link off the page.

```ts sp/app/api/schedule/route.ts
import type { RouteRequest, RouteCtx } from "spacepress";

export const access = "anyone";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const rows = await db.workshops.list({
    where: { status: "published" },
    columns: { title: true, day: true, open: true },
    orderBy: { day: "asc" },
    limit: 100,
  });
  return Response.json(rows, {
    headers: { "Content-Disposition": 'attachment; filename="schedule.json"' },
  });
}
```

Run `sf check` and publish a new preview. In that version, publish one workshop and leave another as a draft. Open `/api/schedule` as a signed-out visitor with access to the Space. Open the downloaded `schedule.json` and compare it with `/workshops`. Check the published title, date, and registration status. The draft and student records should be absent.

The download covers up to 100 published workshops. For a longer schedule, [paginate the results](/tables#read-only-the-rows-and-fields-you-need).
