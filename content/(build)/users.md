---
title: App users
description: Add Google, Gravatar, or Spacefast sign-in to a Space app, protect per-user data, and manage app accounts and sessions
---

Use **Users** to add end-user accounts to your Space app and manage the people who sign in. Each Space holds its own accounts, verified email addresses, connected identities, and sessions.

**Users** manages accounts inside your application. [Share and access](/share) controls who can open or administer the Space itself. Creating an app account never adds someone to your team or grants a Space permission.

## Enable app sign-in

Open your Space in the dashboard, choose **Users**, turn on **Enable app sign-in**, and save. You can save this setup before the first publish; it takes effect through normal publishes and settings updates, and the account directory stays readable even when sign-in is off.

Choose the providers your app offers:

| Method | Behavior |
| --- | --- |
| **Google (Managed by Spacefast)** | Uses Spacefast's Google connection with no Google app credentials in your project. The dashboard notes when managed Google is unavailable. |
| **Google (Use my Google app)** | Uses the Google client ID and client secret you configure for this Space. |
| **Gravatar** | Uses the Gravatar sign-in flow when enabled for your environment. |
| **Spacefast** | Uses Sign in with Spacefast. An app login never creates a Space access grant. |

### Use your own Google app

Choose **Use my Google app**, copy the **Google redirect URI** from the dashboard into your Google app's authorized redirect URIs, and enter its client ID and secret. If visitors sign in on another connected custom domain, register that domain's matching callback URL with Google too.

The client secret is write-only. Leaving the field blank keeps the saved value, and **Remove saved Google secret** clears it. Keep this secret out of source files and environment variables.

## Sign in from SpacePress apps

In a [SpacePress](/build) app, Sign in with Spacefast is built in. Link visitors to `/__spacefast/sign-in?return=/path/` and Spacefast returns them signed in, available as `ctx.user` inside `(input, ctx)` queries, mutations, and access rules. Run `sf add auth` to scaffold sign-in pages into your project.

Protect data on the server, never only in the browser:

- Read visitor-scoped records through `"spacepress/server/db"`, which enforces every collection and table `access` rule as the signed-in visitor.
- Limit rows to their owner with a filter such as `read: ({ user }) => (user ? { ownerId: user.id } : false)` and hide private fields with `.access({ read: "admin" })`.
- Use trusted `db` from `"spacepress/server"` or `<kind>.system` only inside a mutation or job after checking `ctx.user`. Never trust a user ID sent from the browser or treat an email address as an account key.

Hosted account management lives at `/identity/account`. Keep `/identity` and its child paths free for sign-in flows, callbacks, and account settings.

An account belongs to one Space. Changing the Space's hostname does not create a new account, and the same email address on another Space is a separate account. Linking another provider requires the account's own linking flow; a matching email alone never merges accounts.

## Manage accounts and sessions

The **Accounts** list supports search and shows each account's status. Open an account to inspect its verified emails, connected identities, and active sessions:

- **Suspend account** stops the account from signing in or calling authenticated routes. **Reactivate** restores a suspended account.
- **Sign out** revokes a single session. **Sign out everywhere** revokes every session for that account on this Space.
- **Deletion requested** indicates the person asked for erasure. **Complete requested deletion** removes personal data and credentials while keeping anonymous content authorship. Accounts pending deletion cannot be reactivated, and completed deletions leave the directory.

Visitors manage their own emails and sign-in methods at **Account settings**. Space managers can inspect verified addresses, but cannot mark an unverified address as verified through the Users API.

## Manage Users through the CLI or API

> [!NOTE]
> The `/v1/spaces/{spaceId}/users*` management endpoints below belong to the legacy Zero app-user runtime and are deprecated in the OpenAPI schema with no replacement management route. New [SpacePress](/build) apps use built-in Sign in with Spacefast (`/__spacefast/sign-in`, `sf add auth`, and `ctx.user`), and [migrating off Zero](/guides/zero-migration) covers moving existing apps.

Select the Space explicitly or run inside a linked project directory:

```bash
sf api GET /v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/users
sf api GET /v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/users/settings
```

Read `GET /v1/spaces/{spaceId}/users/settings` ([`getSpaceUsersSettings`](/api/reference/spaces/getspaceuserssettings)) before updating settings with [`updateSpaceUsersSettings`](/api/reference/spaces/updatespaceuserssettings), and pass the returned `settingsDigest` as `baseSettingsDigest` so concurrent edits cannot overwrite each other silently.

| Action | Operation | Route |
| --- | --- | --- |
| List accounts | [`listSpaceUsers`](/api/reference/spaces/listspaceusers) | `GET /v1/spaces/{spaceId}/users` |
| Inspect one account | [`getSpaceUser`](/api/reference/spaces/getspaceuser) | `GET /v1/spaces/{spaceId}/users/{userId}` |
| Suspend or reactivate | [`setSpaceUserSuspended`](/api/reference/spaces/setspaceusersuspended) | `PATCH /v1/spaces/{spaceId}/users/{userId}` |
| List account sessions | [`listSpaceUserSessions`](/api/reference/spaces/listspaceusersessions) | `GET /v1/spaces/{spaceId}/users/{userId}/sessions` |
| Revoke account sessions | [`revokeSpaceUserSessions`](/api/reference/spaces/revokespaceusersessions) | `POST /v1/spaces/{spaceId}/users/{userId}/sessions/revoke` |
| Complete requested deletion | [`completeSpaceUserDeletion`](/api/reference/spaces/completespaceuserdeletion) | `POST /v1/spaces/{spaceId}/users/{userId}/deletion` |

These are Space management operations and require a manager session or a scoped [API key](/api-keys). An end-user app session cannot administer the Users directory.

## CLI, API, and SDK

### List app user accounts on a Space

#### CLI

```bash
sf api GET /v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/users
```

Reference: [CLI reference: sf api METHOD [PATH]](/cli/reference/api#sf-api-method-path)

#### API

```bash
curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/users?perPage=50" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/users](/api/reference/spaces/listspaceusers)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const users = await client.get("/v1/spaces/{spaceId}/users", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { perPage: 50 },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/users](/api/reference/spaces/listspaceusers)
