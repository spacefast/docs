---
title: Identity connections
description: Manage an existing OIDC or signer connection and give people access to Spaces
sidebar:
  order: 5
  label: Identity providers
---

An identity connection lets visitors prove who they are with a sign-in system you already run. The connection admits no one by itself. A Space admits a person only through a grant that names the connection and that person's subject.

| Type | `type` | Use it when | You provide |
| --- | --- | --- | --- |
| **OpenID Connect** | `oidc` | Your company signs people in through an OIDC provider | Issuer, client ID, and client secret |
| **White-label signer** | `signer` | You run your own portal and sign each visitor's identity yourself | Issuer, sign-in URL, and Ed25519 public keys |

Teams can no longer add identity connections. Owners and admins can update and revoke existing connections. A connection that team members use to sign in to Spacefast can be changed or revoked only by a team owner, in the dashboard. Every team member can list them. An OAuth token needs the `teams:create` scope to change a connection and `teams:read` to list them.

## Register Spacefast with your OIDC provider

To use `oidc`, register Spacefast in your provider first as a web app with a client secret. Use these values:

| Setting | Value |
| --- | --- |
| Redirect URI | `https://api.spacefast.com/identity/callback` |
| Grant type | Authorization code. Spacefast also sends a PKCE `S256` challenge and a nonce |
| Client authentication | HTTP Basic (`client_secret_basic`) |
| Scopes | `openid email profile` |
| ID token algorithms | `RS256`, `PS256`, `ES256`, or `EdDSA` |

Spacefast reads `<issuer>/.well-known/openid-configuration` over HTTPS. The `issuer` value in that document must match the issuer you enter. If your tenant sets `presentation.accessHandoffOrigin`, the redirect URI is `/identity/callback` on that origin instead. See [Partner API configuration](/platforms/partner-api/configuration).

## Find a connection

Open [**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access), run [`sf share identity list`](/cli/reference/share#sf-share-identity-list), or call [`listTeamIdentityConnections`](/api/reference/teams/listteamidentityconnections). The list includes revoked connections for your records. Choose an active connection and copy its ID, which starts with `acn_`.

## Admit people to a Space

The connection proves identity. A grant on the Space decides what that identity can open.

To add a grant in the dashboard:

1. Open the Space's [**Share**](https://my.spacefast.com/?to=/:team/:space/share) page.
2. Open **Advanced**, then find **SSO and Identity**. If the team has no connection, the card shows **No SSO Provider**.
3. Pick the **Connection**.
4. Fill in **Subject**, **Name**, **Paths**, and an optional **Expires**.
5. Choose **What this identity can do**.
6. Press **Add Identity Grant**.

From a terminal, run `sf share identity grant`:

```bash
sf share identity grant --connection acn_xxxxxxxx --subject alex@example.com --name "Alex (Acme SSO)" --path '/docs/**' --space my-space
```

Over HTTP, call [`createSpaceShareEntry`](/api/reference/spaces/createspaceshareentry) (`POST /v1/spaces/{spaceId}/share/entries`) with `audience: "identity"`:

```json
{
  "audience": "identity",
  "connectionId": "acn_xxxxxxxx",
  "subject": "alex@example.com",
  "name": "Alex (Acme SSO)",
  "role": "viewer",
  "paths": ["/docs/**"],
  "target": { "kind": "live" }
}
```

- **The subject must equal the `sub` claim.** Spacefast compares it exactly. It holds up to 255 characters.
- **A name is required.** Spacefast stores the subject as a hash, so the grant list cannot show it.
- **The connection must belong to the Space's team.** The Space must be claimed.
- **Verified email follows the provider.** A grant that requires a verified email admits an OIDC visitor only when the ID token has `email_verified: true`. A signer proof never counts as a verified email.

Roles, paths, and targets work as they do for every other grant. See [Spacefast Share](/share).

A visitor who cannot open a page sees the Space's access page. It shows **Continue with** and the connection name for each connection that an active grant on that Space trusts. A connection with no grant on the Space does not appear there.

## Build a signer

A signer connection lets your portal prove a visitor's identity with an Ed25519 key registered on the connection. The proof's subject must match the subject on a Space grant. A signer proof lives at most 30 minutes, and never longer than the connection's session lifetime.

The proof-exchange protocol is not part of the public API reference. Contact [support@spacefast.com](mailto:support@spacefast.com) for the current integration steps.

## Update a connection

In **SSO Providers** on [**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access), press **Update** on the connection's row.

| Type | Fields | Button |
| --- | --- | --- |
| OpenID Connect | **Client ID**, **Replacement client secret**, **Session lifetime in minutes** | **Update Connection** |
| White-label signer | **Replacement Ed25519 key set**, **Session lifetime in minutes** | **Rotate Key Set** |

Leave **Replacement client secret** blank to keep the current secret. To rename a connection or change a signer's sign-in URL, use the API or the CLI.

[`updateTeamIdentityConnection`](/api/reference/teams/updateteamidentityconnection) accepts `name`, `clientId`, `clientSecret`, `authorizeUrl`, `publicKeys`, and `sessionTtlSeconds`. It accepts `sessionTtlSeconds` from 60 to 86,400. For a signer, Spacefast lowers any value above 1,800 to 1,800. `publicKeys` replaces the whole key set. The `type` and `issuer` cannot change.

Grants that use the connection survive rotation. Changing the client ID, client secret, key set, or session lifetime ends sessions admitted through the connection, so those visitors sign in again. Renaming a connection does not end sessions.

To keep both signing keys valid during a transition:

1. Send a key set that holds the old key and the new key.
2. Sign new proofs with the new key.
3. Send a key set that holds only the new key.

## Revoke a connection

In **SSO Providers** on [**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access), press **Revoke** on the connection's row, then **Revoke Connection** in the dialog. Over HTTP, send [`revokeTeamIdentityConnection`](/api/reference/teams/revoketeamidentityconnection). It answers `204`. From a terminal, run `sf share identity revoke`.

Revoking removes the grants too. Spacefast revokes every grant on the team's Spaces that trusts the connection's issuer, then the connection itself. If team members sign in to Spacefast through the connection, revoking it also turns member sign-in off.

A revoked connection stays in [`listTeamIdentityConnections`](/api/reference/teams/listteamidentityconnections) with `revokedAt` set. You cannot reactivate it or add a replacement.

## Errors

| Code | Status | Meaning |
| --- | --- | --- |
| `identity_connection_invalid_issuer` | 422 | The issuer is not an absolute HTTPS URL, or it holds user info or a fragment |
| `identity_connection_invalid_authorize_url` | 422 | The sign-in URL is not an absolute HTTPS URL, or it holds user info or a fragment |
| `identity_connection_duplicate_kid` | 422 | Two signer keys share a `kid` |
| `identity_connection_type_mismatch` | 422 | An update sent signer fields to an OIDC connection, or OIDC fields to a signer |
| `validation_error` | 422 | The body failed the schema, or an `external` grant has no `name` |
| `not_found` | 404 | The connection does not exist, belongs to another team, or is revoked |
| `forbidden` | 403 | Your role cannot change connections, or a signer proof was rejected |
| `team_owner_required` | 403 | Team members sign in to Spacefast through this connection, so only an owner can change it, in the dashboard |
| `identity_connection_create_retired` | 422 | Teams can no longer add identity connections |

OIDC sign-in failures show to the visitor during the round trip:

| Code | Status | Meaning |
| --- | --- | --- |
| `oidc_discovery_failed` | 503 or 422 | The discovery document did not load, or it is not valid |
| `oidc_discovery_issuer_mismatch` | 422 | The discovery document names a different issuer |
| `oidc_token_exchange_rejected` | 422 | The provider refused the authorization code or the client credentials |
| `oidc_issuer_mismatch` | 422 | The ID token `iss` does not match the connection |
| `oidc_audience_mismatch` | 422 | The ID token `aud` does not include the client ID |
| `oidc_state_expired` | 422 | The sign-in took longer than 10 minutes. Start again |

## CLI, API, MCP, and SDK

### List the team's identity connections

#### CLI

```bash
sf share identity list --team acme
```

Reference: [CLI reference: sf share identity list](/cli/reference/share#sf-share-identity-list)

#### API

```bash
curl -sS https://api.spacefast.com/v1/teams/team_example/identity-connections \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/teams/{teamId}/identity-connections](/api/reference/teams/listteamidentityconnections)

#### MCP

```json
{
  "tool": "listTeamIdentityConnections",
  "arguments": {
    "teamId": "team_example"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: listTeamIdentityConnections](/api/reference/teams/listteamidentityconnections)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const connections = await client.get("/v1/teams/{teamId}/identity-connections", {
  path: { teamId: "team_example" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/teams/{teamId}/identity-connections](/api/reference/teams/listteamidentityconnections)
