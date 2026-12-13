---
title: Call a query from a Worker
description: Search published workshops from JavaScript.
sidebar:
  label: Queries in a Worker
  order: 7
---

Use the [workshop collection](/collections) and the [findWorkshops query](/search-and-feeds#search-workshops). The query selects published workshops and returns only their titles and slugs. Keep those rules in the query so a page and a Worker can use the same search.

If your frontend can already call the query, use it directly. Add this Worker when a JavaScript client needs a specific URL or response format. Choose a project with an available [Worker](/functions).

**Reuse the workshop search in a JavaScript endpoint.**

> Check whether this Spacefast project can run a Worker route at `/api/workshop-search`. If it can, add the route. Call the existing `findWorkshops` query through `env.SPACE.action`. Keep database access in the query. Test locally that a missing term returns HTTP 400 and a matching term returns only published titles and slugs, even for an editor. Stop before publishing.

## Add a search endpoint

Create `sp/app/api/workshop-search/route.ts`. Keep the directive first. The type import uses the generated Worker declarations for the default `sp` directory.

```ts sp/app/api/workshop-search/route.ts
"use worker";

import type { RouteContext } from "../../../_generated/worker";

export async function GET(request: Request, { env }: RouteContext) {
  const term = new URL(request.url).searchParams.get("term")?.trim();
  if (!term) {
    return Response.json({ error: "Enter a search term." }, { status: 400 });
  }
  const { data } = await env.SPACE.action("findWorkshops", { term });
  return Response.json(data);
}
```

`env.SPACE.action` calls an exported query or mutation by name. The lower-level `env.SPACE.query` helper takes a URL path. The operation runs against the managed app for that version. A Worker call alone does not establish that a visitor has signed in.

For a write, use a mutation behind a form or a protected write handler. Check the signed-in user and their permission inside the mutation. Keep writes out of GET requests.

## Verify the results

1. Run `sf check` and inspect `sf publish --target preview --dry-run --json`. Check the project root and route. With permission, run `sf publish --target preview`.
2. On that preview, publish **Night photography** in the editor and save **Night portraits** as a draft. If you already created these entries for the search example, reuse them.
3. Open `/api/workshop-search?term=night` on the same preview hostname. Use a [viewer link](/share) that covers the route if needed. Expect the title and slug for **Night photography**. Check that the draft and private fields are absent.
4. Repeat as an editor who can see the draft. The public search should still omit it. Request the endpoint without a term and check for HTTP 400.

To make an operation discoverable to an authorized client, see [Abilities](/abilities). To return private records from an app route, see [the student's bookings](/http-routes#return-the-visitors-bookings).
