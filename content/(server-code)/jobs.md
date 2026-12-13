---
title: Background jobs and hooks
description: Queue work after a write and handle retries.
sidebar:
  order: 6
---

A student can see a successful booking as soon as the app saves it. The confirmation email can follow in a background job. A hook on the booking table queues that job when the record changes.

## Choose a trigger

| Need | Use |
| --- | --- |
| Reject a booking after registration closes | Check inside the [mutation](/actions). |
| Queue a confirmation with the new record | Use `afterCreate` to enqueue a job in the write transaction. |
| Notify readers when a draft goes live | Use `onPublish` on the collection. |
| Find workshops ready to close | Use a [recurring job](#choose-a-schedule) in the app. |
| Call an existing path on a schedule | Set up a [scheduled HTTP request](/crons). |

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
- A job's `ctx.db` has system access. Check the caller and the intended operation before you enqueue privileged work. Read the record again before acting if a cancellation might have changed what the job should do.

A network failure can hide a successful delivery. If you lose the response, check what the destination accepted before trying the same change again. A pending job key alone cannot prevent a second delivery after the job has finished.

Use `beforeCreate` or `beforeUpdate` to validate a change. Use `afterUpdate` for an edit, and `onPublish` for a [draft that goes live](/drafts). Pass the record ID to a job when it needs to read the latest data.

## Choose a schedule

Use `every: "1h"` on a recurring job, or register `cron("0 3 * * *", handler)` for a task due daily at 03:00 UTC. Requests to the app trigger checks for due jobs. On a quiet site a job can run late. To test a delayed job, visit a dynamic page on the same version after the job is due.

Use a [scheduled HTTP request](/crons) when a Worker or app route already handles the task. Avoid scheduling the same operation both ways. [Close registration each day](/guides/registration-cutoff) and test the same task by hand as an editor.
