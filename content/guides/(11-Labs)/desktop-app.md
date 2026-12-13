---
title: Package a desktop app
description: Bundle SpacePress screens for Mac, Windows, or Linux.
sidebar:
  order: 1
  label: Build a desktop companion
---

Give students a desktop version of [My bookings](/protect-pages). The app bundles the screens and reads current records from the Space. A new booking can appear without a new installer. A new screen design needs a new package.

**Private beta.** Use a test Space on a team with **Desktop Apps** active in [Labs](/labs). Start in the linked project with the backend already published. Confirm that [record permissions](/tables) keep each student's data separate.

**Put the student’s bookings on the desktop.**

> Use the Field School test project and check that Desktop Apps is enabled. Run the Spacefast desktop starter in dry-run mode. Show me where to load bookings after sign-in and how to verify that the signed-out screen contains no student data. Keep the existing ownership rules. Stop before writing files, publishing or changing access.

## Generate the screens

```bash
sf desktop init --name "Field School" --landing --dry-run --json
sf desktop init --name "Field School" --landing
```

Read `desktop/README.md`. Set a stable identifier and check the version in `desktop/app.json`. Prepare the square icon described in the README. Edit the heading on the first page under `sp/app/desktop/` so you can recognize this build. Keep sign-in in the generated components. Leave student names, account data, and secrets out of the bundled files.

## Show the student's bookings

Use the [booking project](/guides/workshop-booking) with a sample booking on the live **test** Space. A booking you made in a preview stays in that preview. Keep the table's owner filter. The builder reads the page signed out, so load personal records in a [client component](/interactive-components).

```tsx sp/components/desktop/Bookings.tsx
"use client";
import { useLive } from "spacepress/react";
import { api } from "../../_generated/api";

export function Bookings() {
  const bookings = useLive(api.bookings.list({ limit: 20 }));
  const rows = bookings.data ?? [];
  return (
    <section>
      <h1>My bookings</h1>
      <p role="status">{bookings.error ? "Could not load bookings." :
        !bookings.data ? "Loading bookings…" : rows.length === 0 ? "No bookings yet." : ""}</p>
      <ul>{rows.map((row) => (
        <li key={row.id}>Booking #{row.id}</li>
      ))}</ul>
    </section>
  );
}
```

In `sp/app/desktop/page.tsx`, add `import { Bookings } from "../../components/desktop/Bookings";`. In the signed-in window, replace the `sf-empty` element with `<Bookings />`. Keep the account control and the welcome screen.

## Publish and inspect the screens

Run these commands only in the linked test project. The build reads the published pages. Check the live address in the receipt.

```bash
sf check
sf publish --json
sf share check --as public --path /desktop/
```

The builder must be able to read the screens while signed out. If you see `desktop_screens_private`, review the files with the Space owner. Only if the owner agrees to make those screens public, [grant viewer access](/share) to `/desktop/**` on the live version. Leave other paths alone. Check again and verify that the signed-out screen reveals no bookings.

Run `sf desktop dev`. Check the new heading, sign in with a test account, and compare the booking IDs with the website. Quit the app before continuing.

## Package and distribute

```bash
sf desktop build --target macos-aarch64,windows-x86_64,linux-x86_64 --json
```

Add `macos-x86_64` for Intel Macs. Inspect `public/downloads/` and `releases.json`. The build writes files locally. Spacefast doesn't sign them for you. For Mac distribution, use [signing and notarization](/cli/reference/desktop) on a Mac with your own Developer ID.

Run `sf publish` again to serve the downloads. Open `/download/` as the intended recipient. Confirm the page links to the correct version and platform. Keep the receipt's `firstOpen` instructions with the download. Check who can access both the page and its linked files before sharing.

For an update, keep the identifier, increase the version in `desktop/app.json`, and repeat the publish, package, and download checks.

If you work through the API, [create the app in source](/api/reference/spaces/createspacedesktopapp) and [request download links](/api/reference/spaces/createspacedesktopdownloads). Anyone with one of those links can download the package until `expiresAt`.
