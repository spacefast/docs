---
title: Background jobs and hooks
description: Queue work after a record changes, avoid duplicate notifications, and choose a recurring schedule.
sidebar:
  order: 5
  label: Background jobs and hooks
---

Use a hook to respond to a write. Queue a job when the caller can finish without waiting for the result. For example, staff can save a request and let a job send the notification.

## Queue a notification when a request arrives

Replace the recipient with an inbox you control. Live email needs a [verified primary custom domain](/email). Previews [hold app mail by default](/email#send-email-from-actions).

```ts sp/jobs.ts
import { f, job, table } from "spacepress";

export const notifyStaff = job(
  { retries: 3 },
  async (ctx, input: { id: number }) => {
    await ctx.once(`notify-${input.id}`, async () => {
      await ctx.mail.send({
        to: "team@example.com",
        subject: "New request",
        text: `Review request ${input.id}.`,
      });
    });
  },
);

export const requests = table(
  { subject: f.text().max(120) },
  { access: { read: "editor", create: "editor", update: "editor", delete: false } },
).on({
  async afterCreate({ row }) {
    await notifyStaff.enqueue({ id: row.id }, { key: `request-${row.id}` });
  },
});
```

Run `sf check`. In a test Space, create a request as an editor. Check that the request appears in the table. On a live test version with email configured, look for a notification with the same ID. Edit the subject. That update should leave the inbox unchanged because the hook runs only on creation.

[Queue a booking confirmation](/guides/booking-email) to render HTML and plain text after a successful reservation. The guide also checks a failed save and a duplicate submission.

## Avoid duplicate work

- `afterCreate` runs in the write transaction. If a hook throws, the write and the queued job roll back together.
- `key` groups duplicate jobs that are still waiting. `delay` lets you postpone a run.
- `ctx.once` guards the side effect during retries. If the destination accepts an idempotency key, send a stable identifier with the request.
- A job's `ctx.db` has system access. Check the caller and the intended operation before you enqueue privileged work.

Use `beforeCreate` or `beforeUpdate` to validate a change. Use `afterUpdate` for an edit, and `onPublish` for a [draft that goes live](/drafts). Pass the record ID to a job when it needs to read the latest data.

## Choose a schedule

Use `every: "1h"` on a recurring job, or register `cron("0 3 * * *", handler)` for a task due daily at 03:00 UTC. Requests to the app trigger checks for due jobs. On a quiet site a job can run late. To test a delayed job, visit a dynamic page on the same version after the job is due.

Use a [scheduled HTTP request](/crons) when a Worker or app route already handles the task. Avoid scheduling the same operation both ways. [Close registration each day](/guides/registration-cutoff) and test the same task by hand as an editor.
