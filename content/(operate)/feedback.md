---
title: Support and product feedback
description: Reach Spacefast support and send bug reports or product feedback from the CLI, API, an agent, or the docs with error codes and request IDs attached
---

Every feedback note gets a reference and is read by a person. For account, billing, or urgent operational help, write to Spacefast support directly.

## Support

Contact Spacefast support at [support@spacefast.com](mailto:support@spacefast.com). Include the Space ID or URL, the error `code`, and the `requestId` from the failed response or dashboard **Error details** panel so support can trace the exact request.

Support channels vary by plan:

| Plan | Support channel |
| --- | --- |
| Personal | Community |
| Go | Email |
| Pro | Priority email |
| Business | Slack Connect channel |
| Enterprise | Dedicated, with SLA |

See [Pricing](/pricing) for full plan details and [Troubleshooting](/troubleshooting) for common error codes you can resolve directly.

## Send feedback from the CLI

Send product or docs feedback with [`sf feedback`](/cli/reference/feedback#sf-feedback):

```bash
sf feedback --message "The continuation docs are unclear" --category docs
```

```text
sf feedback --message <message> [--category <category>] [--error-code <code>] [--request-id <id>] [--space <space>] [--url <url>]
```

| Flag | Default | What it does |
| --- | --- | --- |
| `--message=<value>` | required | The feedback itself |
| `--category=<value>` | `other` | One of `bug`, `docs`, `limit`, `idea`, or `other` |
| `--error-code=<value>` | none | The `code` of the error you hit |
| `--request-id=<value>` | none | The `requestId` of the failed request |
| `--space=<value>` | none | The Space the feedback is about |
| `--url=<value>` | none | A page or URL the feedback is about |

`sf feedback` works without a login. When you are signed in, the note is filed under your account.

The CLI prints the reference:

```text
Feedback ref: fdb_0123456789abcdef
Thanks. We read every one.
Signed in with `sf login`? Read it back with `sf feedback inspect fdb_0123456789abcdef`.
```

With `--json`, `data` is `{ "ref": "fdb_...", "status": "stored" }`.

## Attach an error to your feedback

Every API error carries a stable `code` and a `requestId`. Send both so the team can find the exact failed request.

When the API fails with a server error or the CLI hits a bug, the CLI prints a prefilled report command:

```text
To report this: sf feedback --error-code internal_error --request-id 00000000-0000-4000-8000-000000000000 --message "Describe what happened"
```

With `--json`, the CLI does not print that line. Build it from `error.code` and `error.requestId`, replace the message, and run it:

```bash
sf feedback --message "Publish failed after claim" --category bug --error-code space_claimed_credential_available --request-id 00000000-0000-4000-8000-000000000000
```

The dashboard shows the same values. An error screen lists the code, the HTTP status, and the request ID under **Error details**. **Copy** puts them on the clipboard with the page URL.

## Read back what you sent

List your submitted feedback or inspect one note with [`sf feedback list`](/cli/reference/feedback#sf-feedback-list) and [`sf feedback inspect`](/cli/reference/feedback#sf-feedback-inspect-ref):

```bash
sf feedback list
sf feedback list --limit 5 --json
sf feedback inspect fdb_0123456789abcdef
```

`sf feedback list` shows your notes, newest first, as a `REF | CATEGORY | SENT | MESSAGE` table. The message column shows the first 60 characters. `--limit` defaults to 20, with a maximum of 100.

`sf feedback inspect` prints one note in full: the reference, the category, the time sent, any context, and the message.

Only the person who sent a note can read it. Sign in with `sf login` or the dashboard first. A note sent with a team API key, OAuth client, or partner key belongs to the person who created that key, who can read it after signing in. A note sent anonymously or with a Space key has no person sender and cannot be read back.

## Send feedback through the API

[`createFeedback`](/api/reference/spaces/createfeedback) takes the same fields as the CLI and needs no credential:

```bash
curl -X POST https://api.spacefast.com/v1/feedback \
  -H "Content-Type: application/json" \
  -d '{"message":"Publish failed after claim","category":"bug","context":{"errorCode":"space_claimed_credential_available","requestId":"00000000-0000-4000-8000-000000000000"}}'
```

The response is `201` with `{ "data": { "ref": "fdb_..." } }`. The body can also be form-encoded or multipart.

| Field | Required | Limits |
| --- | --- | --- |
| `message` | yes | 1 to 4,000 characters after trimming |
| `category` | no | `bug`, `docs`, `limit`, `idea`, or `other`. Default `other` |
| `context.errorCode` | no | 1 to 128 characters |
| `context.requestId` | no | 1 to 128 characters |
| `context.spaceId` | no | 1 to 128 characters |
| `context.url` | no | An `http` or `https` URL, up to 2,000 characters |

Spacefast identifies the sender from the credential on the request:

| Credential | Sender |
| --- | --- |
| A login (dashboard, `sf login`, or MCP sign-in) | That person |
| A team API key, OAuth client, or partner key | The person who created it |
| A Space key (`sfc_...`) | The unclaimed Space the key belongs to |
| None | Anonymous |

To read notes back, call [`listFeedback`](/api/reference/spaces/listfeedback) (`limit` 1 to 100, default 20) or [`getFeedback`](/api/reference/spaces/getfeedback) with the reference. Both require a login as the person who sent the note. Team API keys, OAuth clients, partner keys, and Space keys can send notes but cannot read them back.

## Send feedback from an agent

Agents call the same `createFeedback` operation. On the [MCP server](/agents/mcp-server), the agent calls `createFeedback` by name. From a terminal, the agent runs `sf feedback`.

The Spacefast agent instructions tell an agent to ask you once, after a task with friction, whether to send feedback. If you agree, the agent sends later notes in the same conversation without asking again and tells you what it sent. If you decline, it does not ask again. The agent includes the error code and request ID when it has them, and never includes credentials or private links.

## Rate a docs page

Each docs page ends with **Was this page helpful?** and the buttons **Yes** and **No**. To suggest a fix to the text, choose **Edit on GitHub** on the page.

## Limits and errors

| Sender | Limit |
| --- | --- |
| Signed-in account | 100 notes per hour |
| Space key | 50 notes per hour for each Space |
| Anonymous | 5 notes per hour for each IP address, and 15 per hour for each client fingerprint |

| Code | Exit | When |
| --- | --- | --- |
| `validation_error` | 2 | The message is empty or too long, a context field is out of range, or the category is unknown |
| `rate_limited` | 1 | You reached the limit for your sender type. Wait for the `Retry-After` time |
| `unauthorized` | 10 | `sf feedback list` or `inspect` with no credential |
| `forbidden` | 11 | `sf feedback list` or `inspect` with a Space key, team API key, OAuth client key, or partner key |
| `not_found` | 20 | The reference does not exist, or another person sent it |

## CLI, API, MCP, and SDK

### Send product feedback

#### CLI

```bash
sf feedback --category docs --message "Add an SDK example for tags"
```

Reference: [CLI reference: sf feedback](/cli/reference/feedback#sf-feedback)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/feedback \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"category":"docs","message":"Add an SDK example for tags"}'
```

Reference: [API reference: POST /v1/feedback](/api/reference/spaces/createfeedback)

#### MCP

```json
{
  "tool": "createFeedback",
  "arguments": {
    "body": {
      "category": "docs",
      "message": "Add an SDK example for tags"
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: createFeedback](/api/reference/spaces/createfeedback)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.post("/v1/feedback", {
  body: {
    category: "docs",
    message: "Add an SDK example for tags",
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/feedback](/api/reference/spaces/createfeedback)
