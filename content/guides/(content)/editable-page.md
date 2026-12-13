---
title: Give an editor control of a landing page
description: Let editors change a page without a release.
sidebar:
  order: 1
  label: Make a page editable
---

Field School needs to update directions before each workshop. Keep the layout in TypeScript. Let the editor replace the photo and move the parking instructions above the train timetable.

Already have a component document with **Convert to blocks** in the editor? [Convert that document](#convert-an-existing-component-document) instead.

**Let editors rearrange directions without touching the layout.**

> Add an editable Visit page to my Spacefast app if `/visit` is free. Keep the layout in TypeScript. Give editors a photo with alt text and a list of sections they can reorder. Use local sample content to move Parking above By train and change the heading. Check that the URL stays the same. Leave existing pages and records untouched.

## Choose what editors can change

Start in a [SpacePress app](/build#new-project). If you already serve `/visit`, use a test project so a static file or another route doesn't hide your work.

Use a global for the school name so other pages can read it too. Each landing page has its own photo and ordered list of sections.

```ts sp/visit.ts
import { collection, f, global } from "spacepress";

export const school = global({
  name: f.text().default("Field School"),
});

export const landings = collection({
  title: f.text(),
  slug: f.slug({ source: "title" }),
  cover: f.media({ accept: "image" }).optional(),
  sections: f.repeater({ heading: f.text(), body: f.text() }),
}, {
  label: "Landing pages",
  title: "title",
  access: { read: "anyone", create: "editor", update: "editor", delete: "editor" },
});
```

## Render the Visit page

The page looks up a single record by slug. It requests the media details with `with` so it can use the image URL and alt text. The page returns a missing page until the visitor can read that record.

```tsx sp/app/visit/page.tsx
import { notFound, type PageProps } from "spacepress/app";

export default async function Visit({ db }: PageProps) {
  const page = await db.landings.get({ slug: "visit" }, { with: { cover: true } });
  if (!page) notFound();
  const school = await db.school.get();
  return (
    <main>
      <p>{school.name}</p>
      <h1>{page.title}</h1>
      {page.cover && <img src={page.cover.url} alt={page.cover.alt ?? ""} />}
      {page.sections.map((part) => (
        <section key={part.heading}>
          <h2>{part.heading}</h2>
          <p>{part.body}</p>
        </section>
      ))}
    </main>
  );
}
```

## Try an edit without a code change

1. Run `sf check`, then `sf publish --target preview`. Open the [editor](/editor) on that version.
2. In **Landing pages**, create **Visit** with slug `visit`. Choose a photo with alt text. Add **By train** and **Parking** as separate sections, each with a paragraph.
3. Publish the record. Open `/visit/` as a reader on the same preview. Check the school name, photo, and section order.
4. Move **Parking** above **By train** and change the page title to **Plan your visit**. Keep the slug `visit`. Publish the edit and reload the same URL. Check that the heading and order changed.

Keep the slug stable when an existing link matters. A [code promotion](/channels) leaves preview records behind. Create the live record separately.

## Convert an existing component document

Some older Spaces already have a managed Content editor and a document linked to a source file. The **Convert to blocks** action applies only to eligible component documents. A standalone HTML file or SpacePress route has no such binding. Use the collection example above for those pages.

Conversion queues a source commit and build that can update the live site. Use an existing test Space with the complete source in its repository. Record the current commit and check the page before you start.

1. Open the component document in **Content**. Check the source path, then choose **Convert to blocks** and confirm once. If you use the API below, skip this button.
2. Follow the [build](/git). Check the new version and confirm which version is live. Open the original file at the previous commit to verify that the component is still in history.
3. Reopen the document. Change one heading in the block editor and save the change. Verify the heading, links, and images on the updated version.

### Convert through the API

Use the [signed-in CLI](/cli) with `spaces:read` and `spaces:write`. Set `SPACE_ID` to the test Space ID. Read the [sync status](/api/reference/spaces/getspacecontentsyncstatus) first.

```bash
sf api GET "/v1/spaces/$SPACE_ID/content/sync"
```

Match the document by `source`. Use the `postId` and `bindingId` from that same entry. A sync entry alone doesn't establish eligibility. Confirm the editor offers conversion for that document. Resolve any [source conflict](/content-sync#resolve-a-conflict-in-an-existing-managed-document) first.

Replace the sample IDs in `convert.json` outside the project. Give each new conversion a unique `operationId` starting with `op_` followed by letters or digits.

```json convert.json
{
  "postId": 42,
  "bindingId": "pages.visit",
  "operationId": "op_VisitExample42"
}
```

Use Node.js to reuse the operation ID as your [idempotency key](/api/idempotency). Run these commands in the directory containing the file.

```bash
OP=$(node -p 'require("./convert.json").operationId')
sf api POST "/v1/spaces/$SPACE_ID/content/conversions" --input @convert.json --idempotency-key "$OP"
```

[Conversion](/api/reference/spaces/convertspacecontentsource) returns `data.status` equal to `queued`. If the request times out, retry with the same operation ID and body. Check sync status again. Look for the new `commitSha`, the build under `deployment`, and the version that contains your change. Finish the build and editor checks above.
