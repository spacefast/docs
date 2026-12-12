---
title: Queries and server actions
description: Read data with a query and save a change with a mutation. Set access rules and validate input on the server.
sidebar:
  order: 1
  label: Queries and actions
---

Use a query to [search the workshop catalog](/search-and-feeds#search-workshops). Use a mutation to [reserve a place](/tables#create-a-booking-for-the-signed-in-student). Each server action can check the signed-in visitor through [Space Users](/users) and read records through the [Space DB ORM](/database#query-from-code).

Use an [HTTP route](/http-routes) for a specific URL or response format, a [Worker](/functions) for a streaming response, or a [job](/jobs) for work that can wait until the booking succeeds.

## Write typed queries and mutations

In an [app project](/guides/starters), export a table and two actions under `sp/`. Here an editor can list unfinished tasks and mark one done. Put the access rule on both actions, even if only editors see the button.

The export name registers each action. The first parameter is the server context. The compiler derives the input format from the type of the second parameter.

```ts sp/tasks.ts
import { f, mutation, query, table } from "spacepress";

export const tasks = table(
  { title: f.text().min(1).max(120), done: f.boolean().default(false) },
  { access: { read: "editor", create: "editor", update: "editor", delete: false } },
);

export const openTasks = query(
  { access: "editor" },
  async (ctx) => ctx.db.tasks.list({ where: { done: false }, limit: 20 }),
);

export const finishTask = mutation(
  { access: "editor" },
  async (ctx, input: { id: number }) => {
    const row = await ctx.db.tasks.update(input.id, { done: true });
    return { id: row.id, done: row.done };
  },
);
```

Run `sf check`. In a [preview](/channels), create a task as an editor. Call `openTasks`, pass the task's ID to `finishTask`, then call `openTasks` again. The completed task should disappear. Check that a visitor without the editor role cannot call either operation.

Call `/wp-json/spacepress/v1/actions/<name>` with the action's export name. A successful response puts the result in `data`.

- **Queries** accept `GET` or `POST`. For example, the [workshop search](/search-and-feeds#search-workshops) accepts `GET /wp-json/spacepress/v1/actions/findWorkshops?term=night` or a `POST` to the same path with the JSON body `{"term":"night"}`.
- **Mutations** require `POST`. To finish task 42, send `{"id":42}` as JSON to `/wp-json/spacepress/v1/actions/finishTask`. A failed mutation rolls back its transaction.

A [Worker](#call-actions-from-workers) uses the export name too. [WordPress Abilities](/wordpress#platform-and-app-abilities) have their own route and method rules.

| Option | Use |
| --- | --- |
| `access` | Allow anyone, require a signed-in user, or check a role or access function. Set it explicitly for public operations. |
| `rateLimit` | Limit calls per user or signed-out address, for example `"5/min"`. |
| `agents` | Set to `false` to omit the operation from Abilities. |
| `idempotent` and `destructive` | Describe retry behavior and destructive changes on a mutation. |
| `signature` | Require an HMAC signature on a mutation that handles an incoming webhook. |

## Scaffold a progressive form with `sf add form`

[Connect a form to a mutation](/forms) and show validation errors beside the fields. Try the whole workflow by [saving a draft note](/guides/draft-notebook) or [collecting a contact request and checking delivery](/guides/contact-form).

### Server handler and field-level validation

Throw an `HttpError` with a field pointer such as `"/email"`. [Handle a field error](/forms#show-an-error-beside-the-field) without clearing the visitor's valid input.

### Zero-JS forms and `useFormState`

Bind the mutation to the form's `action` and read the last response with `useFormState`. The [form example](/forms) works before JavaScript loads.

## Background jobs and transactional hooks

[Queue a job after a write](/jobs) to keep slow work out of the visitor's request. If the transaction rolls back, the job never runs.

If staff need data from another service, [declare a connector role](/connectors#declare-a-role). A mutation or job can use `ctx.connectors.call(role, tool, args)`. Check `ok` before reading `data`. [Preview restrictions](/connector-accounts#access-writes-and-previews) depend on whose account the role uses.

## Custom HTTP routes and private file buckets

Use an [HTTP route](/http-routes) for a custom URL and response. For uploads, declare a bucket with `files({ accept, maxBytes, access })` and store a reference with `f.file(bucket)`. [Attach a private PDF](/guides/private-attachments) and test the download with two accounts. For a file outside the app database, [keep an object across releases](/guides/private-attachments#keep-a-file-across-releases).

## Call actions from Workers

From a [Worker](/functions), use `env.SPACE.action(name, input)` to call an action in the same version. Pass the export name and the input object. The result includes the action's `data` wrapper.

The Worker forwards the visitor's session cookie when present. Without visitor cookies, the relay can use a Space service identity. Require the appropriate access in the action and test signed-out requests before exposing a route. The example below calls the editor-only `finishTask` mutation.

```ts functions/api/finish-task.ts
export async function POST(request: Request, { env }: { env: any }) {
  const input = await request.json();
  const result = await env.SPACE.action("finishTask", input);
  return Response.json(result);
}
```

### Check which visitor the Worker sees

Add a read-only count to [the workshop booking site](/guides/workshop-booking). The table's row filter checks the student ID. The Worker never asks the browser to supply it.

```ts sp/count.ts
import { query } from "spacepress";

export const myCount = query(
  { access: "authenticated" },
  async ({ db }) => ({ total: await db.bookings.count() }),
);
```

```ts functions/api/my-count.ts
export async function GET(_request: Request, { env }: { env: any }) {
  const result = await env.SPACE.action("myCount", {});
  return Response.json(result, { headers: { "Cache-Control": "private, no-store" } });
}
```

1. Run `sf check` and `sf publish --target preview --dry-run --json`. Check for both `data.build.worker` and `data.build.spacepress` in the plan.
2. Publish a preview. On that version, create one booking as a student. Open `/api/my-count` in the same browser. Expect `data.total` to equal 1.
3. In a separate profile, sign in as another student with no bookings. Open the same URL. Expect zero.
4. Sign out of the app while keeping access to the Space. Check that the request fails without returning a count.

This Worker calls an action against the preview's data. See [Space DB in live and preview versions](/database#how-a-space-gets-a-database) before switching to direct SQL.

## Resuming flows blocked on human approval

For a connector tool waiting on a reviewer, see [Tool policies and approvals](/tool-approvals).

When an API or agent operation pauses for a human decision (such as an action confirmation or scope elevation from [`requestApproval`](/api/reference/agent/requestapproval)), resume it through Spacefast's continuation API.

The paused operation returns a `requiresAction` envelope containing a short-lived `continuationToken`. That token is a secret and single-use on completion; never log it. Poll `POST /v1/actions/resume` with the token to check progress and redeem the result:

```bash
curl -X POST https://api.spacefast.com/v1/actions/resume \
  -H "Content-Type: application/json" \
  -d '{"continuationToken":"ctk_your_continuation_token"}'
```

[`resumeAction`](/api/reference/agent/resumeaction) returns one of four outcomes:

| Outcome | What it means |
| --- | --- |
| `pending` | The person has not decided yet; keep polling |
| `completed` | Approved; returns the one-time result and spends the token |
| `denied` | The person declined; denial is terminal |
| `expired` | The continuation window elapsed before a decision |

Only the signed-in owner of the requesting grant can approve ([`approveApproval`](/api/reference/agent/approveapproval)) or deny ([`denyApproval`](/api/reference/agent/denyapproval)) an approval request. See [Agent permissions](/agents/permissions) for the full approval lifecycle.

<a id="cli-api-mcp-and-sdk"></a>

<a id="apply-saved-runtime-changes"></a>

<a id="cli"></a>

<a id="api"></a>

<a id="mcp"></a>

<a id="js-sdk"></a>

Publish the action with your [app version](/publish). To test an existing action in the visitor’s session, [call it from a Worker](#call-actions-from-workers). For settings saved on the Space, [apply runtime changes](/build#apply-saved-runtime-changes).
