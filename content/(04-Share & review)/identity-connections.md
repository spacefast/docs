---
title: Identity connections
description: Manage an existing OIDC or signer connection and give people access to Spaces
sidebar:
  order: 5
  label: Identity providers
---

Teams can no longer add identity connections. You can still update or revoke an existing one. To let people open a private Space with their Spacefast accounts, [invite them](/share#invite-people). To require company sign-in for your team, configure [member SSO](/member-sign-in) separately.

## How Spacefast verifies an identity

| Connection | What it does | What to check |
| --- | --- | --- |
| OpenID Connect (`oidc`) | Verifies OAuth identity assertion grants (ID-JAG) for clients accessing [Spacefast MCP](/agents/mcp-server) | The provider publishes its discovery document and signing keys over HTTPS |
| White-label signer (`signer`) | Lets an existing portal exchange a signed proof for visitor access to a Space | The portal signs with a registered Ed25519 key and the Space has a matching grant |

Spacefast reads `<issuer>/.well-known/openid-configuration` when it verifies an OIDC assertion. Saving an update doesn't test discovery. If verification fails, check that the document's `issuer` matches the connection and that `jwks_uri` points to the provider's public keys. Spacefast accepts `RS256`, `PS256`, `ES256`, `EdDSA`, and `Ed25519` signatures.

<a id="register-spacefast-with-your-oidc-provider"></a>

## Find a connection

[**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access) shows **SSO Providers** when the team has active connections. [`sf share identity list`](/cli/reference/share#sf-share-identity-list) and [`listTeamIdentityConnections`](/api/reference/teams/listteamidentityconnections) also show revoked connections. Choose one with `revokedAt: null` and copy its `acn_` ID.

Every team member can list connections. Owners and admins can update or revoke them. An OAuth token needs `teams:read` to list connections and `teams:create` to change one.

## Admit people to a Space

For an existing signer, [grant a subject access with the CLI](/sso#grant-an-identity-access) or call [`createSpaceShareEntry`](/api/reference/spaces/createspaceshareentry) with `audience: "identity"`. This example gives one portal user access to `/docs` and its subpages on the live Space.

```json
{
  "audience": "identity",
  "connectionId": "acn_example",
  "subject": "person-42",
  "name": "Alex (customer portal)",
  "role": "viewer",
  "paths": ["/docs"],
  "target": { "kind": "live" }
}
```

- **Match the subject exactly.** Use the proof's `sub` claim, up to 255 characters. Give the grant a name so you can identify it later. Spacefast stores a hash of the subject.
- **Check the Space.** It must be claimed and the connection must be available to its team.
- **Check email requirements.** A signer proof can't satisfy a verified email requirement.

Roles, paths, and targets work as they do for other grants. See [Spacefast Share](/share).

## Build a signer

Your portal signs a proof with a registered Ed25519 key. Include the [issuer, subject, and audience](/sso#white-label-signers), plus the issue and expiry times (`iat` and `exp`). Keep the lifetime within the connection's session limit and no longer than 30 minutes.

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

To keep both signing keys valid during a transition, rotate them in stages.

1. Send a key set that holds the old key and the new key.
2. Sign new proofs with the new key.
3. Send a key set that holds only the new key.

## Revoke a connection

In **SSO Providers** on [**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access), press **Revoke** on the connection's row, then **Revoke Connection** in the dialog. Over HTTP, send [`revokeTeamIdentityConnection`](/api/reference/teams/revoketeamidentityconnection). It answers `204`. From a terminal, run `sf share identity revoke`.

Spacefast revokes every grant on the team's Spaces that trusts the connection's issuer, then the connection itself. Visitors who relied on those grants lose access.

A revoked connection stays in [`listTeamIdentityConnections`](/api/reference/teams/listteamidentityconnections) with `revokedAt` set. You cannot reactivate it or add a replacement.

## Errors

| Code | Status | Meaning |
| --- | --- | --- |
| `identity_connection_invalid_issuer` | 422 | The issuer is not an absolute HTTPS URL, or it holds user info or a fragment |
| `identity_connection_invalid_authorize_url` | 422 | The sign-in URL is not an absolute HTTPS URL, or it holds user info or a fragment |
| `identity_connection_duplicate_kid` | 422 | Two signer keys share a `kid` |
| `identity_connection_type_mismatch` | 422 | An update sent signer fields to an OIDC connection, or OIDC fields to a signer |
| `validation_error` | 422 | A field failed validation. Check the error pointer for the field to correct |
| `not_found` | 404 | The connection does not exist, belongs to another team, or is revoked |
| `forbidden` | 403 | Your role cannot change connections, or a signer proof was rejected |
| `identity_connection_create_retired` | 422 | Teams can no longer add identity connections |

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
  "name": "listTeamIdentityConnections",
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
