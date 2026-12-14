---
title: Turn the starter form into a draft notebook
description: Replace the starter greeting with an editor-only write.
sidebar:
  order: 2
  label: Save private drafts
---

The app starter includes a Notes collection. Its form greets you without saving anything. Change the form to capture an idea for your next workshop and show the ID of the new draft.

Use the [CLI](/cli) to check the code locally. To save a draft on Spacefast, sign in to the app as an editor.

**Save the first idea in the starter’s Notes collection.**

> Turn the greeting form in my Spacefast app starter into a notebook. Restrict the page and save mutation to editors. Reject a blank title and save a valid title as a draft. Show the saved ID after submission. Run `sf check` and show me how to verify the draft and test a direct request from a non-editor. Leave the app unpublished.

## Create the notebook

```bash
sf init notebook --template app
cd notebook
```

Find the `notes` collection in `sp/schema.ts` or, in older starters, `spacepress.config.ts`. Check that it has a title field and allows editors to create notes. Leave that file as it is.

## Save a draft on the server

Replace `sp/actions.ts` with this action. It checks the caller's role and rejects a title made entirely of spaces. A valid title creates a draft.

```ts sp/actions.ts
import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";

export const saveNote = mutation(
  { access: "editor" },
  async ({ db }, { title }: { title: string }) => {
    const text = title.trim();
    if (!text || text.length > 120) {
      throw new HttpError(422, "invalid_input", "Use 1 to 120 characters.", "/title");
    }
    const note = await db.notes.create({ title: text, status: "draft" });
    return { message: "Saved draft " + note.id };
  },
);
```

## Give editors a form

Replace `sp/app/page.tsx`. Restrict both the page and the write action so a direct request to the action still requires editor access.

```tsx sp/app/page.tsx
import { useFormState } from "spacepress/app";
import { saveNote } from "../actions";

export const access = "editor";

export default function Notes() {
  const state = useFormState(saveNote);
  return (
    <main>
      <h1>Draft a note</h1>
      <form action={saveNote}>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required maxLength={120} />
        <button type="submit">Save draft</button>
      </form>
      {state.result && <p role="status">{state.result.message}</p>}
      {state.error && <p role="alert">{state.error.fields.title ?? state.error.message}</p>}
    </main>
  );
}
```

## Verify the saved note

```bash
sf check
sf publish --target preview
```

1. Open the version URL as an editor. Submit spaces and look for the title error.
2. Enter **Ideas for the next workshop**. Submit the form and note the ID after **Saved draft**.
3. Open **Notes** in [SpacePress Admin](/editor) for that version. Check the ID, title, and draft status.
4. Use an account with permission to open the Space but no editor role in the app. Check that it can't open the form.

Each preview version uses its own SQLite database. Keep real editorial work in the live collection. For a public list that excludes drafts, [build a blog](/guides/recipes/spacepress-blog).
