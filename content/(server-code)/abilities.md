---
title: Abilities
description: Expose an app operation to a permitted client.
sidebar:
  order: 2
---

An **Ability** gives an operation a name, an input shape and a permission check. A query reads data. A mutation changes it. You can expose either one as an Ability.

## One rule for taking a booking

In the [workshop example](/guides/workshop-booking), the `reserve` mutation checks the signed-in student and the registration status. A form, a Worker and a client can all call that operation. Each caller is subject to the app’s permissions.

| Caller | How it reaches the operation |
| --- | --- |
| A managed page | Bind the form to the mutation. |
| A client component | Use a generated reference with the mutation hook. |
| A Worker | Call `env.SPACE.action` by name. Require a verified session before writing a student’s reservation. |
| An agent connected to the app | Discover the exported Ability, inspect its input and request the permitted operation. |

The Spacefast tools that publish versions or change sharing have a different scope. Access to those tools does not automatically grant an agent access to the records inside an app.

## Verify an Ability

Start with the [public workshop search](/search-and-feeds#search-workshops). On a test preview, inspect the [WordPress Abilities API](/wordpress) at `/wp-json/wp-abilities/v1/abilities` using an authorized client. Find the registered operation and read its input schema. Use the name returned by discovery.

Try the search for a word that appears in a published workshop and a draft. Check that the result includes only the public fields of the published workshop. Test private operations with a separate account that lacks access. A successful call to the API does not prove that the caller may see a particular record.

A [Worker can call the query directly](/guides/worker-actions). Check access in the operation even when the Worker is the only caller you expect.

## Confirm a booking

Try the [Field School permission test](/guides/worker-actions#test-the-write-locally). In that project, read `/wp-json/wp-abilities/v1/abilities/field-school/confirm-booking` and check that the input schema requires `bookingId`. With a test account, send a POST request to the same path with `/run` appended. Replace `7` with an open invitation’s ID.

```json
{ "input": { "bookingId": 7 } }
```

Try it signed out (401) and as a different student (404). Read the booking as its owner and check that it’s still unconfirmed. Now run the Ability as the owner. Expect `{"confirmed":true}` and read the row again to verify the change.

## What to expose

Give an operation a name that describes the outcome, such as `reserve`. Derive the student from the session. Limit the response to what that caller needs. Set `agents: false` on a server function to leave it out of agent discovery. Keep access checks in place for every caller.

Use [Connectors](/connectors) for operations in an external service. For example, after a booking succeeds a job could send the workshop date to a connected calendar. Check [whose account](/connector-accounts) will perform the change.
