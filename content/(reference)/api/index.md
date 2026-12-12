---
title: API overview
description: Base URL, response envelopes, content types, and a curl walkthrough from credential to published version
---

Use the Spacefast API to publish files, inspect Spaces, and manage resources within your credential's permissions. Publishing can return an operation handle that requires polling before the final state is known.

[Compare a request across the CLI, API, MCP, and SDK](/reference#follow-one-operation-across-interfaces). For a tool call, look up the operation's `operationId` in the [MCP tool reference](/agents/mcp-tools). Check [`tools/list`](/agents/mcp-server#call-a-tool) on your connection for the exact inputs and availability.

## Base URL and versioning

All Spacefast API requests go to one origin:

```text
https://api.spacefast.com
```

Every operation lives under `/v1`. The OpenAPI document that generates [the API reference](/api/reference) is served at `https://api.spacefast.com/openapi.json`. Its `info.version` identifies the contract snapshot, not the URL version or your installed CLI version. Read the live spec for the current value, and see [Versioning and deprecations](/api/versioning) for deprecation headers and sunset policy.

`HEAD` works for every `GET`.

## Authentication

Send one `Authorization` header for API keys, Space keys, Space machine credentials, sessions, OAuth access tokens, and partner customer `JWTs`. For the curl example, set `SPACEFAST_API_KEY` in your shell to a key that can read your account.

```bash curl
curl --fail-with-body -sS https://api.spacefast.com/v1/me \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

```ts SDK
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "your_api_key",
});

const me = await client.get("/v1/me");
```

Read [API authentication](/api/authentication) for credential prefixes, where each credential is created, and which routes refuse which credential.

## Response envelopes

Success responses are JSON objects with a `data` member. Three shapes cover the whole API:

| Shape | When | Example operation |
| --- | --- | --- |
| `{ data }` | One resource, or a mutation with no background work | `GET /v1/spaces/{spaceId}` |
| `{ data, pagination }` | A cursor-paginated list | `GET /v1/spaces/{spaceId}/versions` |
| `{ data, operation }` | A mutation that can outlive the request | `POST /v1/spaces/{spaceId}/versions/{versionId}/promote` |

`operation` is `null` when the work finishes inside the request. See [Operations](/api/long-running-operations).

Every JSON body also carries a `$schema` member naming its JSON Schema, and a `Link: <...>; rel="describedby"` header pointing at the same document. A strict client-side validator that rejects unknown properties will trip on `$schema`, so allow it.

Creations answer `201`. Deletes answer `204` with no body. Failures are RFC 9457 problem documents with `Content-Type: application/problem+json`, described in [Errors](/api/errors).

## Content types

Send `application/json` on every request body. `POST /v1/publish` is the exception: it also accepts `multipart/form-data`, a raw `text/html` or `application/octet-stream` single file, and zip, tar, or gzip project archives.

Every response carries `X-Request-Id`. It matches `requestId` in problem documents and is the identifier to quote when reporting an issue.

## Publish with curl

Use a shell with `curl`, `jq`, and `uuidgen`. Start in a directory containing the `index.html` you want to publish. Set `SPACEFAST_API_KEY` to an [API key](/api/authentication) that can create and publish Spaces on your team. Run the steps in the same shell.

1. **Choose your team**

    Define a helper for authenticated requests and list the teams your key can access:

    ```bash
    api=https://api.spacefast.com
    request() {
      curl --fail-with-body -sS -H "Authorization: Bearer $SPACEFAST_API_KEY" "$@"
    }
    request "$api/v1/me" | jq -r '.data.teams[] | [.id, .name] | @tsv'
    ```

2. **Create a private Space**

    Run this block and paste the ID of your chosen team when prompted. Spacefast assigns a slug and returns the new Space ID:

    ```bash
    printf 'Team ID: '
    read -r team_id
    space_body=$(jq -nc --arg team "$team_id" \
      '{teamId: $team, access: "private", capabilities: ["optional_access"]}')
    space_id=$(request "$api/v1/spaces" -H 'Content-Type: application/json' \
      -d "$space_body" | jq -er '.data.space.id')
    ```

3. **Upload index.html**

    Send the Space ID in the JSON `payload` part and the file in its own part. Generate an idempotency key once, before the upload:

    ```bash
    publish_key=$(uuidgen)
    payload=$(jq -nc --arg space "$space_id" '{spaceId: $space}')
    ```

    Then run the upload. Re-run only this block on retry so the same `Idempotency-Key` is reused:

    ```bash
    if receipt=$(request "$api/v1/publish?async=1" -H "Idempotency-Key: $publish_key" \
      --form-string "payload=$payload" -F 'index.html=@index.html'); then
      printf '%s\n' "$receipt" | jq '.data | {version: .version.id, next}'
    else
      printf '%s\n' "$receipt"
    fi
    ```

4. **Open the published version**

    If `next.action` is `poll`, wait `next.retryAfter` seconds, then request the returned URL. Skip this block when the action is `done`.

    ```bash
    poll_url=$(printf '%s\n' "$receipt" | jq -er '.data.next.url')
    request "$api${poll_url#"$api"}" | jq '.data | {status, retryAfter, diagnostics}'
    ```

    For `queued` or `running`, wait `retryAfter` seconds (or a second if omitted) and repeat the request. For `failed` or `canceled`, stop and read `diagnostics`. Once the operation succeeds, or the publish receipt says `done`, fetch the version:

    ```bash
    version_id=$(printf '%s\n' "$receipt" | jq -er '.data.version.id')
    request "$api/v1/spaces/$space_id/versions/$version_id" | jq '.data | {immutableUrlStatus, immutableUrl}'
    ```

    If `immutableUrlStatus` is `pending`, wait and repeat the version request. Once it is `ready`, open `immutableUrl` while signed in to your team. To give someone else access to this version, [create a viewer link](/share#create-a-share-link) targeting `version:<id>`.

## Find documentation

`GET /v1/docs/search` searches the published documentation without authentication. Set `q` to a question for ranked results, or to an exact page slug to read the full page. An empty `q` lists pages; `tier` and `kind` narrow the results. Continue with `nextOffset` while `hasMore` is true.

`POST /v1/docs/ask` streams an answer grounded in the published documentation.

Try a search without an API key. Replace `custom domains` with your question.

```bash
curl --fail-with-body -sS -G https://api.spacefast.com/v1/docs/search \
  --data-urlencode 'q=custom domains' --data 'limit=3'
```

An agent can [run the same search with MCP](/agents/mcp-server#call-a-tool). At a terminal, [`sf docs "custom domains"`](/cli/reference/docs#sf-docs-query) searches the copy bundled with your installed CLI. Results can differ from the latest published pages.

## Connect external tools

Connectors make OpenAPI, GraphQL, and remote MCP tools available to a team while keeping credentials inside Spacefast. Connectors are available on Go, Pro, and Enterprise plans. Personal teams receive `feature_unavailable`. Start with [Connectors](/connectors), [compare a tool call across interfaces](/connectors#inspect-a-connected-tool), or use the [Connectors API guide](/api/connectors) for operations, scopes, and errors.

## Guides and reference

**[Authentication](/api/authentication)**

API keys, Space keys, machine credentials, and OAuth scopes.

**[Errors](/api/errors)**

Problem documents, stable error codes, and recovery rules.

**[Pagination](/api/pagination)**

Cursor paging, endpoint defaults, and other list shapes.

**[Rate limits](/api/rate-limits)**

Per-credential and per-IP budgets, and how to handle 429s.

**[Idempotency](/api/idempotency)**

Make any POST request safe to retry.

**[Operations](/api/long-running-operations)**

Asynchronous work: handles, states, and polling loops.

**[Versioning and deprecations](/api/versioning)**

Path versioning, contract snapshots, and deprecation headers.

**[Webhooks](/api/webhooks)**

Signed event delivery, retries, and redelivery.

**[TypeScript SDK](/api/sdk)**

`@spacefast/sdk`, typed against the published OpenAPI spec.

**[API reference](/api/reference)**

Every operation, generated from the OpenAPI specification.
