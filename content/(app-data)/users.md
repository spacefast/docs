---
title: App users and sign-in
description: Identify visitors and protect their records.
sidebar:
  order: 1
---

App users sign in to use what you built. A student can book a class with **Sign in with Spacefast** without joining your team. On the [workshop booking site](/guides/workshop-booking), anyone can read the schedule, students see their own bookings and instructors with editor access can open the roster.

Use [sharing](/share) to decide who can open the Space. Inside the app, [protect pages and records](/protect-pages) to control what each person can read or change.

## Choose the right kind of access

| Goal | Use |
| --- | --- |
| Let one client review a private version | [A Space viewer link](/share) |
| Give each student a personal booking history | Sign in with Spacefast and [record access rules](/protect-pages) |
| Give staff a roster of all bookings | An [editor-only view](/guides/workshop-booking#give-staff-a-separate-view) |
| Show instructors events from their own calendars | A [visitor connection](/guides/visitor-accounts) to the calendar provider |
| Give a teammate permission to publish the Space | [Team roles](/teams) and Space permissions |
| Manage my own dashboard login | [Your Spacefast account](/authentication) |
| Authenticate a script that publishes files | [API keys and tokens](/api-keys) |
| Let employees sign in to the dashboard with a company account | [Team member SSO](/member-sign-in) |
| Let an assistant publish changes | [Agent permissions](/agents/permissions) |

For a private Space, grant the visitor access to the intended version first. Signing in to an app alone doesn't grant access to the Space.

<a id="enable-app-sign-in"></a>

<a id="sign-in-from-spacepress-apps"></a>

## Add sign-in to an app

In the source folder, preview the files the CLI will add.

```bash
sf add auth --dry-run
```

If the paths are free, run `sf add auth`. It writes `sp/app/login.tsx` and a protected page at `sp/app/account/page.tsx`. You can [keep an existing HTML homepage](/guides/static-and-spacepress).

Add this link anywhere on the same Space. The `return` path sends the visitor back to `/account/` after sign-in.

```html
<a href="/__spacefast/sign-in?return=/account/">Sign in with Spacefast</a>
```

## Check the signed-in user

After sign-in, a [query or mutation](/actions) receives the visitor as `ctx.user`. For a [booking](/tables#create-a-booking-for-the-signed-in-student), accept the workshop ID from the form and take the student ID from `ctx.user.id` on the server. A visitor can change even a hidden form field.

### Test with two students

Use [separate accounts](/protect-pages#test-access-with-separate-accounts) without staff access. A team member can have extra rights on a preview.

1. Open `/account/` on a [preview](/channels) and confirm that it shows the first student's name. Book a workshop.
2. In a separate browser profile, sign in as the other student on the same preview. Open the same workshop. The first student's reservation should stay private. Check the response from any route that returns bookings as well as the visible page.
3. Sign out of the app and open `/account/` again. You should need to sign in. If the Space itself blocks the sign-in page, check [sharing](/share) first.

See [the task app](/guides/recipes/spacepress-app) for a complete read and write example.

<a id="use-your-own-google-app"></a>

<a id="manage-accounts-and-sessions"></a>

<a id="manage-users-through-the-cli-or-api"></a>

<a id="cli-api-and-sdk"></a>

<a id="list-app-user-accounts-on-a-space"></a>

<a id="cli"></a>

<a id="api"></a>

<a id="js-sdk"></a>

<a id="move-account-management-from-zero"></a>

## Existing accounts

The former account service (`content.users`) is retired. New apps use `sf add auth` and the signed-in visitor’s `ctx.user`. Old dashboard **Users** bookmarks open **Share**. The [retired operations](/upgrading#replace-deprecated-operations) for accounts, Google provider settings and sessions have no direct replacements in the current public API.

Before [migrating an older app](/guides/zero-migration), test sign-in with an existing user on a copy of the app. Check that the signed-in user can still open their records and can't read another person's data. A matching email address alone doesn't establish ownership.
