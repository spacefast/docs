---
title: SSO and external identity
description: Choose how visitors sign in and grant access through an existing portal.
sidebar:
  order: 6
  label: Single sign-on
---

For a private Space, [invite people](/share#invite-people) or give your team access. Visitors sign in with Spacefast. If your company requires [member SSO](/member-sign-in), teammates use that sign-in when they access Spacefast.

If your team already has a **signer** connection, visitors can use your customer portal instead. The portal proves who they are. A grant on the Space decides which pages they can open. A connection alone gives nobody access.

<a id="register-spacefast-at-your-provider"></a>

## Find an existing identity provider

Open [**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access) or run [`sf share identity list`](/cli/reference/share#sf-share-identity-list). Find an active `signer` connection and copy its `acn_` ID. Teams can [manage existing connections](/identity-connections) but can no longer add one.

An OpenID Connect (`oidc`) connection lets Spacefast verify [identity assertions](/identity-connections#how-spacefast-verifies-an-identity) for OAuth clients. It doesn't add a sign-in button to a Space.

## Grant an identity access

Use the exact `sub` claim in your portal's proof. An email address works only if your portal uses it as `sub`. Each grant covers one subject. Give it a recognizable name because Spacefast stores a hash of the subject.

This [identity grant](/cli/reference/share#sf-share-identity-grant) lets Alex view the live `/docs` section for 90 days. Replace the Space, connection ID, and subject with your own.

```bash
sf share identity grant --space example \
  --connection acn_example \
  --subject person-42 \
  --name "Alex (customer portal)" \
  --role viewer --path '/docs/**' --expires 90d
```

Use `--except` to exclude a path. The default target is `live`. To cover previews, choose `--target all-versions`, `--target version:<id>`, or `--target branch:<name>`. A `commenter` grant on `live` requires [Comments](/comments) set to **Everywhere**.

Check the grant with [`sf share list`](/cli/reference/share#sf-share-list-space). To take access away from one person, [revoke their grant](/cli/reference/share#sf-share-revoke-grant) and leave the connection in place.

## What a visitor sees

Visitors who open a private Space directly can [sign in with Spacefast](/share#visitor-sign-in-on-private-spaces). If the Space also has a password, the visitor can use it or choose **Sign in or request access**.

Visitors who use your portal sign in there. When the portal exchanges a proof, Spacefast checks the subject, path, and target against the grant. If you see “This identity does not have access to that page,” check the exact subject and whether the visitor opened a preview with a live-only grant. Each successful admission counts toward `--max-uses` if you set it.

## Rotate secrets and keys

**Update** on a connection replaces the client ID or secret, the signer key set, or the session lifetime in place. External grants survive the rotation. Every session admitted through the connection ends, and those visitors sign in again on their next request. Renaming a connection or changing its `--authorize-url` does not end sessions.

For a signer, list every key that should stay valid in the replacement key set. To rotate without downtime, add the new key alongside the old one, switch your portal to the new key, then update again with only the new key.

Use [`sf share identity update`](/cli/reference/share#sf-share-identity-update-connection) for an OIDC client secret or a signer key set.

```bash
sf share identity update acn_oidc --client-secret "$NEW_SECRET"
sf share identity update acn_signer --key "k2:$OLD_PUBLIC_KEY" --key "k3:$NEW_PUBLIC_KEY"
```

## Revoke a connection

Revoking a connection ends every grant and session that uses its issuer across the team's Spaces. You can't reactivate or replace the connection. For a key change, [rotate the keys](#rotate-secrets-and-keys) instead.

Use [`sf share identity revoke`](/cli/reference/share#sf-share-identity-revoke-connection) only when you're ready to disconnect the provider for the whole team.

```bash
sf share identity revoke acn_example
```

## White-label signers

Your portal signs a short-lived proof using an Ed25519 key registered on the connection. Set `iss` to the connection's issuer, `sub` to the granted subject, and `aud` to the requested hostname. A proof expires within the connection's session lifetime, with a maximum of 30 minutes. See [signer requirements](/identity-connections#build-a-signer).

## Team member SSO

Enterprise teams can require company sign-in for Spacefast itself. [Check who can still sign in before requiring SSO](/member-sign-in).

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
