---
title: "subscription_revision_not_draft"
description: "Only a draft subscription revision can be submitted."
---

Only a draft subscription revision can be submitted.

**How to resolve:** Create a new draft of the subscription and submit that.

<div data-pagefind-ignore>

## Error shape

Every Spacefast API error is an RFC 9457 problem document, served as
`application/problem+json`.

- `code` is stable and machine-readable.
- `type` links to this page.
- `title` is a short label.
- `status` repeats the HTTP status.
- `detail` explains this occurrence.
- `pointer`, when present, is an RFC 6901 JSON Pointer at the offending field in the request body.
- `details`, when present, carries structured context.

Match on `code`, never on `detail`.

```json
{
  "type": "https://spacefast.com/docs/errors/subscription_revision_not_draft",
  "title": "Subscription revision not draft",
  "status": 409,
  "detail": "Only a draft subscription revision can be submitted.",
  "code": "subscription_revision_not_draft",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
