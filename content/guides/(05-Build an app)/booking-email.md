---
title: Send a booking confirmation
description: Queue a branded message after a booking succeeds.
sidebar:
  label: Confirm by email
  order: 5
---

Start with [the workshop booking site](/guides/workshop-booking). Send a test confirmation to an inbox you control. The visitor can finish the booking while a [background job](/jobs) prepares the message.

For delivery, use a test Space on a plan with [transactional email](/email). Verify its primary custom domain first. Previews hold outgoing messages.

**Check that one booking queues one confirmation.**

> Add a confirmation job to my Spacefast booking app. Enqueue it in the booking transaction, pass only the booking ID and guard the send with `once`. Use a local test inbox. Check the HTML and plain text, then simulate a retry and a duplicate booking. Verify there is still one message. Leave external delivery off and stop before publishing.

## Design the message

Create an `emails` folder beside `sp/`. The React Email template takes the title and date from the saved workshop.

```tsx emails/confirmation.tsx
import { Body, Html, Text } from "react-email";

export default function Confirmation({ title, day }: { title: string; day: string }) {
  return (
    <Html lang="en">
      <Body>
        <Text>Field School · Booking confirmed</Text>
        <Text>{title} on {day}</Text>
        <Text>Bring a charged camera and a spare memory card.</Text>
      </Body>
    </Html>
  );
}
```

## Render both formats in a job

Replace `test@example.com` with your test inbox. Keep the destination under server control. `ctx.user` has no email address. For a real student, use a verified address associated with the booking owner. Never accept an arbitrary recipient from the booking form.

```ts sp/notifications.ts
import { job } from "spacepress";
import Confirmation from "../emails/confirmation";

export const confirm = job(
  { retries: 3 },
  async ({ db, mail, once }, { bookingId }: { bookingId: number }) => {
    const booking = await db.bookings.get(bookingId);
    if (!booking) return;
    const workshop = await db.workshops.get(booking.workshopId);
    if (!workshop) return;

    await once(`confirm-${bookingId}`, async () => {
      const body = mail.render(Confirmation, {
        title: workshop.title,
        day: workshop.day,
      });
      await mail.send({
        to: "test@example.com",
        subject: `Field School booking #${bookingId}`,
        html: body.html,
        text: body.text,
      });
    });
  },
);
```

The job runs with system access. It receives only the booking ID and looks up the current workshop details. `once` guards the send during a retry. The mail service can accept a message before it reaches your inbox.

## Queue the job with the booking

At the top of `sp/actions.ts`, add the import.

```ts
import { confirm } from "./notifications";
```

In `reserve`, replace `await db.system.bookings.create(key);` with the following lines. Keep the existing registration and duplicate checks above them.

```ts
const booking = await db.system.bookings.create(key);
await confirm.enqueue({ bookingId: booking.id }, { key: `booking-${booking.id}` });
```

Enqueuing joins the mutation's transaction. The job starts only after commit. If the save rolls back, so does the queued job. The key combines duplicate requests while the job is waiting.

## Check the booking and message separately

1. Run `sf check` and `sf publish --target preview`. Create a test workshop and make a reservation. Check the row in `/staff`. Expect no inbox delivery from this version.
2. On the dedicated test Space, confirm that [email status](/email#set-up-your-sending-domain) is `ready`. [Promote the reviewed version](/versions#promote-and-roll-back). Create the workshop again on live. Preview data stays in the preview.
3. Open an available workshop in two tabs as one test student. Book in one. Check the booking in `/staff` and look for the matching title and day in your inbox. Inspect the original message for the HTML and plain-text parts.
4. Submit the earlier form in the second tab. Expect **Already booked** and no second row or message.
5. For a new student, leave the form open while an editor closes registration. Submit the form. Check that the closed registration creates neither a booking nor a confirmation.

If you see the booking but no message, check the domain, recipient limits, and [logs](/logs) before retrying. Keep the original booking.
