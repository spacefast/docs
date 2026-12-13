---
title: Share and access
description: Choose who can open a Space, a version, or a path.
sidebar:
  order: 1
  label: Sharing and access
---

Spacefast Share controls who can open a Space. Access comes from grants, and any matching grant lets a visitor in. Removing a public grant closes that route to the public only if no other public grant matches; links, people, and team access can remain.

<a id="access-is-a-list-not-a-switch"></a>

[Review a preview together](/live-review), [share a private presentation](/guides/private-deck) or [limit a proof gallery to one folder](/guides/proof-gallery).

## Sharing uses grants

Access is a set of additive **grants**. Each grant names an audience, a role, the paths it covers, and which published target it applies to. A matching grant admits a visitor. Revoking one grant does not revoke other matching grants or remove the owning team's permissions.

Grants let a Space be public at `/docs/**` and closed everywhere else. Revoking a share link takes effect on the next request without a publish.

The dashboard covers the common cases. The CLI and API can create any grant.

| Audience | Who it admits |
| --- | --- |
| `public` | Anyone on the web |
| `team` | Every member of the owning team |
| `person` | One invited person, by email |
| `link` | Whoever holds a share link |
| `password` | Whoever knows a password |
| `machine` | Whatever holds a bearer token |
| `external` | One subject proven by an existing [portal signer](/sso#white-label-signers) |

## Roles

A role is a named bundle of capabilities. Every grant carries one.

| Role | Can |
| --- | --- |
| `viewer` | View pages |
| `commenter` | View, read comments, write comments |
| `editor` | The above, plus publish |
| `manager` | The above, plus manage access |

Share links and passwords are forwardable secrets, so they cap at `viewer` or `commenter`. Neither can hold `manage`. People, machine credentials, and external identities can hold any role.

Granting `commenter` on the live Space requires [Comments](/comments) set to **Everywhere**. When comments are limited to previews, the write fails with `comments_target_unavailable`; grant `commenter` on a version instead.

## In the dashboard

Open the Space and go to [**Share**](https://my.spacefast.com/?to=/:team/:space/share).

The **General access** control switches between **Private** and **Public**:

| Option | What it does |
| --- | --- |
| **Private** | Your team and people you add can view it |
| **Public** | Anyone on the web can open it |

When set to **Public**, **What public visitors can do** sets the role to `viewer` or `commenter`. A Space whose team has turned on [Private spaces only](#defaults-for-new-spaces) cannot be switched to Public.

The page also holds the **Password**, **Share link**, and **People** cards, plus **Access requests**. Under **Advanced**, **Path rules** lists public and team grants by path and lets you revoke them. Use the CLI or API to create path rules or [grant access through an existing signer](/sso#grant-an-identity-access).

## Make a Space public

Open the live Space to anyone on the web with [`sf share grant`](/cli/reference/share#sf-share-grant):

```bash
sf share grant --to public --role viewer --path '/**' --target live --space my-space
```

Scope the grant to a subtree instead of opening the whole Space:

```bash
sf share grant --to public --role viewer --path '/docs/**' --exclude '/docs/internal/**' --space my-space
```

`--to team` does the same for the owning team. Patterns use `*` for one segment and `**` for zero or more. A grant takes up to 100 include and exclude patterns combined. A public grant cannot carry publish or manage capabilities.

Grants default to `live`. Opening the live Space does not open branch previews or version URLs. To make immutable version URLs public too, add a grant for `all-versions`:

```bash
sf share grant --to public --role viewer --path '/**' --target all-versions --space my-space
```

Use `version:<id>` to open one version. Branch previews need a `branch:<name>` grant; `all-versions` does not cover them or the live Space. A public grant cannot target a branch, so share a branch preview with a link, a password, or a person instead. A team grant admits the owning team and cannot name another team you belong to.

You can also inspect or switch general access, indexing, and Comments in one command with [`sf share show`](/cli/reference/share#sf-share-show-space) and [`sf share set`](/cli/reference/share#sf-share-set):

```bash
sf share show --space my-space
sf share set --level public --role viewer --space my-space
sf share set --close-all-public --dry-run --space my-space
```

You can also declare public live paths under `access` in `spacefast.config.ts` (or `sf.jsonc`). That declaration compiles to a public `viewer` grant on `live`, stays inactive until the Space is claimed, and is ignored while the team has **Private spaces only** enabled. See [Configuration file](/config-file#access-public-identity-theme-and-snippets).

## Share links

A new team-owned Space does not create a share link in the current CLI or dashboard. The owning team signs in at the live URL. Create a link when you want to share outside the team.

Team requests to `POST /v1/spaces` that omit `capabilities: ["optional_access"]` still receive a compatibility Open link. Current publish clients send the capability and create no automatic link. Unclaimed anonymous Spaces keep their expiring Open link.

A share link is a lasting URL that opens only the paths you scoped it to, with no account needed. The secret rides in the query string, so one request returns the page with no redirect or interstitial:

```text
https://my-space.space.fast/docs?__=sfl_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Create a share link

Create a scoped, expiring link with [`sf share link create`](/cli/reference/share#sf-share-link-create):

```bash
sf share link create \
  --space my-space \
  --name "Client review" \
  --landing /docs \
  --path '/docs/**' \
  --path '/assets/**' \
  --exclude '/docs/internal/**' \
  --role commenter \
  --expires 7d
```

| Flag | Default | What it does |
| --- | --- | --- |
| `--name` | required | The name shown in the links list |
| `--landing` | `/` if covered, else the first included path without a wildcard (`/docs/**` lands on `/docs`) | Clean route the link opens at; must fall inside the link's paths and is required when every path uses a single wildcard such as `/docs/*` |
| `--path` | `/**` | Included route pattern; repeatable for disjoint subtrees |
| `--exclude` | none | Excluded route pattern local to this link; repeatable |
| `--role` | `viewer` | `viewer` or `commenter` |
| `--target` | `live` | `live`, `all-versions`, `version:<id>`, or `branch:<name>` |
| `--not-before` | none | Do not admit anyone before this ISO timestamp |
| `--expires` | never | Duration such as `30m`, `24h`, or `7d` |
| `--max-uses` | unlimited | Successful opens before the link stops working, 1 to 1,000,000 |
| `--require-verified-email` | off | Admit only visitors whose session has a verified email |
| `--network` | none | Unsupported; the runtime has no trusted visitor IP, so the CLI refuses it |
| `--country` / `--exclude-country` | none | Allowed or blocked ISO country codes; repeatable |
| `--exclude-user-agent` | none | Block user agents containing this text; repeatable |

On the Space's [**Share**](https://my.spacefast.com/?to=/:team/:space/share) page, the **Share link** card's **Create share link** button opens a sheet with the same fields.

### List, copy, update, and revoke

Manage existing links from the CLI:

```bash
sf share link list --space my-space
sf share link copy lnk_xxxxxxxx --space my-space --show-secret
sf share link revoke lnk_xxxxxxxx --space my-space
```

Listing links never returns the secret. Only callers who can manage the Space's access can fetch the URL, and non-interactive shells require `--show-secret` to print it.

Revoking a link removes its grant in the same write, so every copy of the URL stops working on the next request.

[`sf share link update`](/cli/reference/share#sf-share-link-update-link) changes a link's scope, role, target, and constraints without rotating its URL, so you can narrow a link you already sent instead of replacing it.

An unclaimed Space may keep up to 50 active links; further creates fail with [`anonymous_share_link_limit`](/errors/anonymous_share_link_limit).

## Passwords

A password adds a way in. Anyone who already has access through a public grant can still open the page without it.

To protect just one page, such as `/reports/annual`, check **Share → General access** and **Advanced → Path rules** first. Exclude that path from every matching public grant. Keep the rest of the site public by [scoping the grants](#make-a-space-public) with the CLI or API.

Open **Password → Set password → Password options → Paths** and enter only that page’s path. Open its direct URL in a signed-out window. Check that the page asks for the password and a neighboring public page still opens. You can create several named passwords covering different paths.

Create a password grant with [`sf share password create`](/cli/reference/share#sf-share-password-create):

```bash
sf share password create \
  --space my-space \
  --name "Preview reviewers" \
  --path '/**' \
  --role viewer \
  --password-from-stdin
```

Pass the password on `stdin` or through `SPACEFAST_SHARE_PASSWORD`. It never goes into `spacefast.config.ts` or `sf.jsonc`. A password needs at least 15 characters; the dashboard's **Generate password** button creates one. The verifier is Argon2id, and `--role` defaults to `viewer`.

List, rotate, or revoke passwords with [`sf share password`](/cli/reference/share#sf-share-password):

```bash
sf share password list --space my-space
sf share password rotate pwd_xxxxxxxx --space my-space --password-from-stdin
sf share password revoke pwd_xxxxxxxx --space my-space
```

Rotating keeps the grant and its scope and immediately signs out sessions admitted by the old password. Revoking removes the grant so those sessions lose access too.

On the Space's [**Share**](https://my.spacefast.com/?to=/:team/:space/share) page, the **Password** card carries **Set password**, **Change password**, and **Remove password**, with **Expires**, **Paths**, and **What password holders can do** under **Password options**. The card manages one password; use the CLI or API for more.

## Invite people

Invite collaborators by email with [`sf share people`](/cli/reference/share#sf-share-people):

```bash
sf share people invite person@example.com --space my-space --role commenter --scope /docs
sf share people list --space my-space
sf share people remove person@example.com --space my-space
```

`--scope` defaults to `/` and is repeatable, so one invitation can grant the same role on several subtrees. `--target` defaults to `live`.

On the Space's [**Share**](https://my.spacefast.com/?to=/:team/:space/share) page, the **People** card takes an email, a **What they can do** role, and a **What they get access to** scope. Pending rows show **Invitation pending** with **Resend** (`sf share people resend`) and **Remove** actions.

A person can hold up to 32 scoped grants on one Space, so one collaborator can hold different roles on different subtrees. An invitation expires after 7 days; **Resend** issues a fresh one.

## Machine credentials

For a script or automated job, issue a bearer token rather than sharing a link:

```bash
sf share token create --space my-space --name "Nightly export" --path '/exports/**'
sf share token list --space my-space
sf share token rotate mch_xxxxxxxx --space my-space
sf share token revoke mch_xxxxxxxx --space my-space
```

The token is shown once, right after creation. Rotating keeps the grant and its scope and invalidates the old token immediately.

A machine credential can hold any role. `viewer` reads pages, `editor` can also publish to that Space through the API, and `manager` can also manage its access. The dashboard form sets name, paths, role, and expiry on `live`; use the CLI for other targets or exclusions.

Send the token in the right header for the destination:

| Request destination | Header |
| --- | --- |
| The Space itself, such as `https://my-space.space.fast/exports/latest.csv` | `X-SF-Authorization: Bearer sfm_...` |
| The Spacefast API, such as a publish | `Authorization: Bearer sfm_...` |

On the Space, the ordinary `Authorization` header belongs to your own application and passes through untouched, so it never admits a visitor.

## Access requests

A visitor who lands on a Space they cannot open can ask for access. The form takes an email and an optional message of up to 280 characters. The visitor confirms the request through an emailed link within 30 minutes, and team owners and admins receive an email with a review link.

Manage pending requests in the **Access requests** card on the Space's [**Share**](https://my.spacefast.com/?to=/:team/:space/share) page or with [`sf share request`](/cli/reference/share#sf-share-request):

```bash
sf share request list --space my-space
sf share request approve arq_xxxxxxxx --space my-space
sf share request deny arq_xxxxxxxx --space my-space
```

Approving invites the requester to the path they asked about as a `viewer` unless you pass `--role`. The dashboard's **Approve as Can view** offers the exact path or its subtree. A Space holds at most 25 pending requests, and a request expires after 14 days.

A person who already accepted an invitation but lost their session gets back in the same way: a confirmed request that their existing grants already cover is approved automatically.

## Sign in with Spacefast

Sign in with Spacefast works in two places: signing visitors in to your private Spaces, and letting your own Spaces or applications accept Spacefast accounts through OAuth.

### Visitor sign-in on private Spaces

On a claimed private Space, Spacefast can send visitors straight to sign-in. If the Space also has a password, visitors can choose **Sign in or request access** on the password page. Teammates can use [member SSO](/member-sign-in) when configured. Spacefast checks the signed-in account's grants against the requested path before returning the visitor to that page.

Visitors can manage their own Space sessions through the API:

- [`acceptSharedSpaceInvitation`](/api/reference/account/acceptsharedspaceinvitation): accept an invitation to a shared Space.
- [`signOutOfSharedSpace`](/api/reference/account/signoutofsharedspace): sign out of one Space everywhere.
- [`leaveSharedSpace`](/api/reference/account/leavesharedspace): decline an invitation or leave a shared Space.

### Offer Sign in with Spacefast in your app

Register an OAuth app on your team with [`sf oauth-apps create`](/cli/reference/oauth-apps#sf-oauth-apps-create) (or [`createOAuthApp`](/api/reference/teams/createoauthapp)) so visitors can sign in to your Space or external app with their Spacefast account:

```bash
sf oauth-apps create \
  --name "Guestbook" \
  --redirect-uri https://my-space.space.fast/auth/callback
sf oauth-apps list
sf oauth-apps inspect <client-id>
sf oauth-apps update <client-id> --name "Guestbook Prod"
sf oauth-apps delete <client-id>
```

Apps are public by default and run an OpenID Connect authorization code flow with PKCE (`openid`, `profile`, and `email` scopes). Pass `--confidential` only for a server-side app; its client secret prints once, and you can rotate it with [`sf oauth-apps secret rotate`](/cli/reference/oauth-apps#sf-oauth-apps-secret-rotate-app). Run [`sf oauth-apps inspect`](/cli/reference/oauth-apps#sf-oauth-apps-inspect-app) to read the app's OpenID Connect endpoints (`https://api.spacefast.com/v1/auth/oauth2/authorize`, `https://api.spacefast.com/v1/auth/oauth2/token`) and redirect URIs.

Building a [SpacePress](/build) app? You do not need to register a separate OAuth app: link visitors directly to `/__spacefast/sign-in?return=/path/` (or scaffold it with `sf add auth`). See [App users and sign-in](/users).

## What a visitor sees

- **On a public Space**: the page loads with no access check.
- **With a share link**: the token is redeemed before the file is read, so the first request returns the document. The response is never stored in any cache and carries `Referrer-Policy: no-referrer` so the secret does not leak on outbound clicks.
- **On a protected Space with no proof**, a browser can go straight to [Sign in with Spacefast](#visitor-sign-in-on-private-spaces). When the Space shows its access page, it returns **403** with `Cache-Control: private, no-store`. The page offers a password field if the Space has a password.
- **Submitting a password**: the form posts to the same origin and Spacefast verifies it. On success, it sets the visitor's session cookie and redirects with **303** back to the original path. Passwords are capped at 1024 bytes.
- **With `--require-verified-email`**: a link or password adds one step where the visitor enters an email and clicks a confirmation link within 15 minutes. The proof lasts 1 hour on that credential. Public grants and machine credentials cannot require it.

A visitor session expires after 7 days without use, or 30 days after it started.

Two behaviors can look like bugs and are not. A rewrite cannot widen access, because the visitor needs access to both the URL they asked for and the path it rewrote to. And a directory listing on a protected Space leaves out entries the visitor cannot open.

## Revoke every session at once

End every active visitor session on a Space immediately without a republish using [`sf access sessions revoke`](/cli/reference/access#sf-access-sessions-revoke):

```bash
sf access sessions revoke --space my-space
```

This signs out every visitor regardless of how they entered (share link, password, private open, or signed-in account). Grants stay in place, so anyone with a valid link or password can open the Space again on their next visit. To stop a link or password from working, revoke its grant.

## Defaults for new Spaces

A team chooses how its new Spaces start. In the dashboard:

1. Open team settings and go to [**Access**](https://my.spacefast.com/?to=/:team/settings/access).
2. Use the **Space access** card's **New spaces are** row.

| Preset | New Spaces start with |
| --- | --- |
| `private` | Access for the owning team |
| `public` | Access for the owning team, plus view access for anyone on the web |

The default is `private`. The API accepts the legacy value `team` and normalizes it to `private`. Changing the default applies only to Spaces created after the change. Neither preset creates a share link on its own.

The same card holds two team-wide switches:

- **Private spaces only**: while on, no Space in the team can be public. Turning it on revokes every public grant on the team's Spaces. Any later public grant, `public` default, or `access` block in `spacefast.config.ts` or `sf.jsonc` is refused or ignored with `team_private_spaces_only`. Invites, share links, and passwords keep working. Spaces made private by this switch stay private after you turn it off.
- **Hide from search engines**: every Space in the team serves `noindex` on its live hostnames, overriding the Space's own setting. It stays on while **Private spaces only** is on.

Only team owners and admins can change these switches, and only from the dashboard. For team-wide visibility audits and bulk lock-down on Enterprise plans, see [Security and trust](/security).

## CLI, API, MCP, and SDK

### Update Space general access

Preview what would change if anyone could view the live Space. The examples below leave access unchanged. Use your own Space ID and inspect the returned effect before deciding whether to apply the change.

The CLI reads the latest revision. For MCP, call [`getSpaceShare`](/api/reference/spaces/getspaceshare) with the same `spaceId` and replace `REVISION_FROM_GET` with its `revision` string. If anyone changed the settings in the meantime, read the new state before trying again.

#### CLI

```bash
sf share set --space spc_example --level public --role viewer --dry-run
```

Reference: [CLI reference for sf share set](/cli/reference/share#sf-share-set)

#### API

```bash
url=https://api.spacefast.com/v1/spaces/spc_example/share
revision=$(curl --fail-with-body -sS "$url" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" | jq -er '.data.revision')
curl --fail-with-body -sS -X PATCH "$url" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d "$(jq -nc --arg rev "$revision" \
    '{expectedRevision:$rev,dryRun:true,general:{level:"public",role:"viewer"}}')"
```

Reference: [API reference: PATCH /v1/spaces/{spaceId}/share](/api/reference/spaces/updatespaceshare)

#### MCP

```json
{
  "name": "updateSpaceShare",
  "arguments": {
    "spaceId": "spc_example",
    "body": {
      "expectedRevision": "REVISION_FROM_GET",
      "dryRun": true,
      "general": {
        "level": "public",
        "role": "viewer"
      }
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: updateSpaceShare](/api/reference/spaces/updatespaceshare)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const path = { spaceId: "spc_example" };
const current = await client.get("/v1/spaces/{spaceId}/share", { path });
const preview = await client.patch("/v1/spaces/{spaceId}/share", {
  path,
  body: {
    expectedRevision: current.revision,
    dryRun: true,
    general: { level: "public", role: "viewer" },
  },
});
console.log(preview.data.effect);
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: PATCH /v1/spaces/{spaceId}/share](/api/reference/spaces/updatespaceshare)

### Create a Sign in with Spacefast OAuth app

#### CLI

```bash
sf oauth-apps create --name "Acme Portal" --redirect-uri https://app.example.com/callback
```

Reference: [CLI reference: sf oauth-apps create](/cli/reference/oauth-apps#sf-oauth-apps-create)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/teams/team_example/oauth-apps \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Portal","redirectUris":["https://app.example.com/callback"]}'
```

Reference: [API reference: POST /v1/teams/{teamId}/oauth-apps](/api/reference/teams/createoauthapp)

#### MCP

```json
{
  "name": "createOAuthApp",
  "arguments": {
    "teamId": "team_example",
    "body": {
      "name": "Acme Portal",
      "redirectUris": [
        "https://app.example.com/callback"
      ]
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: createOAuthApp](/api/reference/teams/createoauthapp)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const app = await client.post("/v1/teams/{teamId}/oauth-apps", {
  path: { teamId: "team_example" },
  body: {
    name: "Acme Portal",
    redirectUris: ["https://app.example.com/callback"],
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/teams/{teamId}/oauth-apps](/api/reference/teams/createoauthapp)
