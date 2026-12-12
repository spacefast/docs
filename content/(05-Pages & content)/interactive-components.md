---
title: Interactive components
description: Let a visitor change a seat count in the browser while SpacePress renders the rest of the page on the server.
sidebar:
  order: 2
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

A visitor can use a seat counter without saving a reservation. Keep that count in the browser. When the visitor books a seat, use a [server action](/actions) to check availability and save the booking.

## Build a seat counter

Inside a SpacePress project, put the component under `sp/components/`. The `"use client"` directive belongs at the start of the file. SpacePress compiles the supported React hooks to the WordPress Interactivity API.

```tsx sp/components/Counter.tsx
"use client";
import { useState } from "react";

export function Counter() {
  const [seats, setSeats] = useState(1);
  return (
    <section>
      <p aria-live="polite">Seats: {seats}</p>
      <button type="button" onClick={() => setSeats(seats + 1)}>Add a seat</button>
    </section>
  );
}
```

## Render the counter on a page

Import it into a server-rendered [page](/pages). Only the button and count need browser state.

```tsx sp/app/seats/page.tsx
import { Counter } from "../../components/Counter";

export default function Estimate() {
  return <main><h1>Plan a visit</h1><Counter /></main>;
}
```

Run `sf check`. Open `/seats` on a [preview](/channels). Choose **Add a seat** twice. The count should change from 1 to 3 without navigation. A fresh page load starts at 1 again.

[Connect a live counter to a React frontend](/guides/react-frontend) when two screens need to show the same number after a change.

## Choose where updates belong

- Use local state for a counter, filter, or open menu. On a static HTML page, browser JavaScript can do the same work.
- Use [a form](/forms) for a submission that should work before JavaScript loads.
- Use a [generated client](/wordpress#generated-typescript-client-react-hooks-and-astro-loaders) for live queries in a separate frontend. Check permissions on the server even when the interface hides an action.
