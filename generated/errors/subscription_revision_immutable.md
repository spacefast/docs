---
title: "subscription_revision_immutable"
description: "Released or abandoned subscription revisions can't change."
---

Released or abandoned subscription revisions can't change.

**How to resolve:** Create a new revision of the subscription instead.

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
  "type": "https://spacefast.com/docs/errors/subscription_revision_immutable",
  "title": "Subscription revision immutable",
  "status": 409,
  "detail": "Released or abandoned subscription revisions can't change.",
  "code": "subscription_revision_immutable",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
