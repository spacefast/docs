---
title: Add a booking page to Next.js
description: Keep Next.js and add a managed booking page.
sidebar:
  order: 4
---

Start from a working [Next.js preview](/guides/recipes/next). Use a test Space. Keep the existing homepage and navigation. The managed app will own the workshop schedule, account and staff pages.

## Decide who handles each URL

| Path | Owner | What to verify |
| --- | --- | --- |
| `/` | Next.js | Existing navigation still works. |
| `/workshops` | Managed app | Staff see published workshop edits. |
| `/account` | Managed app | A signed-out visitor must sign in. |
| `/staff` | Managed app | Only authorized staff can open the roster. |

Make sure no static file, Next.js route, catch-all, middleware or rewrite already handles those app paths. Use a separate path if an existing route must remain.

## Build the managed part

1. Keep the existing Next.js source. Follow [Take workshop bookings](/guides/workshop-booking) starting with `sf add auth`, the schema and the server operations. Skip the static project initialization and HTML homepage.
2. Add a normal link from a Next.js page so navigation to the managed route makes a full document request.

```tsx
<a href="/workshops">Find a workshop</a>
```

3. Run `sf check` and `sf publish --target preview --dry-run --json` at the combined project root. Check `data.plan.workingDirectory`, `frameworkPreset` and `buildCommand`. When `data.runtimeDetection` is `after_build`, you can verify server packaging only after the actual build.
4. Publish with `sf publish --target preview`. Use the same preview hostname for the complete check.

## Verify the boundary

Reload the homepage, follow the link, then open the workshop URL directly. Create a test registration. In another browser profile, check that a different student cannot see the first reservation. Repeat the homepage check after returning from the app.

If Next.js renders on a Worker, use a Next.js endpoint for additional server-side JavaScript. Keep the booking mutation in the managed app. [Check route ownership](/guides/route-checks) if the workshop URL opens the wrong page.
