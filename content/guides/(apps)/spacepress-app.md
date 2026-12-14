---
title: Build a personal task app
description: Save each person's tasks in a private list.
slug: guides/recipes/spacepress-app
sidebar:
  order: 1
  label: Build a task list
---

Give two people the same URL and each gets a separate to-do list. The server picks the owner of every task. Changing the ID in a form must never let someone finish another person's task.

Sign in to the [Spacefast CLI](/cli). To test who can see each task, use two accounts and separate browser profiles.

**Give each app user a private task list.**

> Build a local task app with the Spacefast app template and sign-in starter. Derive task ownership from the signed-in user on the server. Use mutations to add and finish tasks. Test with two sample users. Verify that changing a task ID in the form cannot reveal or complete the other person’s task. Show me the results before publishing.

<a id="1-scaffold-the-app-and-auth-routes"></a>

## Start with sign-in

```bash
sf init my-tasks --template app
cd my-tasks
sf add auth
```

Keep the generated login and account pages. Replace the starter's notes collection, greeting action, and homepage with the files below. For an existing app, add the table and actions alongside your own code and choose a free [page route](/pages).

<a id="2-declare-a-sql-table-in-spschemats"></a>

## Limit each account to its own rows

Keep the starter’s app settings. Replace the sample Notes collection in `sp/schema.ts` with the table below. If the starter put `notes` in `spacepress.config.ts` instead, keep the `defineConfig` import and default export there, remove the sample collection and create `sp/schema.ts`.

The `read` filter runs when a signed-in visitor lists tasks or asks for a single task. Only the actions below can write through the app.

```ts sp/schema.ts
import { f, table } from "spacepress";

export const tasks = table(
  {
    title: f.text().min(1).max(120),
    done: f.boolean().default(false),
    ownerId: f.integer(),
  },
  {
    access: {
      read: ({ user }) => user ? { ownerId: user.id } : false,
      create: false,
      update: false,
      delete: false,
    },
  },
);
```

<a id="3-add-typed-server-actions-in-sptasksts"></a>

## Add and finish tasks

Replace `sp/actions.ts`. The first action validates the title and uses the caller's account ID. The second looks up a task under the caller's read rules before making a privileged write with `db.system`.

```ts sp/actions.ts
import { mutation } from "spacepress";
import { HttpError } from "spacepress/server";

export const addTask = mutation(
  { access: "authenticated" },
  async ({ db, user }, { title }: { title: string }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const text = title.trim();
    if (!text || text.length > 120) {
      throw new HttpError(422, "invalid_title", "Use 1 to 120 characters.", "/title");
    }
    const task = await db.system.tasks.create({ title: text, ownerId: user.id });
    return { id: task.id };
  },
);

export const finishTask = mutation(
  { access: "authenticated" },
  async ({ db, user }, { id }: { id: number }) => {
    const task = await db.tasks.get(id);
    if (!user || !task || task.ownerId !== user.id) {
      throw new HttpError(404, "not_found", "Task not found.");
    }
    await db.system.tasks.update(task.id, { done: true });
    return { id: task.id };
  },
);
```

## Show open tasks

Replace `sp/app/page.tsx`. The page and both actions require sign-in. A completed task stays in the database with `done` set to `true`.

```tsx sp/app/page.tsx
import { type PageProps, useFormState } from "spacepress/app";
import { addTask, finishTask } from "../actions";

export const access = "authenticated";

export default async function Tasks({ db }: PageProps) {
  const tasks = await db.tasks.list({ where: { done: false } });
  const add = useFormState(addTask);
  const finish = useFormState(finishTask);
  return (
    <main>
      <h1>My tasks</h1>
      <form action={addTask}>
        <label>Task <input name="title" required maxLength={120} /></label>
        <button>Add</button>
      </form>
      {add.error && <p role="alert">{add.error.message}</p>}
      {finish.error && <p role="alert">{finish.error.message}</p>}
      {tasks.map((task) => (
        <form action={finishTask} key={task.id}>
          <input type="hidden" name="id" value={task.id} />
          <button>Finish {task.title}</button>
        </form>
      ))}
    </main>
  );
}
```

<a id="4-validate-and-publish"></a>

## Check that tasks stay private

```bash
sf check
sf publish --target preview
```

Use the generated [sign-in page](/users). Give both testers [access to the preview](/share). Use separate browser profiles on the same version URL.

1. In the first profile, sign in. Submit a title made of spaces and check for the validation message.
2. Add **Order film**. Refresh the page. You should see **Finish Order film**.
3. In the other profile, sign in with another account. The first task should be absent. Add **Charge batteries**.
4. In the first profile, finish **Order film**. Reload both pages. The second person's task should still be open.

Each SpacePress preview version uses its own SQLite database. Publishing the app to live uses MySQL and leaves the test tasks behind.

<a id="next-steps"></a>

See [Protect pages and personal data](/protect-pages) for access rules. To share selected records with staff, try the [workshop booking site](/guides/workshop-booking).
