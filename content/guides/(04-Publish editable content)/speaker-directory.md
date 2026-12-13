---
title: Build a searchable speaker directory
description: Use topics, search, pagination, and a detail page for each speaker.
sidebar:
  order: 4
  label: Build a directory
---

Give conference visitors a short list they can search by name or biography. An editor can reuse a topic across the whole directory and rename it in one place.

Start in a [SpacePress app](/build#new-project) with `/speakers` available.

**Keep the search term when readers turn the page.**

> Build a speaker directory in my Spacefast app. Let editors reuse topics and visitors search names and biographies. Show two speakers per page and link to each profile. Test locally with three published speakers and one draft matching “studio”. Check that the second page keeps the search, shows the last published name and hides the draft. Stop before publishing.

## Attach topics to speakers

A taxonomy stores the shared terms. The `topics` field links a speaker to those terms. The search below checks text in the speaker record. Assigning a topic alone won't make its name part of a speaker's biography.

```ts sp/speakers.ts
import { collection, f, taxonomy } from "spacepress";

export const topics = taxonomy({}, { label: "Topics" });

export const speakers = collection({
  name: f.text().searchable(),
  slug: f.slug({ source: "name" }),
  bio: f.text().searchable(),
  topics: f.terms(topics),
}, {
  label: "Speakers",
  title: "name",
  access: { read: "anyone", create: "editor", update: "editor", delete: "editor" },
});
```

## Keep the search when the page changes

The form sends `q` and starts a new search on the first page. Count and list with the same search term so the page links match the results. Use two names per page so you can test pagination with three speakers.

```tsx sp/app/speakers/page.tsx
import { f } from "spacepress";
import { Pagination, type PageProps } from "spacepress/app";

export const search = { q: f.text().default(""), page: f.integer().min(1).default(1) };

export default async function Speakers({ db, search }: PageProps) {
  const size = 2;
  const total = await db.speakers.count({ search: search.q });
  const rows = await db.speakers.list({
    search: search.q,
    orderBy: { name: "asc" },
    offset: (search.page - 1) * size,
    limit: size,
  });
  return (
    <main>
      <h1>Speakers</h1>
      <form method="get">
        <label>Search <input name="q" defaultValue={search.q} /></label>
        <button>Find speakers</button>
      </form>
      {rows.length === 0 && <p>No speakers found.</p>}
      {rows.map((row) => (
        <p key={row.id}><a href={`/speakers/${row.slug}/`}>{row.name}</a></p>
      ))}
      <Pagination page={search.page} pages={Math.ceil(total / size)} />
    </main>
  );
}
```

## Give each speaker a URL

Use `with` to read topic names along with the speaker. If a reader opens an unknown slug, `notFound()` shows the [missing page](/pages#give-each-workshop-a-detail-page).

```tsx sp/app/speakers/[slug]/page.tsx
import { notFound, type PageProps } from "spacepress/app";

export default async function Speaker({ db, params }: PageProps<"speakers/[slug]">) {
  const speaker = await db.speakers.get({ slug: params.slug }, { with: { topics: true } });
  if (!speaker) notFound();
  return (
    <main>
      <h1>{speaker.name}</h1>
      <p>{speaker.bio}</p>
      {speaker.topics.map((topic) => <span key={topic.id}>{topic.name} </span>)}
      <a href="/speakers/">All speakers</a>
    </main>
  );
}
```

## Test the directory

1. Run `sf check` and `sf publish --target preview`. Open the [editor](/editor) for that version.
2. Create the topic **Portraits**. Publish three speakers with different names and the word **studio** in each biography. Assign **Portraits** to one speaker. Save a fourth matching speaker as a draft.
3. As a reader on the same preview, open `/speakers/` and search for **studio**. Follow the next page link. Check that the URL keeps `q=studio` and the last published name appears. The draft must stay hidden.
4. Open the speaker you tagged. Check the name, biography, and **Portraits** label. Try a word that matches nobody, then start a fresh search.

To display this directory on a separate frontend, [read the speakers in Astro](/guides/astro-content).
