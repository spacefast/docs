---
title: Protect pages and personal data
description: Require sign-in on a page and check that two students can only see their own bookings.
sidebar:
  order: 2
  label: Protect personal data
---

Keep the workshop schedule public and require [Sign in with Spacefast](/users) for `/bookings`. Add a [row filter](/tables#define-the-relationship) so a signed-in student can see only their own reservations, even when another route reads the same table.

## Require sign-in for a route

[Add the sign-in page](/users). Use the [bookings table](/tables) or the [workshop booking project](/guides/workshop-booking). A matching static file can hide an app route, so keep `bookings.html` and `bookings/index.html` out of the published files.

```tsx sp/app/bookings/page.tsx
import { db } from "spacepress/server";
export const access = "authenticated";

export default async function Bookings() {
  const rows = await db.bookings.list({ columns: { id: true }, limit: 20 });
  return (
    <main>
      <h1>My bookings</h1>
      {rows.length === 0 && <p>No bookings yet.</p>}
      <ul>{rows.map((row) => <li key={row.id}>Booking #{row.id}</li>)}</ul>
    </main>
  );
}
```

The page's `access` rule requires sign-in. The table's `read` rule filters the results by the current student's ID. You need both checks. A page rule alone leaves other ways to read the records, such as a separate [HTTP route](/http-routes).

## Test access with separate accounts

Run `sf check` and publish a [preview](/channels) to a test Space. Give both students [access to that version](/share). Use the same preview URL throughout so both accounts read from [the same database](/database#how-a-space-gets-a-database).

1. Open `/bookings` as a visitor who can open the Space but has signed out of the app. Check that the page reveals no bookings.
2. Sign in as a test student. Create a booking for an open workshop. Open `/bookings` and note the booking number.
3. In a separate browser profile, sign in as a different student. Open the same URL. The first booking number must stay hidden.
4. Create a booking as the second student. Refresh both pages. Each student should see only their own number.

Repeat the check on any [HTTP route](/http-routes#check-route-ownership) or [Worker](/actions#check-which-visitor-the-worker-sees) that returns bookings. If either student sees the other's record, check that the table uses the signed-in identity and that the page reads through `db.bookings`. A read through `db.system` skips the row filter. Keep staff views behind an explicit role check.
