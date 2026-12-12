---
title: App sign-in and accounts
description: Identify a visitor in SpacePress and protect their account page.
sidebar:
  order: 1
  label: Sign-in and accounts
---

A school can publish a workshop schedule that anyone can read and let students sign in to see their own reservations. Use **Sign in with Spacefast** inside the app. A student doesn't need a seat on your team.

[Build a workshop booking site](/guides/workshop-booking) to try a staff view alongside personal records.

## Choose the right kind of access

| Goal | Use |
| --- | --- |
| Let one client review a private version | [A Space viewer link](/share) |
| Give each student a personal booking history | App sign-in and [record access rules](/protect-pages) |
| Manage my own dashboard login | [Your Spacefast account](/authentication) |
| Authenticate a script that publishes files | [API keys and tokens](/api-keys) |
| Let employees sign in to the dashboard with a company account | [Team member SSO](/member-sign-in) |
| Let an assistant publish changes | [Agent permissions](/agents/permissions) |

For a private Space, grant the visitor access to the intended version first. Signing in to an app alone doesn't grant access to the Space.

<a id="enable-app-sign-in"></a>

## Sign in from SpacePress apps

Publishing requires a team with [SpacePress active in Labs](/labs). In the source folder, preview the files the CLI will add.

```bash
sf add auth --dry-run
```

If the paths are free, run `sf add auth`. It adds a sign-in screen and a protected page at `/account`. See [the complete HTML example](/guides/static-and-spacepress).

To send a visitor to the built-in sign-in flow and back to the account page, use a link on the same Space.

```html
<a href="/__spacefast/sign-in?return=/account/">Sign in with Spacefast</a>
```

## Check the signed-in user

After sign-in, a query or mutation receives the visitor through `ctx.user` in its first argument. Use that identity when saving records. Never take the owner ID from a browser form.

Test with two accounts in separate browser profiles on the same preview. Create a record as one student. Open the list as the other student and confirm the record is absent. Check the [server-side rules](/protect-pages) too. Hiding a link alone leaves the underlying record accessible.

See [the task app](/guides/recipes/spacepress-app) for a complete read and write example.

<a id="use-your-own-google-app"></a>

<a id="manage-accounts-and-sessions"></a>

<a id="manage-users-through-the-cli-or-api"></a>

<a id="cli-api-and-sdk"></a>

<a id="list-app-user-accounts-on-a-space"></a>

<a id="cli"></a>

<a id="api"></a>

<a id="js-sdk"></a>

## Move account management from Zero

If you bookmarked the old **Users** settings, Google provider setup, or session controls, check which runtime your Space uses. The [legacy Zero user operations](/upgrading#replace-deprecated-operations) have no direct replacements in the current public API.

Before you [migrate a Zero app](/guides/zero-migration), test sign-in with an existing user on a copy of the app. Check that the signed-in user can still open their records and can't read another person's data. A matching email address alone doesn't establish ownership.
