---
title: Search workshops and confirm a booking from a Worker
description: Call a public query and protect a booking change.
sidebar:
  label: Queries and writes in a Worker
  order: 7
---

Use the [workshop collection](/collections) and the [findWorkshops query](/search-and-feeds#search-workshops). The query selects published workshops and returns only their titles and slugs. Keep those rules in the query so a page and a Worker can use the same search.

If your frontend can already call the query, use it directly. Add this Worker when a JavaScript client needs a specific URL or response format. Choose a project with an available [Worker](/functions).

**Reuse the workshop search in a JavaScript endpoint.**

> Check whether this Spacefast project can run a Worker route at `/api/workshop-search`. If it can, add the route. Call the existing `findWorkshops` query through `env.SPACE.action`. Keep database access in the query. Run `sf check` and `sf build`. Show me the preview plan and explain how to test the missing term and a draft workshop. Stop before publishing.

## Add a search endpoint

Create `sp/app/api/workshop-search/route.ts`. Keep the directive first. After saving the route, run `sf build` to generate the [Worker types](/local-development#check-a-worker-build) it imports.

```ts sp/app/api/workshop-search/route.ts
"use worker";

import type { RouteContext } from "../../../_generated/worker";

export async function GET(request: Request, { env }: RouteContext) {
  const term = new URL(request.url).searchParams.get("term")?.trim();
  if (!term) {
    return Response.json({ error: "Enter a search term." }, { status: 400 });
  }
  const { data } = await env.SPACE.action("findWorkshops", { term });
  return Response.json(data);
}
```

`env.SPACE.action` calls an exported query or mutation by name. The lower-level `env.SPACE.query` helper takes a URL path. The operation runs against the managed app for that version. A Worker call alone does not establish that a visitor has signed in.

## Verify the results

1. Run `sf check` and inspect `sf publish --target preview --dry-run --json`. Check the project root and Worker route. With permission, [publish to a new private Space or an existing test Space](/guides/workshop-booking#check-a-preview-with-separate-accounts).
2. On that preview, publish **Night photography** in the editor and save **Night portraits** as a draft. If you already created these entries for the search example, reuse them.
3. Open `/api/workshop-search?term=night` on the same preview hostname. For a reviewer, scope the [viewer link](/share#create-a-share-link) to this version and the path `/api/workshop-search`. Access to the schedule alone won’t open the endpoint. Expect the title and slug for **Night photography**. Check that the draft and private fields are absent.
4. Repeat as an editor who can see the draft. The public search should still omit it. Request the endpoint without a term and check for HTTP 400.

## Confirm a booking

In the [runnable Field School project](https://github.com/spacefast/examples/tree/2350cd4768115c62cae24ad8720357856321ed75/spacepress-workshop), an editor invites a student to a workshop. Only that student can confirm the booking. The table lets each student read their own invitations and blocks direct edits. The mutation checks the student and the registration window before it updates one field.

If you started with the [self-service booking site](/guides/workshop-booking), add `confirmed: f.boolean().default(false)` beside `studentId` in the `bookings` table in `sp/schema.ts`. Append the mutation to `sp/actions.ts` and reuse its imports. This adds confirmation to existing bookings.

For invitation-only registration, use the runnable project’s [editor-only creation rule](https://github.com/spacefast/examples/blob/2350cd4768115c62cae24ad8720357856321ed75/spacepress-workshop/sp/schema.ts) and omit the self-service `reserve` action and form.

```ts sp/actions.ts
import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";

export const confirmBooking = mutation(
  { access: "authenticated" },
  async ({ db, user }, { bookingId }: { bookingId: number }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const booking = await db.bookings.get(bookingId);
    if (!booking || booking.studentId !== user.id) {
      throw new HttpError(404, "not_found", "Booking not found.");
    }
    const workshop = await db.workshops.get(booking.workshopId);
    if (!workshop || workshop.status !== "published" || !workshop.open) {
      throw new HttpError(409, "closed", "Registration is closed.");
    }
    if (!booking.confirmed) {
      await db.system.bookings.update(booking.id, { confirmed: true });
    }
    return { confirmed: true };
  },
);
```

The [POST handler](https://github.com/spacefast/examples/blob/2350cd4768115c62cae24ad8720357856321ed75/spacepress-workshop/sp/app/api/confirm-booking/route.ts) checks the request origin, JSON content type and booking ID. This example uses WordPress sign-in. The handler rejects requests without a login cookie before calling the app because a [Worker without visitor cookies can act as a service](/actions#check-which-visitor-the-worker-sees). The app verifies the session. A cookie alone grants no permission.

```ts
const { data } = await env.SPACE.action("confirmBooking", { bookingId: input.bookingId });
return Response.json(data);
```

Send the booking ID in the body of a POST request to `/api/confirm-booking`. Never accept a student ID from the caller.

## Test the write locally

Follow the [local permission test](https://github.com/spacefast/examples/tree/2350cd4768115c62cae24ad8720357856321ed75/spacepress-workshop#run-the-permission-test-locally). The test runs the compiled Worker against a disposable WordPress site. It supplies the user locally, so check the real sign-in flow separately on an authorized preview.

| Attempt | Expected result |
| --- | --- |
| Sign out or use an expired session | 401, no change |
| Confirm another student's booking | 404, the same as a missing booking |
| Edit the row directly as its owner | 403, no change |
| Confirm after registration closes | 409, no change |
| Confirm your own open invitation | 200, `confirmed` is true on the next read |

Check the saved row after every denial. Repeat the test [through the Ability](/abilities#confirm-a-booking) with a different invitation.
