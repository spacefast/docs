---
title: API authentication
description: Choose a credential for an API request.
---

The API takes one header, but a valid token can still get a 403 on some routes.

## Authorization header

```http
Authorization: Bearer <token>
```

The scheme match is case-sensitive, so `bearer` is not accepted. A `DPoP` scheme is also read, and always routes to the session and OAuth verifier.

The server decides what a token is from its prefix before any verifier runs.

| Prefix | Credential | Created by |
| --- | --- | --- |
| `sfa_` | Platform API key | [`POST /v1/api-keys`](/api/reference/account/createapikey), [`sf api-keys`](/cli/reference/api-keys#sf-api-keys), or the dashboard |
| `sfc_` | Space key for an unclaimed anonymous Space | Returned by an anonymous [`POST /v1/publish`](/api/reference/publishing/createpublish) |
| `sfm_` | Space machine credential | [Create a Share entry](/api/reference/spaces/createspaceshareentry) with `"audience": "token"` |
| signed partner JWT | Customer credential for one external principal | Your verified customer session and active partner issuer |
| no prefix | Signed-in session or OAuth access token | Dashboard sign-in, [`sf login`](/cli/reference/login#sf-login), or the OAuth token endpoint |

Partner `JWTs` have no Spacefast prefix. The API recognizes their signed `at+jwt` profile. See [Partner API](/platforms/partner-api) for issuer activation and customer scope.

## API keys

An `sfa_` key is 56 characters of `[0-9A-Za-z]` after the prefix. It is the credential for the CLI, CI, and server-to-server calls.

Create one with a scope and a permission list:

```bash curl
curl -sS -X POST https://api.spacefast.com/v1/api-keys \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
        "name": "CI publish",
        "scope": { "kind": "team", "teamId": "team_example" },
        "permissions": ["spaces:publish", "versions:promote", "teams:read"],
        "expiresAt": "2027-01-01T00:00:00.000Z"
      }'
```

```ts SDK
const created = await client.post("/v1/api-keys", {
  body: {
    name: "CI publish",
    scope: { kind: "team", teamId: "team_example" },
    permissions: ["spaces:publish", "versions:promote", "teams:read"],
    expiresAt: "2027-01-01T00:00:00.000Z",
  },
});
```

| Field | Type | What it does |
| --- | --- | --- |
| `name` | string, 1 to 255 | Label shown in listings. Optional. |
| `scope` | `{kind:"team",teamId}` or `{kind:"space",spaceId}` | What the key can reach. A `space` scope narrows to that Space, never the owning team's tree. |
| `permissions` | 1 to 64 action strings | The actions the key may take. |
| `metadata` | object | Free-form. Optional. |
| `ipAllowlist` | up to 100 strings, each ≤ 255 chars | Restrict the key to these addresses. Optional, nullable. |
| `expiresAt` | ISO 8601 | When the key stops working. Optional, nullable. Omit for no expiry. |
| `notBefore` | ISO 8601 | When the key starts working. Optional, nullable. |
| `connectorAccess` | `{ connectionIds: string[] }` or `null` | Limit the key to specific connector connections (`cxn_…`). Omit or pass `null` to allow every team connection. |

Three rules the code enforces:

- **The secret appears once.** [`POST /v1/api-keys`](/api/reference/account/createapikey) is the only response carrying `secret`. Every other API-key response (such as [`GET /v1/api-keys`](/api/reference/account/listapikeys)) carries `secretPreview` (first 8 characters, then the last 4).
- **A key can never exceed its creator.** The derived policy must be a subset of the calling credential's policy. A wider request fails with [`policy_exceeds_grantor`](/errors/policy_exceeds_grantor).
- **Secrets are immutable.** There is no rotate-in-place. Create a new key, move traffic, then revoke the old one with [`DELETE /v1/api-keys/{apiKeyId}`](/api/reference/account/revokeapikey). That returns `204` and keeps the record for audit.

[`PATCH /v1/api-keys/{apiKeyId}`](/api/reference/account/updateapikey) changes name, scope, permissions, allowlist, expiry, and `connectorAccess`. `scope` and `permissions` must be sent together or both omitted. From the CLI, manage keys with [`sf api-keys`](/cli/reference/api-keys#sf-api-keys).

In the dashboard, keys live on the team's [**Agents**](https://my.spacefast.com/?to=/:team/api-keys) page under **API keys**. The create form asks for **Name**, a **Policy preset**, and an optional **Expires**, then shows the secret once behind **Copy this key now. It won't be shown again.**

The presets and what they grant:

| Preset | Grants |
| --- | --- |
| Space publisher | Publish actions plus `teams:read`. The default. |
| CI publish | Same actions as Space publisher, labelled for pipelines. |
| Space admin | Publish, rename, delete, transfer, export, import, version delete, access, domains, webhooks read and write. |
| Domain manager | The `domains:write` actions. |
| Billing viewer | `teams:read`, `billing:read`. |
| Team admin | `*`, everything the team can do. |

API keys use the request-wide per-credential rate limit. See [Rate limits](/api/rate-limits).

## Space keys

An anonymous [`POST /v1/publish`](/api/reference/publishing/createpublish) (no credential at all) creates an unclaimed Space and returns a `claim` block holding an `sfc_` Space key. That key is also the fragment of the claim URL and the token of the Space's `/__/<key>` door.

A Space key reaches only its own Space, and only the operations an unclaimed Space must still support: read the Space, open a new version, refresh uploads, finalize, promote, list activity, mint share links, restore after a delete. Operations declaring `bearerAuth` alone refuse it.

Unclaimed Spaces expire. The default window is {{anonymous-ttlSeconds}} from creation or the latest publish that changes files, capped at {{anonymous-publishAbsoluteCapSeconds}} from creation. Reading the Space with its key moves the deadline to one hour out when less than an hour remains, up to {{anonymous-claimPageTotalExtensionSeconds}} of extension in total. That's what the claim page does. Claim it with [`POST /v1/claim`](/api/reference/publishing/claimspace) to remove the deadline, or exchange the key for an API key with [`POST /v1/claim/exchange`](/api/reference/publishing/exchangespaceclaim).

> [!WARNING]
> **Treat a Space key as a secret**
>
> It is a management capability for an unclaimed Space, not a share link. Anyone holding it can publish to that Space and claim it.

## Space machine credentials

Use an `sfm_` token to give a service access to one Space. [Create a Share entry](/api/reference/spaces/createspaceshareentry) with `POST /v1/spaces/{spaceId}/share/entries`. Set `"audience": "token"` and choose the [role and paths](/share) the service needs.

Save `data.entry.id` for later changes and store `data.token` in your secret manager. You see the token only when you create or rotate it. Keep it out of URLs.

| Destination | Request header |
| --- | --- |
| Spacefast API | `Authorization: Bearer <token>` |
| The Space itself | `X-SF-Authorization: Bearer <token>`. The Space passes `Authorization` to your app. |

[Rotate the token](/api/reference/spaces/rotatespacesharesecret) with `POST /v1/spaces/{spaceId}/share/entries/{entryId}/rotate`. Send an empty JSON object (`{}`) as the request body. The previous token stops working. To end access, [remove the entry](/api/reference/spaces/removespaceshareentry) with `DELETE /v1/spaces/{spaceId}/share/entries/{entryId}`.

To create, rotate, or remove a token, use a credential that can manage access to the Space.

## Sessions and OAuth

A signed-in browser session works as a cookie and as `Authorization: Bearer <session token>`. A session has no stored policy. It compiles one per team from the caller's live role, so an owner or admin gets everything the team can do and a member gets read, create, write, rename, publish, promote, download, build, and connector read/execute actions.

For third-party apps, Spacefast is an OAuth 2.0 authorization server.

| Endpoint | URL |
| --- | --- |
| Authorization server base | `https://api.spacefast.com/v1/auth` |
| Authorize | `https://api.spacefast.com/v1/auth/oauth2/authorize` |
| Token | `https://api.spacefast.com/v1/auth/oauth2/token` |

Authorization code is the flow for people, client credentials for machines. Register a team machine client (`profile: "machine"`) with [`createTeamOAuthClient`](/api/reference/teams/createteamoauthclient) (`POST /v1/teams/{teamId}/oauth-clients`) to exchange a client ID and secret at `/v1/auth/oauth2/token` (`grant_type=client_credentials`). The scopes:

| Scope | What it allows |
| --- | --- |
| `teams:read` | Read the teams the account belongs to. |
| `teams:create` | Create teams. |
| `teams:members.write` | Invite people to teams the account can administer. |
| `spaces:read` | Read Spaces, versions, and build status. |
| `spaces:write` | Create and update Spaces and their settings. |
| `spaces:rename` | Rename Space slugs and managed addresses. |
| `spaces:access.write` | Change who can open a Space, including making it public. |
| `spaces:delete` | Delete Spaces. |
| `versions:download` | Read files from deployment versions. |
| `publish:write` | Publish new immutable versions. |
| `spaces:publish` | Publish a version to an existing Space. |
| `domains:read` | Read Space hostnames and certificate status, plus domain registrations and DNS records when enabled. |
| `domains:write` | Manage Space hostnames, and start domain purchases and manage DNS records when enabled. |
| `billing:read` | Read team plans, subscriptions, usage, and saved payment method details. |
| `billing:purchase` | Charge the team's saved payment method for purchases, such as domains, without asking first. |
| `oauth-apps:write` | Register and manage the team's Sign in with Spacefast apps. |
| `connectors:read` | Read connected services, their tools, and what policy allows. |
| `connectors:write` | Connect and disconnect services, and set tool policy. |
| `connectors:execute` | Run tools on services the team connected, with real accounts and data. |
| `person-pages:read` | Read private pages other people shared with the account personally. |
| `poppy:browser-sign-in` | Use the Spacefast dashboard in an agent browser, limited to the other approved scopes. |
| `offline_access` | Refresh access without another interactive sign-in. |

`spaces:publish` exists only on the API resource; its actions are already covered by `publish:write`.

A token that authenticates but lacks a scope set the operation accepts fails with [`insufficient_scope`](/errors/insufficient_scope).

## Device login for CLIs and agents

A headless client starts at [`POST /v1/auth/device`](/api/reference/account/startdeviceauthorization) and shows the user the verification code. It then polls [`POST /v1/auth/device/poll`](/api/reference/account/polldeviceauthorization) until the user approves. Approval and denial run through [`POST /v1/auth/device/approve`](/api/reference/account/approvedeviceauthorization) and [`POST /v1/auth/device/deny`](/api/reference/account/denydeviceauthorization), which need a signed-in browser session. While the user has not decided yet, the poll answers `authorization_pending`. That is a `wait`, not a failure.

Check the active identity at any time with [`GET /v1/me`](/api/reference/account/getme) or [`sf login`](/cli/reference/login#sf-login). The code lifetime, poll cadence, and credential lifetime are on [Sign in and security](/authentication#log-the-cli-in).

## Which routes refuse which credential

Check these three refusals first when a request is rejected.

**Person-only operations.** An operation whose only declared scheme is the session cookie needs a human behind the request. Account email changes, adding a password, approving a device authorization, approving or denying an agent action, and listing repository installations all refuse an API key or a machine credential. The same session token still works as a bearer token, so this is about the credential kind, not the transport.

**Team-scoped reads.** A Space key reaches its own Space, not the team around it. Listing versions, listing a team's Spaces, reading API keys, and managing webhooks all declare `bearerAuth` alone and refuse it.

**Anonymous publish.** [`POST /v1/publish`](/api/reference/publishing/createpublish) is the one operation that accepts no credential at all. It creates an unclaimed Space and returns a claim block. Retrying it with an `Idempotency-Key` needs a self-supplied replay principal, because there is no credential to scope the key by. See [Idempotency](/api/idempotency#anonymous-publishing-needs-a-principal).

## Failures

| Status | Code | Meaning |
| --- | --- | --- |
| 401 | [`unauthorized`](/errors/unauthorized) | No valid credential on the request. |
| 403 | [`forbidden`](/errors/forbidden) | The credential is valid but the action is not allowed. |
| 403 | [`insufficient_scope`](/errors/insufficient_scope) | Authenticated, but the granted scopes do not include a set this operation accepts. |
| 403 | [`policy_exceeds_grantor`](/errors/policy_exceeds_grantor) | The requested key policy grants more than your own credential allows. |
| 403 | [`anonymous_expired`](/errors/anonymous_expired) | The unclaimed Space expired before it was claimed, so its Space key is dead. |

Every one arrives as a problem document. See [Errors](/api/errors).
