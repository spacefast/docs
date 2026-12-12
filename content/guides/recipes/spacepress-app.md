---
title: SpacePress full-stack app
description: Build a full-stack SpacePress app with SQL tables, typed server actions, Sign in with Spacefast, progressive forms, and background jobs
---

> **Labs** SpacePress is available in Labs. Enable it in Team settings → Labs to publish SpacePress apps.

Build a full-stack app with [SpacePress](/build) using a dedicated MySQL table, server-validated `query()` and `mutation()` actions, built-in Sign in with Spacefast (`/__spacefast/sign-in`), and an Action Scheduler background job, with no external database, auth server, or Node.js process required.

## 1. Scaffold the app and auth routes

```bash
sf init my-app
cd my-app
sf add auth
sf add form
```

`sf add auth` scaffolds Sign in with Spacefast routes (`/__spacefast/sign-in?return=/path/`) and `/account`, and `sf add form` scaffolds a progressive zero-JS contact form wired straight to a validated server mutation.

## 2. Declare a SQL table in `sp/schema.ts`

Use `table({ ... })` for relational app records with owner-scoped server access rules (never trust a user ID sent from the browser):

```ts sp/schema.ts
import { boolean, table, text } from "spacepress";

export const tasks = table(
  {
    title: text().min(1).max(120),
    done: boolean().default(false),
    ownerId: text(),
  },
  {
    access: {
      read: ({ user }) => (user ? { ownerId: user.id } : false),
      create: "authenticated",
      update: ({ user }) => (user ? { ownerId: user.id } : false),
      delete: ({ user }) => (user ? { ownerId: user.id } : false),
    },
  },
);
```

## 3. Add typed server actions in `sp/tasks.ts`

SpacePress infers input validation directly from your TypeScript parameter types and exposes every `query()` and `mutation()` at `POST /wp-json/spacepress/v1/actions/<name>` and as a WordPress Ability:

```ts sp/tasks.ts
import { mutation, query } from "spacepress";
import { db, HttpError } from "spacepress/server";
import { tasks } from "spacepress/server/db";
import { tasks as tasksTable } from "./schema";

export const createTask = mutation(
  { access: "authenticated" },
  async ({ title }: { title: string }, ctx) => {
    const [row] = await db
      .insert(tasksTable)
      .values({ title, ownerId: ctx.user!.id })
      .returning();
    return row;
  },
);

export const listMyTasks = query(
  { access: "authenticated" },
  async ({ limit }: { limit: number }) => {
    return tasks.list({ where: { done: false }, limit });
  },
);

export const completeTask = mutation(
  { access: "authenticated", idempotent: true },
  async ({ id }: { id: number }) => {
    const row = await tasks.update(id, { done: true });
    if (!row) throw new HttpError(404, "not_found", "Task not found");
    return row;
  },
);
```

## 4. Validate and publish

```bash
sf check
sf publish
```

Open the returned access link, sign in through `/__spacefast/sign-in`, call `createTask` to insert a task, then call `listMyTasks` and `completeTask` with the returned task `id` to confirm writes save and reload. Repeat on your custom domain once HTTPS is active. Preview publishes (`sf publish --target preview`) run against an isolated SQLite database per version so preview testing never touches live MySQL data.

## Next steps

- [Actions, queries, and jobs](/actions): transactional hooks, `job()` background queues, and custom HTTP routes
- [Database and ORM](/database): compound indexes, forward-only SQL migrations, and `sf db`
- [App users](/users): managed Google, Gravatar, and Spacefast sign-in settings
- [Workers](/functions): add `"use worker";` or `functions/` routes when you need Node-compatible npm packages or streaming AI responses (`sf add ai-route`)
