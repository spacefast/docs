---
title: Tables, queries, and access rules
description: Link records and control who can read each row.
sidebar:
  order: 4
  label: Tables, relationships and queries
---

Use a table for records the app manages. At Field School, editors publish workshop descriptions in a [collection](/collections). When a student reserves a place, the app adds a row to the bookings table. A read rule limits students to their own bookings, and a unique index prevents duplicate bookings even when two requests arrive together.

Define those rules once in the [database schema](/database). A [query or mutation](/actions) can reuse them when a form, a [Worker](/guides/worker-actions) or an [Ability](/abilities) calls the operation.

## Define the relationship

Start with the [workshops example](/collections#define-collections-and-tables-in-typescript) in `sp/schema.ts`. If you already built the [booking site](/guides/workshop-booking), keep its table and compare the rules below. Each export name must be unique.

```ts sp/bookings.ts
import { f, table } from "spacepress";
import { workshops } from "./schema";

export const bookings = table(
  {
    studentId: f.integer(),
    workshopId: f.ref(workshops),
    staffNote: f.text().optional().access({ read: "editor" }),
  },
  {
    access: {
      read: ({ user }) => user ? { studentId: user.id } : false,
      create: false,
      update: false,
      delete: false,
    },
  },
).index(["workshopId", "studentId"], { unique: true });
```

- `f.ref(workshops)` links each booking to an existing workshop.
- The unique index covers the pair of workshop and student IDs. Different students can book the same workshop.
- The read filter selects the current student's rows. Signed-out requests get no rows. The field rule adds a separate requirement for `staffNote`. Editors still need access to the row itself.
- Direct writes are disabled. The [mutation](#create-a-booking-for-the-signed-in-student) checks the request and sets the student ID itself.

## Create a booking for the signed-in student

An editor can close registration while a student has the form open. Use a [mutation](/actions) to check again on submission. This example accepts one booking per student and open workshop. It has no seat limit.

```ts sp/submissions.ts
import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";

export const requestBooking = mutation(
  { access: "authenticated", rateLimit: "5/min" },
  async (ctx, input: { workshopId: number }) => {
    const member = ctx.user;
    if (!member) throw new HttpError(401, "sign_in", "Sign in first.");
    const workshop = await ctx.db.workshops.get(input.workshopId);
    if (!workshop || workshop.status !== "published" || !workshop.open) {
      throw new HttpError(404, "not_found", "Workshop unavailable.");
    }
    const row = await ctx.db.system.bookings.create({
      studentId: member.id,
      workshopId: workshop.id,
    });
    return { id: row.id };
  },
);
```

The workshop lookup uses the caller's permissions. The call to `ctx.db.system` bypasses record permissions, so use it only after the checks. The browser supplies a workshop ID. It cannot pick the student or add a staff note.

Run `sf check` and test with [separate accounts](/protect-pages). Try booking the same workshop twice and check that only one row exists. A unique constraint can reject a concurrent submission. For a form that also handles an existing reservation, see [Build a workshop booking site](/guides/workshop-booking).

## Read only the rows and fields you need

Inside a query or mutation, use `ctx.db.bookings.list({ limit: 20 })` for a page of records, `ctx.db.bookings.get(id)` for one, or `ctx.db.bookings.count()` for a total. Use `where` to narrow the results and `columns` to select fields. For longer lists, pass the cursor from `paginate` to the next call until it returns `null`.

Return only the fields the caller needs. For example, a count of the current student's bookings can use `ctx.db.bookings.count()` without sending any student IDs or staff notes to the browser.

For new fields on existing rows, [plan a schema change](/schema-changes) before you publish.

## Test a staff note on a related record

Use a fresh copy of the examples above with [sign-in](/users) enabled. In `requestBooking`, add `staffNote: "Test note",` beside `studentId: member.id,` in the object passed to `create`. Use a fixed test value on the server. Keep it out of the form inputs.

Add a page so a student and an editor can each book one workshop.

```tsx sp/app/trial/page.tsx
import { db } from "spacepress/server";
import { requestBooking } from "../../submissions";

export const access = "authenticated";

export default async function Trial() {
  const events = await db.workshops.list({ where: { status: "published", open: true } });
  return (
    <main>
      {events.map((event) => (
        <form key={event.id} action={requestBooking}>
          <input type="hidden" name="workshopId" value={event.id} />
          <button>Book {event.title}</button>
        </form>
      ))}
      <a href="/api/field-check">Check my records</a>
    </main>
  );
}
```

Read the bookings directly and through the reverse relation on the workshop. Both reads use the current visitor's permissions. Keep this diagnostic route on the test project.

```ts sp/app/api/field-check/route.ts
import type { RouteRequest, RouteCtx } from "spacepress";

export const access = "authenticated";

export async function GET(_request: RouteRequest, { db }: RouteCtx) {
  const direct = await db.bookings.list({ limit: 10 });
  const related = await db.workshops.list({
    where: { status: "published" }, with: { bookings: true }, limit: 10,
  });
  return Response.json({ direct, related }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
```

1. Run `sf check` and publish a [preview](/channels). As an editor, publish a workshop with **Open** turned on.
2. In separate browser profiles, sign in as the editor and as a student. Open `/trial` in each and book the workshop once.
3. Select **Check my records**. Each profile should see only its own booking under `direct` and in the workshop's `bookings` list under `related`.
4. Check the editor response for **Test note** in both places. The student's response should omit `staffNote` in both places. Check the JSON even if the page never displays the value.

The role check controls a field. It doesn't give the editor access to every student's row. For an editor-only roster, see [the staff view](/guides/workshop-booking#give-staff-a-separate-view).
