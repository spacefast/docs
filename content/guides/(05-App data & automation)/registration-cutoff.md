---
title: Close registration each day
description: Close past workshops on a UTC schedule.
sidebar:
  order: 4
  label: Daily registration cutoff
---

Start with [the booking site](/guides/workshop-booking) on a test Space with [SpacePress enabled](/labs). Staff can close registration for one workshop at `/staff`. Add a daily check for workshops they leave open.

The school uses UTC dates. A workshop stays open through its scheduled day. The next run closes it. A scheduled job can run late. If you need a strict deadline, also check the date in `reserve` before accepting a booking.

## Close only past workshops

The [recurring job](/jobs#choose-a-schedule) runs through WordPress Action Scheduler on a schedule of 03:00 UTC. Both the job and the manual check use the same function. The job already has system access. The manual action checks the editor role before using it.

```ts sp/close.ts
import { cron, mutation, type SystemDb } from "spacepress";

async function closePast(db: SystemDb) {
  const today = new Date().toISOString().slice(0, 10);
  const rows = await db.workshops.list({
    where: { status: "published", open: true, day: { lt: today } },
    orderBy: { day: "asc" },
    limit: 100,
  });
  for (const row of rows) {
    await db.workshops.update(row.id, { open: false });
  }
  return { closed: rows.length };
}

export const cutoff = cron("0 3 * * *", async ({ db }) => {
  await closePast(db);
});

export const closeNow = mutation(
  { access: "editor" },
  async ({ db }) => closePast(db.system),
);
```

The query leaves today's workshops, future dates, drafts, and closed workshops alone. Each run processes at most 100 records. For a larger backlog, run the manual check again until it reports zero changes.

## Try it without waiting overnight

Add an editor-only page for the test. The action computes the date on the server.

```tsx sp/app/cutoff/page.tsx
import { useFormState } from "spacepress/app";
import { closeNow } from "../../close";

export const access = "editor";

export default function Cutoff() {
  const state = useFormState(closeNow);
  return (
    <main>
      <form action={closeNow}>
        <button>Close past workshops</button>
      </form>
      {state.result && <p>Closed: {state.result.closed}</p>}
      {state.error && <p role="alert">{state.error.message}</p>}
    </main>
  );
}
```

1. Run `sf check` and `sf publish --target preview`. In the [editor](/editor) for that version, publish two open workshops. Set one to yesterday and the other to tomorrow in UTC.
2. Open `/cutoff` as an editor. Choose **Close past workshops**. On a fresh preview, expect **Closed: 1**. Run it again. Expect **Closed: 0**.
3. As a student, open `/workshops`. Yesterday's event should still appear with registration closed. Tomorrow's should still accept bookings. Check that the student cannot open `/cutoff`.
4. To check the scheduled run, [promote the version](/versions#promote-and-roll-back) on the dedicated test Space. Create an open workshop dated yesterday on that version. Check it after the next scheduled run. The preview's workshops stay in the preview.

Use either this job or a [scheduled HTTP request](/crons) for the same task. Scheduling both can run the work twice.
