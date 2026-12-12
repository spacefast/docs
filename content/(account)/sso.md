---
title: SSO and external identity
description: Let people sign in to a private Space with an OpenID Connect provider or a signer you run, then grant each identity the paths it may open
---

A private Space can admit people who sign in somewhere else: your company's OpenID Connect provider, or a portal you run that signs its own identity proofs. The provider proves who someone is. A grant on the Space decides what that identity may open.

Two things have to exist for an SSO sign-in to work:

1. An **identity connection** on the team. It names the issuer and holds the client secret or signing keys.
2. An **external grant** on the Space. It names one subject from that connection, a role, and the paths it covers.

A connection admits nobody by itself. Until a Space has an external grant for its issuer, visitors never see the SSO button.

## Find an existing identity provider

Teams can no longer add identity connections. You can still [manage an existing connection](/identity-connections) and grant its users access to a Space.

Open [**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access) or run [`sf share identity list`](/cli/reference/share#sf-share-identity-list). Use the connection ID for the grant.

### Register Spacefast at your provider

When you create the application at your OpenID Connect provider, register this redirect URI:

```text
https://api.spacefast.com/identity/callback
```

Spacefast uses the authorization code flow with PKCE and asks for the `openid email profile` scopes. The provider's discovery document at `/.well-known/openid-configuration` has to be reachable over HTTPS, and its `issuer` has to match the one you entered. Spacefast accepts ID tokens signed with `RS256`, `PS256`, `ES256`, or `EdDSA`.

Spacefast does not check the provider when you save the connection. A wrong issuer or client secret shows up the first time someone signs in, as an error on the callback.

## Grant an identity access

1. Open the Space and go to [**Share**](https://my.spacefast.com/?to=/:team/:space/share).
2. Expand **Advanced** and find **SSO and identity**.
3. Pick the **Connection**.
4. Enter the **Subject**.
5. Give the grant a **Name**.
6. Choose paths, a role, and an optional expiry.
7. Select **Add identity grant** to save it.

The subject is the `sub` claim your provider puts in its ID token, matched exactly. It is not an email address unless your provider uses email as `sub`, and there is no wildcard or domain matching. One grant admits one subject. Name the grant after the person or role it stands for, because the stored subject is opaque in every listing.

From the CLI, `--connection` takes the connection ID shown by `sf share identity list` (see [`sf share identity grant`](/cli/reference/share#sf-share-identity-grant)):

```bash
sf share identity grant --space my-space \
  --connection acn_xxxxxxxx \
  --subject 00u1a2b3c4d5e6f7g8h9 \
  --name "Alex (company sign-in)" \
  --role viewer --path '/docs/**' --expires 90d
```

An external grant can hold any role, from `viewer` to `manager`, and any target: `live`, `all-versions`, `version:<id>`, or `branch:<name>`. Use `--except` on the CLI to exclude paths from the grant. The dashboard form always writes `live` and takes no exclusions; use the CLI or the API for those. A `commenter` role on `live` needs the Space's [Comments](/comments) set to **Everywhere**; otherwise target a version.

The grant appears in [`sf share list`](/cli/reference/share#sf-share-list-space). To change its paths or role, revoke it and create a new one. Revoking takes effect on the next request.

## What a visitor sees

On the Space's access page, each connection the Space has a grant for shows as a **Continue with `<name>`** button, next to **Continue with Spacefast** and any password form. The visitor signs in at the provider and comes back to the page they asked for.

After sign-in, Spacefast checks the grant against the path the visitor asked for. An identity with no matching grant is refused with "This identity does not have access to that page." Fix that by adding a grant for its subject, or by widening the paths of the one it has.

An admitted visitor holds the same session as any other: it expires after 7 days idle or 30 days absolute, and [`sf access sessions revoke`](/cli/reference/access#sf-access-sessions-revoke) ends it. Each sign-in counts as one use against a grant's `--max-uses`.

## Rotate secrets and keys

**Update** on a connection replaces the client ID or secret, the signer key set, or the session lifetime in place. External grants survive the rotation. Every session admitted through the connection ends, and those visitors sign in again on their next request. Renaming a connection or changing its `--authorize-url` does not end sessions.

For a signer, the replacement key set is complete: list every key that should stay valid. To rotate without downtime, add the new key alongside the old one, switch your portal to the new key, then update again with only the new key.

Rotate secrets or keys with [`sf share identity update`](/cli/reference/share#sf-share-identity-update-connection):

```bash
sf share identity update acn_xxxxxxxx --client-secret "$NEW_SECRET"
sf share identity update acn_xxxxxxxx --key k2:AAAA...43chars --key k3:BBBB...43chars
```

## Revoke a connection

**Revoke** on a connection ends it, every external grant on the team's Spaces that names its issuer, and every session those grants admitted. The SSO button disappears from each Space's access page.

Revoke a connection from the CLI with [`sf share identity revoke`](/cli/reference/share#sf-share-identity-revoke-connection):

```bash
sf share identity revoke acn_xxxxxxxx
```

To take access away from one person instead, revoke their grant on the Space and leave the connection alone.

## White-label signers

A signer connection is for a portal you already run and whose users you want to admit without an OpenID Connect provider. Your portal signs a short-lived proof with an Ed25519 key you registered on the connection, and Spacefast exchanges that proof for a Space session.

Spacefast sends the visitor to your **Sign-in URL** with `spaceId`, `host`, `return`, and `browserState` as query parameters. Your portal proves the visitor and mints a proof with `iss` set to the connection's issuer, `sub` set to the granted subject, and `aud` set to `host`. Your portal then returns the visitor to the Space. Proofs live at most 30 minutes.

The exchange steps between your portal and Spacefast are not yet part of the public API reference. If you are building a signer integration, write to [support@spacefast.com](mailto:support@spacefast.com) for the current protocol.

## Team member SSO

External identity connections above control visitor access to individual Spaces. Enterprise plans also support member sign-in through your company's SSO provider for signing in to Spacefast itself. See [Teams](/teams) and [Authentication](/authentication).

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
