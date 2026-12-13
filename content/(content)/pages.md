---
title: Pages, layouts, and navigation
description: Render content and reuse page layouts.
sidebar:
  order: 1
  label: Pages and layouts
---

For a photography school, keep the homepage in HTML and render the workshop schedule on the server. An editor can then change a date in [collections](/collections) without rebuilding the site. The same Space can serve a [private booking history](/protect-pages) for each student.

## List workshops at `/workshops`

Start with the [workshops collection](/collections#define-collections-and-tables-in-typescript). Keep any existing `index.html`. Link to the new section with `<a href="/workshops">Workshops</a>`.

A matching static page usually answers first. Check for `workshops.html`, `workshops/index.html`, and [routing rules](/request-lifecycle) that already handle this path.

```tsx sp/app/workshops/page.tsx
import { db } from "spacepress/server";
import { Link, Live } from "spacepress/app";

export const metadata = { title: "Workshops" };

export default async function Workshops() {
  const list = await db.workshops.list({ orderBy: { title: "asc" }, limit: 20 });
  return (
    <main>
      <h1>Workshops</h1>
      <Live id="workshops">
        {list.length === 0 && <p>No workshops yet.</p>}
        <ul>{list.map((item) => (
          <li key={item.id}>
            <Link href={`/workshops/${item.slug}`}>{item.title}</Link>
          </li>
        ))}</ul>
      </Live>
    </main>
  );
}
```

The list shows the first 20 workshops the visitor can read, sorted by title. If a new preview says **No workshops yet**, [create a workshop in that version](/editor#publish-a-workshop). A preview starts with [its own data](/database#how-a-space-gets-a-database).

`Live` refreshes the list when its data changes, using the current visitor’s permissions. Give each region a unique, literal `id`. Keep [form inputs](/forms) outside the region so a refresh preserves unsaved text.

## Give each workshop a detail page

A folder named `[slug]` matches one path segment. A visit to `/workshops/night-photography` passes `night-photography` as `params.slug`. The page loads the matching record and renders the editor's blocks.

```tsx sp/app/workshops/[slug]/page.tsx
import { db } from "spacepress/server";
import { Content, notFound } from "spacepress/app";

export async function metadata({ params }: { params: { slug: string } }) {
  const item = await db.workshops.get({ slug: params.slug });
  return { title: item?.title ?? "Workshop not found" };
}

export default async function Workshop({ params }: { params: { slug: string } }) {
  const item = await db.workshops.get({ slug: params.slug });
  if (!item) notFound();
  return <main><h1>{item.title}</h1><Content value={item.content} /></main>;
}
```

If the lookup returns no record, `notFound()` shows the missing page. Customize that page in `sp/app/not-found.tsx` at the root of the app.

```tsx sp/app/not-found.tsx
export default function MissingWorkshop() {
  return <a href="/workshops">Browse available workshops</a>;
}
```

Use `[...path]` for multiple segments. A folder like `(marketing)` groups files without adding a URL segment.

## Share navigation between pages

Place a layout in the directory that owns the section. The following navigation wraps both the list and each detail page. The `blank` template keeps that navigation when a WordPress block theme supplies its own header and footer.

```tsx sp/app/workshops/layout.tsx
import { Link, type LayoutProps } from "spacepress/app";

export const template = "blank";

export default function WorkshopsLayout({ children }: LayoutProps) {
  return (
    <>
      <nav><a href="/">Home</a> · <Link href="/workshops">Workshops</Link></nav>
      {children}
    </>
  );
}
```

Choose `template = "theme"` when an editor should control the header and footer in the [Site Editor](/wordpress#themes-and-themejson). The runtime supplies the document shell. Use `metadata` for the title and description, import styles with `import "./app.css"`, and put public images under `public/`.

## Link to an open panel

To share a workshop list with its filters open, use `<Link href="/workshops?panel=filters">Show filters</Link>`. On the list page, import `f` from `spacepress` and the `PageProps` type from `spacepress/app`. Declare `export const search = { panel: f.text().optional() }` and read it in `Workshops({ search: params }: PageProps<"workshops", typeof search>)`.

Render the filter panel when `params.panel === "filters"`. Keep draft text out of the URL. Open the link, try the same address in a new tab, then press **Back** in the original tab to check that the panel closes.

## Choose a built-in component

Import these components from `spacepress/app` in a server page or layout.

| Task | Component |
| --- | --- |
| Navigate between app pages | `<Link>` |
| Show an editor's blocks or a theme's header | `<Content>` for blocks, `<TemplatePart slug="header" />` for the theme's header |
| Render trusted HTML | `<Html>` for markup, or a plain TSX expression for text |
| Show [reader comments](/editor#moderate-comments-on-a-post) | `<Comments>` |
| Search published items and page through a list | `<Search>` submits the query, `<SearchResults>` displays matches, and `<Pagination>` adds page links |
| Refresh part of a page when its data changes | `<Live>` with a unique, fixed `id` |
| Render the WordPress login form | `<LoginForm>`. For visitor accounts on Spacefast, use [Sign in with Spacefast](/users). |

For a [form submission](/forms), import `useFormState` from the same package and call it with the action to read the result or show an error.

## Check the routes

1. Run `sf check` in the project root and publish a [preview](/channels).
2. In that preview, [create and publish a workshop](/editor) called **Night photography**.
3. Open `/workshops` and check that the browser tab says **Workshops**. Follow the workshop link. Check that the tab title changes to the workshop title and the same navigation returns you to the list.
4. Open a made-up slug. Check that the missing page offers a route back. To reuse the navigation for every section, move the layout to `sp/app/layout.tsx` if you have no root layout, or add the navigation to your existing one.

[Protect a page](/protect-pages) with `access`. For a page with fixed content, you can use `export const prerender = true`. Keep pages that depend on the signed-in visitor dynamic.

Rendered pages support [Page Enhancements](/comments), [Tag Manager](/tag-manager), and `inject` snippets. These skip `/wp-json/*`, `/wp-admin/*`, `/__spacefast/auth/*`, and Markdown versions of pages.
