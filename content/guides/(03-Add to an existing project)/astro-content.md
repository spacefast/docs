---
title: Read a SpacePress collection in Astro
description: Show editable records in Astro.
sidebar:
  order: 3
  label: Edit content in Astro
---

A printed program should keep the lineup as it stood on press day. A lobby display should pick up later changes. Use the same public speakers for both pages and choose when Astro reads them.

You need the [speaker directory](/guides/speaker-directory) on a test Space and a separate [Astro project](/guides/recipes/astro). Use sample data on a site that already allows public reads. Keep private sites private.

**Show how one edit affects two Astro pages.**

> Build a local Astro demo with a Spacefast query that returns published speaker names and slugs. Use sample speakers. Generate `/program/` at build time and read the same query on each request to `/now/` with caching disabled. Change a sample name and show that only the second page updates before a rebuild. Leave both projects unpublished and keep their access settings unchanged.

## Expose just the program fields

In the SpacePress project, add this [query](/actions). It returns the first 20 published speakers by name. The browser never needs an editor's credentials.

```ts sp/program.ts
import { query } from "spacepress";

export const program = query({ access: "anyone" }, async (ctx) => {
  return ctx.db.speakers.list({
    where: { status: "published" },
    columns: { name: true, slug: true },
    orderBy: { name: "asc" },
    limit: 20,
  });
});
```

Run `sf check`. Publish the query on the test Space with the sample records. Open `/wp-json/spacepress/v1/actions/program` as a signed-out visitor on that version. Check that the `data` array contains a published name and slug. A new [preview](/channels) has its own records, so add sample speakers there if necessary.

## Build a static program

In the Astro project, save this file. Replace `school.example.com` with the public hostname you just checked. Astro runs the frontmatter at build time. The `fetch` call uses `GET` because `program` is a read-only [query](/actions). Astro escapes the names when it renders the list.

```astro src/pages/program.astro
---
export const prerender = true;
const endpoint = "https://school.example.com/wp-json/spacepress/v1/actions/program";
const response = await fetch(endpoint);
if (!response.ok) throw new Error(`Program returned ${response.status}`);
const { data } = await response.json();
if (!Array.isArray(data)) throw new Error("Missing speaker list");
---
<html lang="en">
  <head><title>Program</title></head>
  <body>
    <h1>Speakers</h1>
    <ul>{data.map((speaker) => <li>{speaker.name}</li>)}</ul>
  </body>
</html>
```

If you only need the static program, run `npx astro build` and [publish the Astro project](/guides/recipes/astro). Build again when you want to refresh the list.

## Read the same query on each request

For the lobby display, install the Spacefast adapter in the Astro project.

```bash
npm install @spacefast/astro
```

Add the adapter and `output` to your Astro config. Keep any existing integrations.

```js astro.config.mjs
import { defineConfig } from "astro/config";
import spacefast from "@spacefast/astro/adapter";

export default defineConfig({ output: "server", adapter: spacefast() });
```

Copy `src/pages/program.astro` to `src/pages/now.astro`. In the copy, replace `export const prerender = true;` with these lines inside the frontmatter.

```js
export const prerender = false;
Astro.response.headers.set("Cache-Control", "no-store");
```

Astro now needs the content site for every request to `/now/`. If the content site is unavailable, the static program still opens. Choose a static build when a working copy matters more than a last-minute edit.

## Verify the difference

1. Run `npx astro build` and check that Astro writes HTML for `/program/`. Publish the [Astro project](/guides/recipes/astro) as a preview. Include the server output through the adapter.
2. Open `/program/` and `/now/` on the same Astro version. Check that both show the same speaker.
3. Edit that speaker's name in SpacePress. Publish the record and confirm the query returns the new name.
4. Reload both Astro pages. Only `/now/` should show the change. Rebuild and publish Astro again to update `/program/`.
