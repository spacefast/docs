---
title: Add a booking page to Next.js
description: Keep Next.js and add a managed booking page.
sidebar:
  label: Bookings in Next.js
  order: 4
---

Start from a working [Next.js preview](/guides/recipes/next). Use a test Space. Keep the existing homepage and navigation. The managed app will own the workshop schedule, account and staff pages.

**Keep the Next.js homepage and add workshop bookings.**

> Check my Next.js routes, middleware and rewrites for conflicts with `/workshops`, `/account` and `/staff`. If those paths are free, add workshop bookings with managed SpacePress in the same Space. Link from Next.js with a regular anchor. Keep student bookings private and limit the roster to editors. Run the Next.js build and `sf check` locally. Show me the changes before publishing.

## Decide who handles each URL

| Path | Owner | What to verify |
| --- | --- | --- |
| `/` | Next.js | Existing navigation still works. |
| `/workshops` | Managed app | Staff see published workshop edits. |
| `/account` | Managed app | A signed-out visitor must sign in. |
| `/staff` | Managed app | Only authorized staff can open the roster. |

Make sure no static file, Next.js route, catch-all, middleware or rewrite already handles those app paths. Use a separate path if an existing route must remain.

## Build the managed part

Keep your Next.js source. Run `sf add auth --dry-run` and check the proposed files for conflicts. Follow [Take workshop bookings](/guides/workshop-booking) from `sf add auth` through the schema, server operations and pages. Skip the static project initialization and HTML homepage.

Add a normal link from a Next.js page so navigation to the managed route makes a full document request.

```tsx
<a href="/workshops">Find a workshop</a>
```

## Check both parts of the project

If your Next.js `tsconfig.json` includes `**/*.ts` or `**/*.tsx`, Next can pick up files that the managed app compiles separately. Add `sp` and `spacepress.config.ts` to the top-level `exclude` list. Keep any existing entries. For example, a project that already excludes `node_modules` would use this list.

```json
{
  "exclude": ["node_modules", "sp", "spacepress.config.ts"]
}
```

Keep the rest of your TypeScript settings. If your project already includes only the frontend directories, keep that configuration. Avoid importing managed server files directly into Next.js.

Run the frontend build, then check the managed code and the publish plan from the project root.

```bash
npm run build
sf check
sf publish --target preview --dry-run --json
```

Use your project's build command if it differs from `npm run build`. If Next.js reports that it cannot find `spacepress` in a managed file, check which files the frontend compiler includes. Fix any errors from `sf check` in the managed app.

Check `workingDirectory`, `frameworkPreset` and `buildCommand` under `data.plan`. If `data.runtimeDetection` is `after_build`, verify server packaging after Spacefast builds the preview. When you’re ready to upload, run `sf publish --target preview`.

## Verify the boundary

On the same preview hostname, reload the homepage, follow the link, then open the workshop URL directly. Create a test registration. In another browser profile, check that a different student cannot see the first reservation. Repeat the homepage check after returning from the app.

If Next.js renders on a Worker, use a Next.js endpoint for additional server-side JavaScript. Keep the booking mutation in the managed app. [Check route ownership](/guides/route-checks) if the workshop URL opens the wrong page.
