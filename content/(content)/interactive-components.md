---
title: Interactive components
description: Add a seat counter to a server-rendered page and decide when to save the count.
sidebar:
  order: 2
---

A visitor can use a seat counter without saving a reservation. Keep that count in the browser. When the visitor books a seat, use a [server action](/actions) to check availability and save the booking.

## Build a seat counter

Keep the [page](/pages) in `sp/app/` so the server renders the initial content. Put just the counter under `sp/components/` and start the file with `"use client"`. The router mounts the component when the visitor opens the page.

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

- Use [`Link` and a URL](/pages#link-to-an-open-panel) for a view a visitor can bookmark.
- Bind [a form](/forms) to a server mutation for a submission that should work before JavaScript loads. Wrap changing results in [`Live`](/pages#choose-a-built-in-component).
- Use local state for a counter or menu. For shared updates in a client component, use `useLive` and `useMutation` from `spacepress/react`.
- Use a [generated client](/wordpress#generated-typescript-client-react-hooks-and-astro-loaders) for live queries in a separate frontend. Check permissions on the server even when the interface hides an action.

## Use a full React component

When you need a React 19 hook such as `useActionState`, import it from `react` in a `"use client"` component. This turns the component into a React island. You can also opt in explicitly with `export const islandRuntime = "react";`. Keep your existing app config. If needed, install React and React DOM with `pnpm add react@19 react-dom@19`.

Check `sf --version` first. With Spacefast CLI 0.18.0, `sf dev` and `sf publish` build the browser scripts automatically on macOS and Linux. The first build needs npm access or a local compiler. On Windows, use WSL or a compatible native compiler for a fresh build. `sf dev --skip-build` reuses existing scripts, so rebuild after changing client code.

Run `sf check` for source diagnostics, then try the interaction in a preview. Test a direct visit, navigation from another page and the browser’s **Back** button.
