---
title: Queries and mutations
description: Read and change data through named operations.
sidebar:
  order: 1
---

A **query** reads information. A **mutation** changes it in a transaction. Both are server actions. Use a query to [search the workshop catalog](/search-and-feeds#search-workshops) and a mutation to [reserve a place](/tables#create-a-booking-for-the-signed-in-student).

An editor can close registration while a student has the page open. Check registration in the mutation when the form arrives, even if the page already checked it.

## Put each check where it belongs

| Rule | Where to enforce it |
| --- | --- |
| Only signed-in students can reserve | The mutation's `access` requirement and the [signed-in user](/users) in `ctx.user` |
| Students see only their own rows | The [booking table's read rule](/tables#define-the-relationship) |
| Registration must be open | The reservation mutation |
| A student can reserve only once per workshop | A unique database index on the workshop and student IDs |
| Send confirmation only for a saved booking | A [queued job](/jobs) with a way to avoid duplicate sends |

Bind a [form](/forms) to the mutation or use a generated reference in a [client component](/interactive-components). A [Worker](#call-actions-from-workers) calls a query or mutation by name. An [Ability](/abilities) lets a permitted client discover the operation. Use an [HTTP route](/http-routes) when another system requires a particular path, method or response format.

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

[WordPress Abilities](/wordpress#platform-and-app-abilities) have their own route and method rules. Use the following options on the action definition to control how callers can use it.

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

<a id="zero-js-forms-and-useformstate"></a>

### Forms before JavaScript loads

Bind the mutation to the form's `action` and read the last response with `useFormState`. The [form example](/forms) works before JavaScript loads.

## Background jobs and transactional hooks

[Queue a job after a write](/jobs) to keep slow work out of the visitor's request. If the transaction rolls back, the queued job never runs. A database rollback cannot undo a request that has already reached an external service. Plan for retries before [sending a confirmation](/guides/booking-email).

If staff need data from another service, [declare a connector role](/connectors#declare-a-role). A mutation or job can use `ctx.connectors.call(role, tool, args)`. Check `ok` before reading `data`. [Preview restrictions](/connector-accounts#access-writes-and-previews) depend on whose account the role uses.

## Custom HTTP routes and private file buckets

Use an [HTTP route](/http-routes) for a custom URL and response. For uploads, declare a bucket with `files({ accept, maxBytes, access })` and store a reference with `f.file(bucket)`. [Attach a private PDF](/guides/private-attachments) and test the download with two accounts. For a file outside the app database, [keep an object across releases](/guides/private-attachments#keep-a-file-across-releases).

## Call actions from Workers

Call `env.SPACE.action(name, input)` to run a query or mutation in the same version as the [Worker](/functions). Pass the export name and an input object. The result wraps the operation's return value in `data`. The lower-level `env.SPACE.query(path, params)` helper expects a URL path.

For example, the [workshop search](/search-and-feeds#search-workshops) restricts the result to published entries in the query itself. A JavaScript handler can reuse that rule and return the list directly.

```ts
const { data } = await env.SPACE.action("findWorkshops", { term: "night" });
return Response.json(data);
```

[Build the Worker endpoint](/guides/worker-actions) and check it with a published workshop and an unpublished draft. For a write, a protected `POST` handler can call a mutation such as `env.SPACE.action("finishTask", { id: 42 })`. Check the caller and the input in the mutation. Keep the operation name fixed in the handler.

### Check which visitor the Worker sees

A Worker can forward the visitor's session cookie. Without visitor cookies, the request can carry a Space service identity. Neither a service identity nor a successful call establishes that a student signed in. For personal records, check [app sign-in](/users) and [ownership rules](/tables) inside the app. Use a private response such as `Cache-Control: private, no-store`.

Test any route returning private booking data on a [preview](/channels) with sample records.

1. Sign in as a student with a booking. Check the returned details against that booking.
2. In another profile, sign in as a student with no bookings. Check that the first student's booking is absent, including in the raw response.
3. Sign out while keeping access to the Space. Check that the route reveals no private data. Repeat in a fresh browser session.

The operation reads the [preview's database](/database#how-a-space-gets-a-database). A team member may have extra permissions. Use ordinary app accounts for these checks.

## Resuming flows blocked on human approval

For a connector tool waiting on a reviewer, see [Tool policies and approvals](/tool-approvals).

When an API or agent operation pauses for a human decision (such as an action confirmation or scope elevation from [`requestApproval`](/api/reference/agent/requestapproval)), resume it through Spacefast's continuation API.

The paused operation returns a `requiresAction` envelope containing a short-lived `continuationToken`. That token is a secret. It can be redeemed once on completion. Keep it out of logs. Poll `POST /v1/actions/resume` with the token to check progress and redeem the result.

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

Publish the action with your [app version](/publish). To test an existing action, [call it from a Worker](#call-actions-from-workers) and check the response for each caller. For settings saved on the Space, [apply runtime changes](/build#apply-saved-runtime-changes).
