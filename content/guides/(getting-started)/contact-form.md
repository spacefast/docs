---
title: Add a contact form to your site
description: Save a message and verify delivery.
sidebar:
  label: Add a contact form
  order: 3
---

A visitor wants to know whether to bring a camera to your workshop. Give them a form at `/contact`. The [form starter](/guides/starters) saves the message in a table and queues an email. Check each outcome separately so you can tell a missing submission from a delivery problem.

Sign in to the [Spacefast CLI](/cli) before publishing. For email delivery, use a custom domain you control.

## Ask an agent

**Use this prompt with an agent that can edit your project.**

> Add a link labeled “Ask about a workshop” to the schedule. Put the form at /contact. Use the Spacefast form starter if the path is available. Keep the existing page and styling. Save messages for admins only. Check invalid input, then show me the changes. Ask me for the destination inbox before enabling delivery.

For a local project, the commands below show the steps your agent can take. If you already have a form, check its destination, access rules and delivery settings before deciding whether to replace anything.

## Add the form

For an existing site, run `sf add form --dry-run` in the complete project folder. Check that no static file serves `/contact`. If both `sp/contact.ts` and `sp/app/contact/page.tsx` show `would-create`, run `sf add form` there. If either shows `skipped`, use a separate test project and compare the starter files with yours before combining them.

To create a separate test project, run these commands from outside the site folder.

```bash
sf init contact-demo --template static
cd contact-demo
sf add form
```

Open `sp/app/contact/page.tsx` to see the fields. In `sp/contact.ts`, find `sendContactMessage`. It validates the fields and writes to `contactMessages`. Visitors can submit the form, but only admins can read the stored messages through the app.

The starter also limits repeated submissions. Review the proposed configuration. A project with an inline `app` in `spacefast.config.ts` can use it. On plain HTML projects the CLI can add `spacepress.config.ts`. Keep the existing site files in the configured static folder.

Add a link from the schedule and give the form the same heading and styles as the rest of the site.

```html
<a href="/contact">Ask about a workshop</a>
```

Run `sf check` and `sf publish --target preview --dry-run --json` from the project root. With permission, publish a [preview](/channels) and follow the link. Try an invalid email address and check the error. Check that a visitor cannot read stored messages. [Preview email is held by default](/guides/preview-data). Check for an override before submitting test data.

## Test storage before email

For this test, leave out the entire `await ctx.mail.send(...)` call in `sp/contact.ts`. Keep the line that creates the row and the `return { id: row.id };` below it. Change the success text in the page to **Message saved**.

Run the checks, then publish to a new private test Space. This step creates a live version so you can inspect its MySQL rows. The `--access` flag sets the initial audience only when creating a team-owned Space. On an existing Space, check [sharing](/share) first and review changes in a [preview](/channels) before you update live.

```bash
sf check
sf publish --access private
```

1. On the live URL, open `/contact` and submit **First form test** with a test address you control. Check for **Message saved**.
2. Run `sf db tables` in the linked project. Find the table for `contactMessages`.
3. Replace `TABLE` in `sf db rows list TABLE` with that table name. Find **First form test** in the [saved rows](/database#inspect-tables-and-rows).

A [managed app preview](/guides/preview-data) has its own SQLite database. A submission to a preview won't appear in the live table.

## Turn on notifications

1. Attach a [custom domain](/domains) to the test Space and make it primary. A free Spacefast hostname can't sign mail.
2. [Verify the DKIM records](/email#set-up-your-sending-domain). Wait until the sending domain is ready.
3. Restore the original mail call after the insert. Change the `to` address to your inbox. Keep `replyTo` set to the visitor's email.
4. Run `sf check` and `sf publish` from the linked project. Check that the new version is live.
5. Submit **Notification test** at `/contact` on your domain. Confirm the new row, then check your inbox and the reply address.

If the row exists but mail hasn't arrived, check the [sending domain and recipient limits](/email) before you submit again. To let a colleague try the form, [share a viewer link](/share).

Need to reserve seats as well? [Build a booking form](/guides/workshop-booking) that prevents duplicate reservations.
