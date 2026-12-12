---
title: API keys and tokens
description: Create, scope, use, and rotate Spacefast API keys, and tell them apart from the other credentials the platform hands you
---

Team owners and admins can mint scoped API keys. To rotate without interrupting an integration, create a replacement, switch the integration to it, verify a request, and only then revoke the old key.

## Create an API key

Keys belong to a team, and only that team's owners and admins can mint them.

1. **Open the team's Agents page**

    Open your team's [**Agents**](https://my.spacefast.com/?to=/:team/api-keys) page. Keys live in the **API keys** section. Older addresses like `/<team>/api-keys` redirect here.

2. **Fill in the form**

    **Name** is what you will recognize it by later, for example `CLI on my laptop`. **Policy preset** bounds what the key can do. **Expires** is optional and blank means no expiry.

3. **Copy the secret**

    Press **Create credential**. The secret appears once, under "Copy this key now. It won't be shown again." It survives closing the modal, but not leaving the page. After that the list only shows a preview like `sfa_abcd...wxyz`.

From a terminal:

```bash
sf api-keys create --name "CI publish" --preset ci_deploy
sf api-keys list
sf api-keys revoke <key-id>
```

`sf api-keys create` defaults to the `space_publisher` preset and always scopes the key to your current team. It prints the secret only in human output. Under `--json` the receipt masks it, so copy it from the terminal.

## Use a key

One header, on every request:

```bash
curl https://api.spacefast.com/v1/spaces \
  -H "Authorization: Bearer sfa_xxxxxxxx"
```

An `sfa_` key is 56 characters after the prefix. Spacefast stores only a hash of it, so nobody can show you the key again.

## Presets

A preset is a named bundle of permissions. Pick the narrowest one that does the job.

| Preset | Label in the dashboard | What it can do |
|---|---|---|
| `space_publisher` | Space publisher | Publish updates and roll back spaces |
| `ci_deploy` | CI publish | Publish versions from CI pipelines |
| `space_admin` | Space admin | Manage spaces, domains, and webhooks |
| `domain_manager` | Domain manager | Manage domains, DNS, and SSL bindings |
| `billing_viewer` | Billing viewer | Read team and billing information, nothing else |
| `team_admin` | Team admin | Everything this team can do |

`space_publisher` and `ci_deploy` carry the same publish permissions. `space_admin` is the default when a request names no preset. Unlike `team_admin`, it can't create keys, manage members, or change billing.

## How permissions compile

A credential authorizes through a policy of allow and deny statements over two things: **actions** (`spaces:publish`, `domains:write`, `versions:promote`, and so on) and **resources** (a team's subtree, or one Space). An explicit deny always wins, an explicit allow permits, and anything not mentioned is denied.

Your own browser session has no stored policy. Spacefast compiles one per team from your live role:

| Role | Compiles to |
|---|---|
| `owner` | Every action (`*`) |
| `admin` | Every action (`*`) |
| `member` | A fixed list: read, create, update, rename, and publish spaces; read, promote, and download versions; read, attach, and verify domains; read, trigger, and create builds; read and run team connectors (`connectors:read`, `connectors:execute`); read the team; read billing |

Two rules follow from that:

- **A key can never grant more than you have.** Minting a key whose policy exceeds your own is refused with `policy_exceeds_grantor`. A member cannot mint a key at all, because minting credentials is not on the member list.
- **A key's ceiling is fixed when it's created.** A key that follows your team membership also tracks it: leaving a team ends the key's access to that team, and a role change there takes effect right away, while its access to your other teams continues. Redefining a preset later never widens or narrows an existing key.

Keys created through the API can also be scoped to a single Space instead of the whole team, which narrows the policy to exactly that Space.

## Limit connector access

By default, a key with connector scopes (such as `team_admin`) can reach every team connection. Narrow it to specific connections when an integration should only touch one account:

```bash
sf api-keys create --name linear-bot --preset team_admin --connection cxn_abc123
sf api-keys update key_0123456789abcdef --connection cxn_abc123 --connection cxn_def456
sf api-keys update key_0123456789abcdef --all-connections
```

Over the API, pass `connectorAccess: { connectionIds: ["cxn_abc123"] }` on `POST /v1/api-keys` or `PATCH /v1/api-keys/{apiKeyId}`, or `connectorAccess: null` to remove the limit. For OAuth apps and CLI logins, choose specific connections under **Choose Connections** on the consent screen, or edit them later on [**Connected apps**](https://my.spacefast.com/account/connected-apps). See [Connectors](/connectors).

## What an agent grant cannot do

Some actions are reserved for a signed-in person, at every permission level. No API key, agent grant, or OAuth token can do them:

- Cancel or resend an invitation
- Change a member's role
- Remove a member
- Accept a team invitation

A credential that tries gets a `403` with `authorization_level_not_allowed`. Do those in the dashboard. Creating an invitation is the exception: a credential with the `teams:members.write` scope, such as Agent access, can invite people with [`createTeamInvitation`](/api/reference/teams/createteaminvitation). Once you accept an invitation in the dashboard, the device credentials you already approved pick the new team up on their own. More detail in [what agents are allowed to do](/agents/permissions).

## Rotate a key

A secret is immutable, so rotation means a new key. On the team's [**Agents**](https://my.spacefast.com/?to=/:team/api-keys) page, **Replace key…** mints a fresh key with the same policy. It then offers to revoke the old one once your integrations have moved over.

Revoking is immediate. Anything using that key fails on its next request. The row stays in the list marked revoked, so the audit trail survives.

## Deploy tokens

For a CI pipeline or script that only needs one Space, mint a Space-scoped **deploy token** (`sfm_`) instead of a team-wide `sfa_` API key. Deploy tokens are Share entries (`audience: "token"`) managed through [`sf deploy-tokens`](/cli/reference/deploy-tokens#sf-deploy-tokens) and `/v1/spaces/{spaceId}/share/entries`:

```bash
# Preview-only deploy token (default)
sf deploy-tokens create --name ci-preview --show-secret

# Preview + live deploy token with 90-day expiry
sf deploy-tokens create --name ci-release --live --expires 90d --show-secret

# Read-only machine token limited to /docs/**
sf deploy-tokens create --name docs-feed --view-only --path '/docs/**' --show-secret
```

Pass the returned `sfm_` token in `SPACEFAST_TOKEN` or `Authorization: Bearer sfm_...`. Manage tokens without recreating them using [`sf deploy-tokens list`](/cli/reference/deploy-tokens#sf-deploy-tokens-list-space), [`sf deploy-tokens update`](/cli/reference/deploy-tokens#sf-deploy-tokens-update-id), [`sf deploy-tokens rotate`](/cli/reference/deploy-tokens#sf-deploy-tokens-rotate-id), and [`sf deploy-tokens revoke`](/cli/reference/deploy-tokens#sf-deploy-tokens-revoke-id). See [Publish from CI](/ci) for GitHub Actions and GitLab CI examples.

## Machine OAuth clients (`client_credentials`)

For server-to-server automation that authenticates with OAuth 2.0 `client_credentials` instead of static `sfa_` API keys, register a team OAuth client with `profile: "machine"` via [`createTeamOAuthClient`](/api/reference/teams/createteamoauthclient) (`POST /v1/teams/{teamId}/oauth-clients`).

- List clients with [`listTeamOAuthClients`](/api/reference/teams/listteamoauthclients) (`?profile=machine` or `connect_app`), inspect with [`getTeamOAuthClient`](/api/reference/teams/getteamoauthclient), update with [`updateTeamOAuthClient`](/api/reference/teams/updateteamoauthclient), rotate secrets with [`rotateTeamOAuthClientSecret`](/api/reference/teams/rotateteamoauthclientsecret), and delete with [`deleteTeamOAuthClient`](/api/reference/teams/deleteteamoauthclient).
- Exchange the client ID and secret at `POST https://api.spacefast.com/v1/auth/oauth2/token` (`grant_type=client_credentials`) for a short-lived OAuth access token.
- Machine OAuth clients cannot hold Enterprise `activity:read` or perform person-only actions (billing, member removals, or approval decisions). For Sign in with Spacefast user apps (`connect_app`), see [Sign in with Spacefast](/share#offer-sign-in-with-spacefast-in-your-app).

## Every credential, by prefix

Spacefast puts a prefix on each credential so you always know what you are holding.

| Prefix | What it is | Where you get it |
|---|---|---|
| `sfa_` | API key. The credential for the CLI, CI, and server-to-server calls | The team's [**Agents**](https://my.spacefast.com/?to=/:team/api-keys) page, `sf api-keys create`, or `sf login` |
| `sfm_` | Space machine or deploy token. Publishes one Space (preview-only or live) or reads a private Space's pages | [`sf deploy-tokens create`](/cli/reference/deploy-tokens#sf-deploy-tokens-create) or [`sf share token create`](/cli/reference/share#sf-share-token-create), shown once, rotatable |
| `sfc_` | Space key. Proves you published an anonymous Space, keeps updating it, and claims it later | The publish receipt, and the fragment of the claim URL |
| `sfl_` | Share link token. Rides in the `?__=` query of a share URL | `sf share link create`, or the dashboard access panel |
| `sfp_` | Git push credential, embedded in the push remote URL | The dashboard, inside the `git remote add` line it gives you |
| `sfresume_` | Continuation token. An agent holds it while a call waits on your decision | Handed to the agent automatically, nothing to store |

Lifetimes differ by kind:

| Credential | Lifetime |
|---|---|
| API key from the dashboard or `sf api-keys create` | The **Expires** date you set, otherwise no expiry |
| Deploy token from `sf deploy-tokens create` | The `--expires` duration or date you set, otherwise no expiry |
| API key from `sf login` | 30 days, or 7 days without use |
| Space key for an unclaimed Space | Matches that Space's unclaimed window. If you claim with **Claim & keep access**, it keeps working for another 7 days |
| Continuation token | 30 minutes at most |

Share links, passwords, and machine credentials are the Space access model. They are covered in [Spacefast Share](/share).

> [!WARNING]
> **Treat every one of these as a password**
>
> They go in a secret manager or an environment variable, never in a repository, a screenshot, or a chat message. A key pasted anywhere public should be revoked, not rotated later.

## CLI, API, MCP, and SDK

### Create a scoped API key

#### CLI

```bash
sf api-keys create --name "CI publish" --preset ci_deploy
```

Reference: [CLI reference: sf api-keys create](/cli/reference/api-keys#sf-api-keys-create)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/api-keys \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"CI publish","scope":{"kind":"team","teamId":"team_example"},"permissions":["spaces:read","spaces:publish"]}'
```

Reference: [API reference: POST /v1/api-keys](/api/reference/account/createapikey)

#### MCP

```json
{
  "tool": "createApiKey",
  "arguments": {
    "body": {
      "name": "CI publish",
      "scope": {
        "kind": "team",
        "teamId": "team_example"
      },
      "permissions": [
        "spaces:read",
        "spaces:publish"
      ]
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: createApiKey](/api/reference/account/createapikey)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const key = await client.post("/v1/api-keys", {
  body: {
    name: "CI publish",
    scope: { kind: "team", teamId: "team_example" },
    permissions: ["spaces:read", "spaces:publish"],
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/api-keys](/api/reference/account/createapikey)
