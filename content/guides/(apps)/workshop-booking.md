---
title: Build a workshop booking site
description: Publish a schedule, accept bookings, and show staff a roster.
sidebar:
  order: 3
  label: Take workshop bookings
---

Field School needs to publish new photography workshops without a code change. Keep the homepage in HTML. Use [Collections](/collections) for the schedule and [app users](/users) for sign-in. Store bookings in a [table](/tables). Spacefast manages SpacePress for all three. An editor can open or close registration for each workshop.

This example accepts everyone who books while registration is open. It doesn't count down a fixed number of seats or collect payments. To have staff invite students instead, see [Confirm a booking](/guides/worker-actions#confirm-a-booking).

Check the project locally with the [CLI](/cli). Sign in before publishing and use a test Space with test accounts.

**Let students book a workshop from the existing site.**

> Keep my HTML homepage and add a searchable workshop schedule to the same Spacefast project. Use a collection for editors, app users for sign-in and a table with one booking per student and workshop. Restrict the roster to editors. Test duplicate submissions and a booking attempted after an editor closes registration. Use local sample data and show me the results before publishing.

## Keep the homepage static

Start a new project. If you have an HTML site, work in a copy of the complete folder and skip the first two commands.

```bash
sf init field-school --template static
cd field-school
sf add auth
```

The [sign-in starter](/guides/starters) adds a login screen and an account page at `/account`. Keep the app settings it generates. You’ll add the workshop data in `sp/schema.ts`.

Create `index.html`, or add the workshop link to your existing homepage.

```html index.html
<!doctype html>
<html lang="en">
<title>Field School</title>
<h1>Field School</h1>
<a href="/workshops">Find a workshop</a>
</html>
```

Keep `/workshops` and `/staff` free of static files. An old `workshops/index.html` can [hide the app page](/request-lifecycle).

## Give editors a schedule and students private bookings

Add `sp/schema.ts`. Use a [collection](/collections) for the schedule so editors can save drafts. Store the bookings in a [table](/tables) so the database can enforce one row per workshop and student.

```ts sp/schema.ts
import { collection, f, table } from "spacepress";

export const workshops = collection(
  {
    title: f.text().min(1).max(120),
    slug: f.slug({ source: "title" }),
    content: f.richText().optional(),
    day: f.date(),
    open: f.boolean().default(false),
  },
  { label: "Workshops", access: { read: "anyone" } },
);

export const bookings = table(
  { workshopId: f.ref(workshops), studentId: f.integer() },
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

The `read` rule limits a student's query to their own rows. Direct writes are disabled. The unique index also covers simultaneous requests, such as two tabs submitting the same form.

## Check registration on the server

Add `sp/actions.ts`. The form sends only a workshop ID. Take the student's ID from the signed-in account. Check the workshop again on submission because an editor can close registration while a student has the page open.

```ts sp/actions.ts
import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";

export const reserve = mutation(
  { access: "authenticated" },
  async ({ db, user }, { workshopId }: { workshopId: number }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const workshop = await db.workshops.get(workshopId);
    if (!workshop || workshop.status !== "published" || !workshop.open) {
      throw new HttpError(409, "closed", "Registration is closed.");
    }
    const key = { workshopId, studentId: user.id };
    const prior = await db.bookings.count({ where: key });
    if (prior > 0) return { message: "Already booked." };
    await db.system.bookings.create(key);
    return { message: "Booked " + workshop.title };
  },
);
```

The action uses `db.system` for one operation. It inserts the pair of IDs after the checks pass. That write bypasses the table's access rules, so keep the input limited to those two values.

## Search workshops and take bookings

Create `sp/app/workshops/page.tsx`. The search form lets visitors filter published workshops by a word in the title or description. A signed-in student sees a booking button on open workshops and a confirmation on workshops they've booked.

```tsx sp/app/workshops/page.tsx
import { f } from "spacepress";
import { type PageProps, useFormState } from "spacepress/app";
import { reserve } from "../../actions";

export const search = { q: f.text().default("") };

export default async function Workshops({ db, user, search }: PageProps) {
  const events = await db.workshops.list({
    where: { status: "published" },
    search: search.q,
    orderBy: { day: "asc" },
  });
  const mine = user ? await db.bookings.list({ limit: 100 }) : [];
  const state = useFormState(reserve);
  return (
    <main>
      <h1>Workshops</h1>
      <form method="get">
        <label>Find <input name="q" defaultValue={search.q} /></label>
        <button>Search</button>
      </form>
      {events.length === 0 && <p>No workshops found.</p>}
      {!user && <a href="/__spacefast/sign-in?return=/workshops/">Sign in to book</a>}
      {state.result && <p role="status">{state.result.message}</p>}
      {state.error && <p role="alert">{state.error.message}</p>}
      {events.map((event) => (
        <section key={event.id}>
          <h2>{event.title}</h2>
          <p>{event.day}</p>
          {mine.some((row) => row.workshopId === event.id) && <p>You booked this workshop.</p>}
          {!event.open && <p>Registration closed</p>}
          {user && event.open && !mine.some((row) => row.workshopId === event.id) && (
            <form action={reserve}>
              <input type="hidden" name="workshopId" value={event.id} />
              <button>Book a place</button>
            </form>
          )}
        </section>
      ))}
    </main>
  );
}
```

The schedule checks up to 100 bookings for the signed-in student. If a student has more, the page can show a booking button for a workshop they've already booked. Paginate their bookings before using this example for a larger history.

For a longer description, add the [workshop detail page](/pages#give-each-workshop-a-detail-page). The schema already supplies the slug and content fields. Keep the booking form on the schedule.

## Give staff a separate view

An editor can close registration while checking the roster. Limit the [mutation](/actions) to editors as well as the page. The action accepts only the workshop ID and sets a fixed value.

```ts sp/controls.ts
import { mutation } from "spacepress";

export const closeRegistration = mutation(
  { access: "editor" },
  async ({ db }, { id }: { id: number }) => {
    await db.workshops.update(id, { open: false });
    return { message: "Registration closed." };
  },
);
```

Only editors and admins should see the whole roster. The page checks the role before using `db.system` to read across students.

```tsx sp/app/staff/page.tsx
import { useFormState, type PageProps } from "spacepress/app";
import { closeRegistration } from "../../controls";

export const access = "editor";

export default async function Staff({ db }: PageProps) {
  const rows = await db.system.bookings.list({ limit: 50 });
  const events = await db.workshops.list({ where: { status: "published", open: true } });
  const state = useFormState(closeRegistration);
  return (
    <main>
      <h1>Bookings</h1>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>Workshop {row.workshopId}, student {row.studentId}</li>
        ))}
      </ul>
      <h2>Open workshops</h2>
      {state.result && <p role="status">{state.result.message}</p>}
      {state.error && <p role="alert">{state.error.message}</p>}
      {events.map((event) => (
        <form key={event.id} action={closeRegistration}>
          <input type="hidden" name="id" value={event.id} />
          <button>Close registration for {event.title}</button>
        </form>
      ))}
    </main>
  );
}
```

This view lists up to 50 bookings. For a larger class, add pagination before relying on it for attendance.

## Check a preview with separate accounts

Use a separate test account for each student. Sign in with `sf login` and check your team with `sf whoami`.

```bash
sf check
sf publish --target preview --dry-run --json
```

For this site, look for both `data.build.static` and `data.build.spacepress` in the plan. Choose one destination before uploading.

- **New private Space.** In an unlinked project, replace `TEAM` with the team slug or ID and run `sf publish --team TEAM --target preview --access private`.
- **Existing test Space.** Replace `YOUR_TEST_SPACE` with its ID and run `sf publish --space YOUR_TEST_SPACE --target preview`. Check its [existing grants](/share#sharing-uses-grants), including any for all versions. A preview keeps the Space’s access settings.

Check the version URL signed out before sharing it. Give each tester [viewer access](/share#create-a-share-link) to `version:<id>` using the version ID from the receipt. Cover the paths they’ll test, including any API routes. A live grant alone won’t open the preview.

For the booking test, include `/staff` in the viewer grant. That way you can check that the app itself denies students access. On the version URL, use [Sign in with Spacefast](/users) to sign in to the app.

Keep the version separate from live for all the checks. [Preview data](/guides/preview-data) stays in that version’s SQLite database.

1. As an editor, open [SpacePress Admin](/editor) for that version. In **Workshops**, create **Night photography**, set a date, and turn on **Open**. Save a draft. The workshop should stay off the schedule.
2. Publish the workshop in the editor. Open the homepage and follow **Find a workshop**. Search for **night**. You should see the title and date. Search for **portrait** and check for **No workshops found**. Clear the search.
3. Sign in as a student and choose **Book a place**. Reload the page. You should still see **You booked this workshop**.
4. Sign in as a different student in a separate browser profile. Check that the booking button is available and that `/staff` refuses access. Leave the schedule open.
5. As the editor, open `/staff` and select **Close registration for Night photography**. Submit the second student's old form. It should report **Registration is closed**. Reload the schedule. Both students can still see the closed workshop.
6. Open `/staff` as the editor. Only the first student's booking should appear.

For a real class, [invite a reviewer](/guides/client-review) before launch. You can also [send a booking confirmation](/guides/booking-email), [close past workshops each day](/guides/registration-cutoff), or [offer the schedule as a download](/http-routes#download-the-public-schedule).
